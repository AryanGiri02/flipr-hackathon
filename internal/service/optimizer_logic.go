package service

import (
	"flipr-logistics/internal/config"
	"flipr-logistics/internal/domain"
	"math"
	"sort"
	"strings"
)

// --- ALGORITHM 1: GEOMETRIC FIT CHECK ---
// CHANGE: Using []domain.Item instead of []domain.CargoItem
func calculateShipmentStats(items []domain.Item) (float64, float64, domain.Dimensions) {
	totalVol := 0.0
	totalWt := 0.0
	maxDims := domain.Dimensions{}

	for _, item := range items {
		vol := (item.Length * item.Width * item.Height) * float64(item.Quantity)
		wt := item.Weight * float64(item.Quantity)
		
		totalVol += vol
		totalWt += wt

		if item.Length > maxDims.Length { maxDims.Length = item.Length }
		if item.Width > maxDims.Width { maxDims.Width = item.Width }
		if item.Height > maxDims.Height { maxDims.Height = item.Height }
	}
	return totalVol, totalWt, maxDims
}

// --- ALGORITHM 2: FIT CHECK ---
func fitsInTruck(shipmentDim, truckDim domain.Dimensions) bool {
	s := []float64{shipmentDim.Length, shipmentDim.Width, shipmentDim.Height}
	t := []float64{truckDim.Length, truckDim.Width, truckDim.Height}
	
	sort.Float64s(s)
	sort.Float64s(t)

	return s[0] <= t[0] && s[1] <= t[1] && s[2] <= t[2]
}

// --- ALGORITHM 3: SCORING ---
// --- ALGORITHM 3: SCORING ---
// Returns: Util, Eco, Cost, Route(Distance)
func calculateScores(truck domain.Truck, totalVolume, totalWeight float64, estimatedTime, deadlineLimit float64) (float64, float64, float64, float64) {
    
    // --- 1. UTILIZATION SCORE ---
    if truck.MaxVolume == 0 { truck.MaxVolume = 1 }
    if truck.MaxWeight == 0 { truck.MaxWeight = 1 }
    volUtil := (totalVolume / truck.MaxVolume) * 100
    weightUtil := (totalWeight / truck.MaxWeight) * 100
    utilScore := math.Max(volUtil, weightUtil)
    if utilScore > 100 { utilScore = 100 }

    // --- 2. COST EFFICIENCY ---
    costScore := 0.0
    if truck.CostPerKm > 0 {
        // Lower Cost = Higher Score
        // Formula: 100 - (Cost * 0.6). Example: ₹40/km -> 76 pts.
        costScore = 100 - (truck.CostPerKm * 0.6)
        if costScore < 0 { costScore = 0 }
    }

    // --- 3. CO2 IMPACT ---
    var ecoScore float64
    cleanFuel := strings.TrimSpace(strings.ToLower(truck.FuelType))
    // Strict check for Electric
    if strings.Contains(cleanFuel, "elec") {
        ecoScore = 100.0 
    } else {
        baseEmission := config.EmissionDiesel
        if cleanFuel == "cng" { baseEmission = config.EmissionCNG }
        ecoScore = math.Max(0, 100 - (baseEmission * 33))
    }

    // --- 4. DISTANCE EFFICIENCY (Route Match Score) ---
    // We use the Time/Deadline ratio as the proxy for Route Efficiency.
    // If a route is inefficient (detours), estimatedTime increases, and Score drops.
    distScore := 0.0
    if deadlineLimit > 0 {
        ratio := estimatedTime / deadlineLimit
        distScore = (1.0 - ratio) * 100
        
        if distScore < 0 { distScore = 0 }
        if distScore > 100 { distScore = 100 }
    }

    return utilScore, ecoScore, costScore, distScore
}

// Note: I removed 'isRouteCompatible' from here because you defined 
// a better version called 'getRouteHops' inside truck_service.go