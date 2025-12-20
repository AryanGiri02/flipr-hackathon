package service

import (
	"crypto/sha256"
	"flipr-logistics/internal/config"
	"flipr-logistics/internal/domain"
	"flipr-logistics/internal/repository"
	"fmt"
	"sort"
	"strings"
	"sync"
	"time"
)

type CachedResult struct {
	Results []OptimizationResult
	Expiry  time.Time
}

type TruckService struct {
	repo  *repository.TruckRepository
	cache map[string]CachedResult
	mutex sync.RWMutex // Protects the map from crash during concurrent access
}

func NewTruckService(repo *repository.TruckRepository) *TruckService {
	return &TruckService{
		repo:  repo,
		cache: make(map[string]CachedResult),
	}
}

// AddTruck saves the truck (Dealer)
func (s *TruckService) AddTruck(truck domain.Truck) error {
	// Auto-calculate volume if missing (L*W*H)
	if truck.MaxVolume == 0 {
		truck.MaxVolume = truck.Dimensions.Length * truck.Dimensions.Width * truck.Dimensions.Height
	}
	truck.IsAvailable = true
	return s.repo.Create(truck)
}

// OptimizationResult holds the detailed analysis for the user
type OptimizationResult struct {
	Truck       domain.Truck `json:"truck"`
	TotalScore  float64      `json:"total_score"`
	MatchReason string       `json:"match_reason"`

	UtilScore float64 `json:"util_score"`
	EcoScore  float64 `json:"eco_score"`
	CostScore float64 `json:"cost_score"`
	DistScore float64 `json:"dist_score"`
}

// Optimize runs the Multi-Criteria Decision Analysis
// Inside Optimize function...
func (s *TruckService) Optimize(shipment domain.Shipment) ([]OptimizationResult, error) {

	// 1. GENERATE CACHE KEY
	// We create a unique ID based on the input (Origin + Dest + Deadline + ItemCount)
	// If any of these change, we get a new key.
	keyData := fmt.Sprintf("%s-%s-%s-%d", shipment.Origin, shipment.Destination, shipment.Deadline, len(shipment.Items))
	hash := sha256.Sum256([]byte(keyData))
	cacheKey := fmt.Sprintf("%x", hash)

	// 2. CHECK CACHE
	s.mutex.RLock() // Read Lock
	if val, found := s.cache[cacheKey]; found {
		if time.Now().Before(val.Expiry) {
			s.mutex.RUnlock()
			fmt.Println("⚡ Serving from Cache") // Debug print
			return val.Results, nil
		}
	}
	s.mutex.RUnlock()

	trucks, err := s.repo.GetAll()
	if err != nil {
		return nil, err
	}

	results := make([]OptimizationResult, 0)
	reqVol, reqWeight, maxItemDims := calculateShipmentStats(shipment.Items)

	// --- FIX: ADJUST DEADLINE TO END OF DAY ---
	// Currently, shipment.Deadline is 00:00:00 of the selected date.
	// We want it to be 23:59:59 of that date.
	deadline := shipment.Deadline

	// Only add time if the input was exactly midnight (which standard date pickers send)
	if deadline.Hour() == 0 && deadline.Minute() == 0 {
		deadline = deadline.Add(23*time.Hour + 59*time.Minute)
	}

	// NEW: Calculate hours remaining until deadline
	timeUntilDeadline := time.Until(shipment.Deadline).Hours()

	if timeUntilDeadline < 0 {
		// You will need to import "fmt" at the top of the file
		return nil, fmt.Errorf("deadline cannot be in the past. Please select a future date")
	}

	for _, truck := range trucks {
		// --- 1. HARD FILTERS (Capacity) ---
		if truck.MaxWeight < reqWeight {
			continue
		}
		if truck.MaxVolume < reqVol {
			continue
		}

		// --- 2. 3D FIT CHECK ---
		if !fitsInTruck(maxItemDims, truck.Dimensions) {
			continue
		}

		// --- 3. ROUTE & DEADLINE CHECK ---
		// We calculate how many "hops" (stops) the truck must travel
		hops := getRouteHops(shipment.Origin, shipment.Destination, truck.RouteStops)

		// If hops == -1, the route is invalid (Origin/Dest not found or wrong order)
		if hops == -1 {
			continue
		}

		// NEW: The Deadline Logic
		// We assume approx 4 hours of travel/loading time per city hop
		estimatedHours := float64(hops) * config.StopDelay

		// If we don't have enough time, REJECT the truck
		if estimatedHours > timeUntilDeadline {
			continue
		}

		// --- 4. SCORING ---

		util, eco, cost, dist := calculateScores(truck, reqVol, reqWeight, estimatedHours, timeUntilDeadline)

		// 3. Final Weighted Sum (Strictly following your 4 guidelines)
		finalScore := (util * config.WeightUtilization) +
			(dist * config.WeightDistance) + // <--- YOUR MISSING PARAMETER
			(cost * config.WeightCost) +
			(eco * config.WeightEco)
		results = append(results, OptimizationResult{
			Truck:       truck,
			TotalScore:  finalScore,
			MatchReason: "Capacity, Route & Deadline Verified", // Updated Reason

			UtilScore: util,
			EcoScore:  eco,
			CostScore: cost,
			DistScore: dist,
		})
	}

	// Sort results by score (Highest first)
	sort.Slice(results, func(i, j int) bool {
		return results[i].TotalScore > results[j].TotalScore
	})

	// 3. SAVE TO CACHE (Before returning)
	s.mutex.Lock() // Write Lock
	s.cache[cacheKey] = CachedResult{
		Results: results,
		Expiry:  time.Now().Add(10 * time.Minute), // Cache for 10 mins
	}
	s.mutex.Unlock()

	return results, nil
}

// --- HELPER FUNCTION: Calculates Number of Stops (Distance) ---
func getRouteHops(origin, destination string, routeStops []string) int {
	originIdx, destIdx := -1, -1

	// Find the index of Origin and Destination in the truck's path
	for i, stop := range routeStops {
		if strings.EqualFold(stop, origin) {
			originIdx = i
		}
		if strings.EqualFold(stop, destination) {
			destIdx = i
		}
	}

	// Logic:
	// 1. Both cities must exist
	// 2. Destination must come AFTER Origin (destIdx > originIdx)
	if originIdx == -1 || destIdx == -1 || originIdx >= destIdx {
		return -1 // Invalid Route
	}

	// Return the number of "jumps"
	return destIdx - originIdx
}

func (s *TruckService) ClearFleet() error {
	return s.repo.DeleteAll()
}

func (s *TruckService) GetAllTrucks() ([]domain.Truck, error) {
	return s.repo.GetAll()
}

// Add this to internal/service/truck_service.go

func (s *TruckService) DeleteTruck(id string) error {
	return s.repo.DeleteByID(id)
}

func (s *TruckService) UpdateTruck(id string, updates map[string]interface{}) error {
	return s.repo.Update(id, updates)
}
