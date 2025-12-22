package domain

import "time"

type Booking struct {
	ID           string    `json:"id" bson:"_id,omitempty"`
	TruckID      string    `json:"truck_id" bson:"truck_id"`
	TruckPlate   string    `json:"truck_plate" bson:"truck_plate"` // Saved for easy display
	Origin       string    `json:"origin" bson:"origin"`
	Destination  string    `json:"destination" bson:"destination"`
	Items        []Item    `json:"items" bson:"items"`
	TotalWeight  float64   `json:"total_weight" bson:"total_weight"`
	TotalPrice   float64   `json:"total_price" bson:"total_price"` // Estimated Cost
	Status       string    `json:"status" bson:"status"`           // PENDING, APPROVED, COMPLETED
	BookingDate  time.Time `json:"booking_date" bson:"booking_date"`
	StartTime        time.Time `bson:"start_time" json:"start_time"`
	EndTime          time.Time `bson:"end_time" json:"end_time"`
	Deadline         time.Time `bson:"deadline" json:"deadline"`
}