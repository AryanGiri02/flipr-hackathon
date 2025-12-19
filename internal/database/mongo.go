package database

import (
	"context"
	"fmt"
	"time"

	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

// ConnectDB handles the connection to MongoDB
// It returns the client so we can use it, or an error if it fails
func ConnectDB() (*mongo.Client, error) {
	// 1. Set the destination (Localhost for now)
	// If you are using MongoDB Atlas cloud, you will paste that link here later.
	clientOptions := options.Client().ApplyURI("mongodb://localhost:27017")

	// 2. Create a "Context" with a 10-second timeout
	// This means: "Try to connect. If it takes longer than 10s, give up."
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel() // Clean up the timer when we are done

	// 3. Connect
	client, err := mongo.Connect(ctx, clientOptions)
	if err != nil {
		return nil, err
	}

	// 4. Ping the database to make sure it's actually alive
	err = client.Ping(ctx, nil)
	if err != nil {
		return nil, err
	}

	fmt.Println("✅ Connected to MongoDB successfully!")
	return client, nil
}