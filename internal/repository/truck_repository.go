package repository

import (
	"context"
	"flipr-logistics/internal/domain"
	"time"

	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/bson/primitive"
)

// TruckRepository defines what we can do with Trucks
type TruckRepository struct {
	collection *mongo.Collection
}

// NewTruckRepository creates a new instance of the repository
func NewTruckRepository(db *mongo.Client) *TruckRepository {
	// We specifically look at the "trucks" collection in the "flipr_hackathon" database
	return &TruckRepository{
		collection: db.Database("flipr_hackathon").Collection("trucks"),
	}
}

// Create saves a new truck to the database
func (r *TruckRepository) Create(truck domain.Truck) error {
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	_, err := r.collection.InsertOne(ctx, truck)
	return err
}

// FindAllAvailable fetches all trucks that are not busy
func (r *TruckRepository) FindAllAvailable() ([]domain.Truck, error) {
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	// Filter: Find where "is_available" is true
	filter := bson.M{"is_available": true}

	cursor, err := r.collection.Find(ctx, filter)
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)

	var trucks []domain.Truck
	// Decode all results into our slice
	if err = cursor.All(ctx, &trucks); err != nil {
		return nil, err
	}

	return trucks, nil
}
// Add this to TruckRepository
func (r *TruckRepository) GetAll() ([]domain.Truck, error) {
	cursor, err := r.collection.Find(context.TODO(), bson.D{})
	if err != nil {
		return nil, err
	}
	var trucks []domain.Truck
	if err = cursor.All(context.TODO(), &trucks); err != nil {
		return nil, err
	}
	return trucks, nil
}

// GetByPlate fetches a single truck by its ID (plate number)
func (r *TruckRepository) GetByPlate(plate string) (*domain.Truck, error) {
    var truck domain.Truck
    // Ensure "plate_number" matches your MongoDB field name exactly
    err := r.collection.FindOne(context.Background(), bson.M{"plate_number": plate}).Decode(&truck)
    if err != nil {
        return nil, err
    }
    return &truck, nil
}

func (r *TruckRepository) DeleteAll() error {
	_, err := r.collection.DeleteMany(context.TODO(), bson.D{})
	return err
}
// UpdateAvailability sets the truck's is_available flag
func (r *TruckRepository) UpdateAvailability(plateNumber string, isAvailable bool) error {
    filter := bson.M{"plate_number": plateNumber}
    update := bson.M{"$set": bson.M{"is_available": isAvailable}}

    _, err := r.collection.UpdateOne(context.Background(), filter, update)
    return err
}
// Add this to internal/repository/truck_repository.go

func (r *TruckRepository) DeleteByID(id string) error {
    objID, err := primitive.ObjectIDFromHex(id)
    if err != nil { return err }

    _, err = r.collection.DeleteOne(context.TODO(), bson.M{"_id": objID})
    return err
}

func (r *TruckRepository) Update(id string, updates map[string]interface{}) error {
    objID, err := primitive.ObjectIDFromHex(id)
    if err != nil { return err }

    // Safety: prevent changing the _id
    delete(updates, "_id")

    _, err = r.collection.UpdateOne(context.TODO(), bson.M{"_id": objID}, bson.M{"$set": updates})
    return err
}

// GetByID finds a truck by its MongoDB ObjectID
func (r *TruckRepository) GetByID(id string) (*domain.Truck, error) {
    // 1. Convert string ID to MongoDB ObjectID
    objID, err := primitive.ObjectIDFromHex(id)
    if err != nil {
        return nil, err // Return error if ID format is invalid
    }

    // 2. Find the document
    var truck domain.Truck
    err = r.collection.FindOne(context.Background(), bson.M{"_id": objID}).Decode(&truck)
    if err != nil {
        return nil, err
    }

    return &truck, nil
}