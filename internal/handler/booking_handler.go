package handler

import (
	"flipr-logistics/internal/domain"
	"flipr-logistics/internal/repository"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
)

type BookingHandler struct {
	repo      *repository.BookingRepository
	truckRepo repository.TruckRepository
}

func NewBookingHandler(repo *repository.BookingRepository, truckRepo repository.TruckRepository) *BookingHandler {
	return &BookingHandler{
		repo:      repo,
		truckRepo: truckRepo, // Assign it here
	}
}

func (h *BookingHandler) CreateBooking(c *gin.Context) {
	var booking domain.Booking

	// Bind JSON to struct
	if err := c.ShouldBindJSON(&booking); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Set Defaults
	booking.Status = "PENDING"
	booking.BookingDate = time.Now()

	// Save to DB
	if err := h.repo.Create(booking); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create booking"})
		return
	}
	c.JSON(http.StatusCreated, gin.H{"message": "Booking request sent to dealer!", "booking": booking})
}

// Add this for the Dashboard later
func (h *BookingHandler) GetAllBookings(c *gin.Context) {
	bookings, err := h.repo.GetAll()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, bookings)
}

func (h *BookingHandler) UpdateStatus(c *gin.Context) {
    id := c.Param("id")
    var input struct { Status string `json:"status"` }
    if err := c.ShouldBindJSON(&input); err != nil {
        c.JSON(400, gin.H{"error": "Invalid status"})
        return
    }

    // 1. Get the Booking to see which Truck is being used
    booking, err := h.repo.GetByID(id)
    if err != nil {
        c.JSON(404, gin.H{"error": "Booking not found"})
        return
    }

    // --- 🛡️ SECURITY CHECK: PREVENT DOUBLE BOOKING ---
    // Only run this check if the Dealer is trying to APPROVE the order
    if input.Status == "APPROVED" {
        // Fetch the latest truck status from DB
        truck, err := h.truckRepo.GetByPlate(booking.TruckID)
        if err != nil {
            c.JSON(500, gin.H{"error": "System Error: Could not check truck status"})
            return
        }

        // 🛑 BLOCK IF BUSY
        if !truck.IsAvailable {
            c.JSON(409, gin.H{"error": "❌ Blocked: This truck is currently IN TRANSIT. Wait for it to complete."})
            return
        }
    }
    // --- 🛡️ END SECURITY CHECK ---

    // 2. Update Booking Status
    if err := h.repo.UpdateStatus(id, input.Status); err != nil {
        c.JSON(500, gin.H{"error": "Failed to update"})
        return
    }

    // 3. Update Truck Availability (Lock/Unlock)
    if input.Status == "APPROVED" {
        // Lock the truck (Busy)
        h.truckRepo.UpdateAvailability(booking.TruckID, false)
    } else if input.Status == "REJECTED" || input.Status == "DELIVERED" {
        // Unlock the truck (Free)
        h.truckRepo.UpdateAvailability(booking.TruckID, true)
    }

    c.JSON(200, gin.H{"message": "Status updated successfully"})
}
func (h *BookingHandler) ClearHistory(c *gin.Context) {
	if err := h.repo.DeleteAll(); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to clear history"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Booking history cleared!"})
}

func (h *BookingHandler) DeleteBooking(c *gin.Context) {
	id := c.Param("id")
	if err := h.repo.Delete(id); err != nil {
		c.JSON(500, gin.H{"error": "Failed to delete shipment"})
		return
	}
	c.JSON(200, gin.H{"message": "Shipment deleted successfully"})
}

// CancelBooking handles the cancellation request
func (h *BookingHandler) CancelBooking(c *gin.Context) {
	id := c.Param("id")

	booking, err := h.repo.GetByID(id)
	if err != nil {
		c.JSON(404, gin.H{"error": "Booking not found"})
		return
	}

	// 2. Cancel it
	if err := h.repo.CancelBooking(id); err != nil {
		c.JSON(500, gin.H{"error": err.Error()})
		return
	}

	// 3. Ensure Truck is FREE 🟢
	// (Safe to run even if it was already free)
	h.truckRepo.UpdateAvailability(booking.TruckID, true)

	c.JSON(http.StatusOK, gin.H{"message": "Booking cancelled successfully"})
}
func (h *BookingHandler) UpdateBookingDetails(c *gin.Context) {
    id := c.Param("id")
    var updates map[string]interface{}

    if err := c.ShouldBindJSON(&updates); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    // 1. Fetch current booking to check Status
    booking, err := h.repo.GetByID(id)
    if err != nil {
         c.JSON(http.StatusNotFound, gin.H{"error": "Booking not found"})
         return
    }

    // 2. Rule: Can only edit if PENDING
    if booking.Status != "PENDING" {
         c.JSON(http.StatusForbidden, gin.H{"error": "Cannot edit a shipment that is already approved or in transit."})
         return
    }

    // 3. Perform Update
    if err := h.repo.UpdateDetails(id, updates); err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update booking"})
        return
    }

    c.JSON(http.StatusOK, gin.H{"message": "Booking updated successfully"})
}