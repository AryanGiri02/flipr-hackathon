package handler

import (
	"flipr-logistics/internal/domain"
	"flipr-logistics/internal/service"
	"net/http"

	"github.com/gin-gonic/gin"
)

// TruckHandler holds the service needed to do the work
type TruckHandler struct {
	service *service.TruckService
}

// NewTruckHandler creates the handler
func NewTruckHandler(s *service.TruckService) *TruckHandler {
	return &TruckHandler{service: s}
}

// CreateTruck handles POST /trucks
func (h *TruckHandler) CreateTruck(c *gin.Context) {
	var truck domain.Truck
	
	// 1. Read JSON from the user
	if err := c.ShouldBindJSON(&truck); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid input"})
		return
	}

	// 2. Call the Service
	if err := h.service.AddTruck(truck); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save truck"})
		return
	}

	// 3. Send success response
	c.JSON(http.StatusCreated, gin.H{"message": "Truck added successfully", "truck": truck})
}

// Optimize handles POST /optimize
func (h *TruckHandler) Optimize(c *gin.Context) {
	var shipment domain.Shipment

	// 1. Read the Shipment details from JSON
	if err := c.ShouldBindJSON(&shipment); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid input"})
		return
	}

	// 2. Run the Optimization Algorithm
	matches, err := h.service.Optimize(shipment)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Optimization failed"})
		return
	}

	// 3. Return the best matches
	c.JSON(http.StatusOK, gin.H{"matches": matches})
}
func (h *TruckHandler) ClearFleet(c *gin.Context) {
    if err := h.service.ClearFleet(); err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to clear fleet"})
        return
    }
    c.JSON(http.StatusOK, gin.H{"message": "Fleet cleared successfully"})
}
func (h *TruckHandler) GetAllTrucks(c *gin.Context) {
    trucks, err := h.service.GetAllTrucks()
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    c.JSON(http.StatusOK, trucks)
}

