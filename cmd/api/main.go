package main

import (
	"log"
	"os"

	"flipr-logistics/internal/database"
	"flipr-logistics/internal/handler"
	"flipr-logistics/internal/repository"
	"flipr-logistics/internal/service"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func main() {

	mongoURI := os.Getenv("MONGO_URI")
	if mongoURI == "" {
		mongoURI = "mongodb://localhost:27017"
	}

	// 1. CONNECT DB
	client, err := database.ConnectDB()
	if err != nil {
		log.Fatal("❌ Failed to connect to DB:", err)
	}

	// 2. SETUP LAYERS
	truckRepo := repository.NewTruckRepository(client)
	searchRepo := repository.NewSearchRepository(client)
	truckService := service.NewTruckService(truckRepo)
	truckHandler := handler.NewTruckHandler(truckService,searchRepo)

	bookingRepo := repository.NewBookingRepository(client.Database("flipr-logistics"))
	userRepo := repository.NewUserRepository(client.Database("flipr-logistics"))

	// Pass truckRepo to BookingHandler so it can check availability
	bookingHandler := handler.NewBookingHandler(bookingRepo, *truckRepo)
	authHandler := handler.NewAuthHandler(userRepo)

	// 3. SETUP ROUTER
	r := gin.Default()

	config := cors.DefaultConfig()
	config.AllowOrigins = []string{"http://localhost:5173"}
	config.AllowMethods = []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"}
	config.AllowHeaders = []string{"Origin", "Content-Length", "Content-Type", "Authorization"}
	r.Use(cors.New(config))

	// --- PUBLIC ROUTES ---
	r.POST("/signup", authHandler.Signup)
	r.POST("/login", authHandler.Login)

	// --- SHARED ROUTES (Log in required, any role) ---
	common := r.Group("/")
	common.Use(handler.AuthMiddleware("")) 
	{
		// 1. Bookings: Both need to see the list
		common.GET("/bookings", bookingHandler.GetAllBookings)
		
		// 2. Trucks: Dealer needs to see Fleet, Warehouse needs to Search
		common.GET("/trucks", truckHandler.GetAllTrucks)
	}
	
	// --- DEALER ONLY ---
	dealer := r.Group("/")
	dealer.Use(handler.AuthMiddleware("dealer"))
	{
		// Fleet Management
		dealer.POST("/trucks", truckHandler.CreateTruck)
		dealer.DELETE("/trucks", truckHandler.ClearFleet)

		// Order Management
		// (GET /bookings is handled in common now)
		dealer.PATCH("/bookings/:id", bookingHandler.UpdateStatus)
		dealer.DELETE("/bookings", bookingHandler.ClearHistory)

		dealer.DELETE("/trucks/:id", truckHandler.DeleteTruck) // Delete Single Truck
        dealer.PUT("/trucks/:id", truckHandler.UpdateTruck)    // Update Truck Details
	}

	// --- WAREHOUSE ONLY ---
	warehouse := r.Group("/")
	warehouse.Use(handler.AuthMiddleware("warehouse"))
	{
		// Search & Optimization
		// (GET /trucks is handled in common now)
		warehouse.POST("/optimize", truckHandler.Optimize)

		// Booking Actions
		warehouse.POST("/bookings", bookingHandler.CreateBooking)
		// Inside the Booking Routes section:
		warehouse.PUT("/bookings/:id", bookingHandler.UpdateBookingDetails) // <--- ADD THIS
		// (GET /bookings is handled in common now)
		warehouse.PATCH("/bookings/:id/cancel", bookingHandler.CancelBooking)
		warehouse.DELETE("/bookings/:id", bookingHandler.DeleteBooking)
	}

	log.Println("🚀 Server running on http://localhost:8080")
	r.Run(":8080")
}