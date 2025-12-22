package main

import (
	"context"
	"fmt"
	"log"
	"os"
	"time"

	"flipr-logistics/internal/database"
	"flipr-logistics/internal/handler"
	"flipr-logistics/internal/repository"
	"flipr-logistics/internal/service"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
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
	truckHandler := handler.NewTruckHandler(truckService, searchRepo)

	bookingRepo := repository.NewBookingRepository(client)
	userRepo := repository.NewUserRepository(client.Database("flipr_hackathon"))

	// Pass truckRepo to BookingHandler so it can check availability
	bookingHandler := handler.NewBookingHandler(bookingRepo, *truckRepo)
	authHandler := handler.NewAuthHandler(userRepo)

	// 3. SETUP ROUTER
	r := gin.Default()

	config := cors.DefaultConfig()
    config.AllowAllOrigins = true 
    config.AllowMethods = []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"}
    config.AllowHeaders = []string{"Origin", "Content-Length", "Content-Type", "Authorization"}
    r.Use(cors.New(config))

	// --- PUBLIC ROUTES ---
	r.POST("/signup", authHandler.Signup)
	r.POST("/login", authHandler.Login)
	r.GET("/trucks/:id/schedule", bookingHandler.GetTruckSchedule)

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

	port := os.Getenv("PORT")
    if port == "" {
        port = "8080"
    }

	log.Println("🚀 Server running on port " + port)
    startBackgroundScheduler(client)
    
    // Listen on 0.0.0.0 (required for Render)
    r.Run("0.0.0.0:" + port)
}

// Background Task: Auto-updates statuses based on Time
func startBackgroundScheduler(client *mongo.Client) {
    dbName := "flipr_hackathon" // ⚠️ MAKE SURE THIS MATCHES YOUR DB NAME
    bookingColl := client.Database(dbName).Collection("bookings")
    truckColl := client.Database(dbName).Collection("trucks")
    
    go func() {
        // Run every 2 seconds
        ticker := time.NewTicker(2 * time.Second)
        defer ticker.Stop()

        for range ticker.C {
            ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
            now := time.Now() // Server time (usually UTC)

            // ====================================================
            // TASK A: START TRIPS (Approved -> In Transit)
            // ====================================================
            // 1. Find ALL approved trips (regardless of time) to debug them
            filterDebug := bson.M{
                "status": bson.M{"$in": []primitive.Regex{
                    {Pattern: "^APPROVED$", Options: "i"}, // Case insensitive
                    {Pattern: "^ACCEPTED$", Options: "i"},
                }},
            }
            
            cursor, _ := bookingColl.Find(ctx, filterDebug)
            var bookingsToCheck []bson.M
            
            if err := cursor.All(ctx, &bookingsToCheck); err == nil {
                for _, b := range bookingsToCheck {
                    id := b["_id"]
                    truckID := b["truck_id"].(string)
                    
                    // Safe Time Parsing
                    var startTime time.Time
                    if t, ok := b["start_time"].(primitive.DateTime); ok {
                        startTime = t.Time()
                    }

                    // 🔍 DEBUG LOG: Print exactly what the server sees
                    // This will tell us if it's a timezone issue
                    if startTime.After(now) {
                        fmt.Printf("⏳ WAITING: Truck %s starts at %s (Server Time: %s) -> TOO EARLY\n", 
                            truckID, startTime.Format("15:04:05"), now.Format("15:04:05"))
                        continue // Skip this one, it's not time yet
                    }

                    // --- IF WE ARE HERE, IT IS TIME TO START ---

                    // 1. Calculate Duration from Original Plan
                    var oldDead time.Time
                    if d, ok := b["deadline"].(primitive.DateTime); ok {
                        oldDead = d.Time()
                    } else {
                        oldDead = startTime.Add(1 * time.Hour) // Default fallback
                    }
                    
                    tripDuration := oldDead.Sub(startTime)
                    if tripDuration < 0 { tripDuration = 1 * time.Hour }

                    // 2. Reset Timer to start NOW
                    newStart := time.Now()
                    newDead := newStart.Add(tripDuration)

                    // 3. Update DB
                    bookingColl.UpdateOne(ctx, bson.M{"_id": id}, bson.M{"$set": bson.M{
                        "status": "IN_TRANSIT", 
                        "start_time": newStart, 
                        "deadline": newDead,
                    }})
                    truckColl.UpdateOne(ctx, bson.M{"plate_number": truckID}, bson.M{"$set": bson.M{"is_available": false}})
                    
                    fmt.Printf("🟢 [START] Truck %s is now IN_TRANSIT. (Duration: %s)\n", truckID, tripDuration)
                }
            }
            cursor.Close(ctx)

            // ====================================================
            // TASK B: FINISH TRIPS (In Transit -> Delivered)
            // ====================================================
            filterEnd := bson.M{
                "status": "IN_TRANSIT",
                "deadline": bson.M{"$lte": now},
            }

            cursorEnd, _ := bookingColl.Find(ctx, filterEnd)
            var bookingsToEnd []bson.M
            
            if err := cursorEnd.All(ctx, &bookingsToEnd); err == nil {
                for _, b := range bookingsToEnd {
                    id := b["_id"]
                    truckID := b["truck_id"].(string)

                    bookingColl.UpdateOne(ctx, bson.M{"_id": id}, bson.M{"$set": bson.M{"status": "DELIVERED"}})
                    truckColl.UpdateOne(ctx, bson.M{"plate_number": truckID}, bson.M{"$set": bson.M{"is_available": true}})
                    
                    fmt.Printf("🏁 [FINISH] Truck %s DELIVERED.\n", truckID)
                }
            }
            cursorEnd.Close(ctx)
            
            cancel()
        }
    }()
}