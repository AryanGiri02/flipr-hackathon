package main

import (
	"log"
	"os"

	// UPDATED PATHS: Matching your folder structure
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
		mongoURI = "mongodb://localhost:27017" // Fallback for local testing
	}
	// ---------------------------------------------------------
	// 1. DATABASE CONNECTION
	// ---------------------------------------------------------
	client, err := database.ConnectDB()
	if err != nil {
		log.Fatal("❌ Failed to connect to DB:", err)
	}

	// ---------------------------------------------------------
	// 2. DEPENDENCY INJECTION
	// ---------------------------------------------------------

	// --- A. TRUCK DOMAIN ---
	truckRepo := repository.NewTruckRepository(client)
	truckService := service.NewTruckService(truckRepo)
	truckHandler := handler.NewTruckHandler(truckService)

	// --- B. BOOKING DOMAIN ---
	// Note: We pass the specific Database object here as we defined in the repo
	bookingRepo := repository.NewBookingRepository(client.Database("flipr-logistics"))
	bookingHandler := handler.NewBookingHandler(bookingRepo, *truckRepo)
	// NEW: Auth Components
	userRepo := repository.NewUserRepository(client.Database("flipr-logistics"))
	authHandler := handler.NewAuthHandler(userRepo)

	// ---------------------------------------------------------
	// 3. SERVER SETUP
	// ---------------------------------------------------------
	r := gin.Default()

	// CORS Config
	config := cors.DefaultConfig()
	config.AllowOrigins = []string{"http://localhost:5173"}
	config.AllowMethods = []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"}
	config.AllowHeaders = []string{"Origin", "Content-Length", "Content-Type", "Authorization"}
	r.Use(cors.New(config))

	// AUTH ROUTES (Public)
	r.POST("/signup", authHandler.Signup)
	r.POST("/login", authHandler.Login)

	// ---------------------------------------------------------
	// 4. API ROUTES
	// ---------------------------------------------------------

	dealer := r.Group("/")
dealer.Use(handler.AuthMiddleware("dealer"))
{
    // Fleet Management
    dealer.POST("/trucks", truckHandler.CreateTruck)
    dealer.DELETE("/trucks", truckHandler.ClearFleet)

    // Order Management
    dealer.GET("/bookings", bookingHandler.GetAllBookings) // Dealers also see their inbox
    dealer.PATCH("/bookings/:id", bookingHandler.UpdateStatus) // Accepting/Rejecting
    dealer.DELETE("/bookings", bookingHandler.ClearHistory)
}

warehouse := r.Group("/")
warehouse.Use(handler.AuthMiddleware("warehouse"))
{
    // Search & Optimization
    warehouse.GET("/trucks", truckHandler.GetAllTrucks)
    warehouse.POST("/optimize", truckHandler.Optimize)

    // Booking Actions
    warehouse.POST("/bookings", bookingHandler.CreateBooking)
    warehouse.GET("/bookings", bookingHandler.GetAllBookings)
    warehouse.PATCH("/bookings/:id/cancel", bookingHandler.CancelBooking)
}
	// ---------------------------------------------------------
	// 5. START SERVER
	// ---------------------------------------------------------
	log.Println("🚀 Server running on http://localhost:8080")
	r.Run(":8080")
}
