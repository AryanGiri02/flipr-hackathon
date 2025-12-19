package repository

import (
	"context"
	"errors"
	"flipr-logistics/internal/domain"

	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
)

type BookingRepository struct {
	collection *mongo.Collection
}

func NewBookingRepository(db *mongo.Database) *BookingRepository {
	return &BookingRepository{
		collection: db.Collection("bookings"),
	}
}

func (r *BookingRepository) Create(booking domain.Booking) error {
	_, err := r.collection.InsertOne(context.TODO(), booking)
	return err
}

// We will need this later for the Dealer Dashboard
func (r *BookingRepository) GetAll() ([]domain.Booking, error) {
	cursor, err := r.collection.Find(context.TODO(), map[string]interface{}{})
	if err != nil {
		return nil, err
	}

	var bookings []domain.Booking
	if err = cursor.All(context.TODO(), &bookings); err != nil {
		return nil, err
	}

	return bookings, nil
}

func (r *BookingRepository) GetByID(id string) (*domain.Booking, error) {
	objID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return nil, errors.New("invalid ID format")
	}

	var booking domain.Booking
	err = r.collection.FindOne(context.Background(), bson.M{"_id": objID}).Decode(&booking)
	if err != nil {
		return nil, err
	}
	return &booking, nil
}

func (r *BookingRepository) Delete(id string) error {
	objID, _ := primitive.ObjectIDFromHex(id)
	_, err := r.collection.DeleteOne(context.Background(), bson.M{"_id": objID})
	return err
}

func (r *BookingRepository) UpdateStatus(id string, status string) error {
	// Convert string ID to MongoDB ObjectID
	objID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return err
	}

	filter := bson.M{"_id": objID}
	update := bson.M{"$set": bson.M{"status": status}}

	_, err = r.collection.UpdateOne(context.TODO(), filter, update)
	return err
}

func (r *BookingRepository) DeleteAll() error {
	_, err := r.collection.DeleteMany(context.TODO(), map[string]interface{}{})
	return err
}

// Add this to your BookingRepository interface (if you have one) and struct

func (r *BookingRepository) CancelBooking(id string) error {
	// 1. Convert string ID to MongoDB ObjectID
	objID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return errors.New("invalid booking ID")
	}

	// 2. Define Filter: Match ID AND Status must be 'Pending'
	// This prevents cancelling orders that are already Accepted or Completed
	filter := bson.M{
		"_id":    objID,
		"status": "PENDING",
	}

	// 3. Define Update: Set status to 'Cancelled'
	update := bson.M{
		"$set": bson.M{"status": "CANCELLED"},
	}

	// 4. Perform Update
	result, err := r.collection.UpdateOne(context.Background(), filter, update)
	if err != nil {
		return err
	}

	// 5. Check if document was actually modified
	if result.MatchedCount == 0 {
		return errors.New("booking not found or already processed (cannot cancel)")
	}

	return nil
}

func (r *BookingRepository) UpdateDetails(id string, updates map[string]interface{}) error {
    objID, err := primitive.ObjectIDFromHex(id)
    if err != nil { return err }
    
    // Safety: ensure we don't accidentally update the _id
    delete(updates, "_id")

    filter := bson.M{"_id": objID}
    update := bson.M{"$set": updates}

    _, err = r.collection.UpdateOne(context.TODO(), filter, update)
    return err
}
