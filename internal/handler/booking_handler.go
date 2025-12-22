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

    // 1. Bind JSON
    if err := c.ShouldBindJSON(&booking); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    // 2. Validate Truck Exists
    _, err := h.truckRepo.GetByPlate(booking.TruckID)
    if err != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "Truck not found"})
        return
    }

    // 3. Set Defaults & Handle Time
    booking.Status = "PENDING"
    booking.BookingDate = time.Now()

    if booking.StartTime.IsZero() {
        booking.StartTime = time.Now()
    }

    // Trust Frontend: The Deadline IS the End Time
    if booking.Deadline.IsZero() {
        // Fallback: Default to 5 hours if not provided
        booking.EndTime = booking.StartTime.Add(5 * time.Hour)
        booking.Deadline = booking.EndTime
    } else {
        // Use the calculated deadline from frontend
        booking.EndTime = booking.Deadline
    }

    // 4. CHECK OVERLAP (The Fix is in the Repo function!)
    hasOverlap, err := h.repo.HasOverlap(booking.TruckID, booking.StartTime, booking.EndTime)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to check availability"})
        return
    }

    if hasOverlap {
        c.JSON(http.StatusConflict, gin.H{
            "error": "❌ Time Conflict! This truck has another ACTIVE trip scheduled during these hours.",
        })
        return
    }

    // 5. Save to DB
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
    var input struct {
        Status string `json:"status"`
    }
    if err := c.ShouldBindJSON(&input); err != nil {
        c.JSON(400, gin.H{"error": "Invalid status"})
        return
    }

    // 1. Get the Booking
    booking, err := h.repo.GetByID(id)
    if err != nil {
        c.JSON(404, gin.H{"error": "Booking not found"})
        return
    }

    // ❌ DELETED: The "Security Check" block. 
    // We WANT to allow approving future trips even if the truck is busy now.

    updates := map[string]interface{}{
        "status": input.Status,
    }

    // If cancelling/rejecting, free up the slot immediately so others can book it.
    if input.Status == "DELIVERED" || input.Status == "REJECTED" || input.Status == "CANCELLED" {
        updates["end_time"] = time.Now() 
    }

    // 2. Update Booking Status (The most important part)
    if err := h.repo.UpdateDetails(id, updates); err != nil {
        c.JSON(500, gin.H{"error": "Failed to update details"})
        return
    }

    // 3. Update Truck Availability (Simplified)
    // ❌ DELETED: The "Lock" logic for APPROVED. 
    // The Watchdog will set IsAvailable=false when the start_time actually arrives.
    
    // ✅ KEEP: The "Unlock" logic is fine here as a safety net, 
    // though the Watchdog usually handles it.
    if input.Status == "REJECTED" || input.Status == "DELIVERED" || input.Status == "CANCELLED" {
        h.truckRepo.UpdateAvailability(booking.TruckID, true)
    }

    c.JSON(200, gin.H{"message": "Booking status updated successfully"})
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

// internal/handler/booking_handler.go

// GET /trucks/:id/schedule
func (h *BookingHandler) GetTruckSchedule(c *gin.Context) {
	truckID := c.Param("id")

	// 1. Get active bookings from Repo
	bookings, err := h.repo.GetActiveBookingsForTruck(truckID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch schedule"})
		return
	}

	// 2. Format the output (We only need Start and End times for the UI)
	type TimeSlot struct {
		Start time.Time `json:"start"`
		End   time.Time `json:"end"`
	}

	var schedule []TimeSlot
	for _, b := range bookings {
		schedule = append(schedule, TimeSlot{
			Start: b.StartTime,
			End:   b.EndTime,
		})
	}

	// 3. Return the list
	c.JSON(http.StatusOK, schedule)
}
