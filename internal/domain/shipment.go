package domain

import (
	"go.mongodb.org/mongo-driver/bson/primitive"
	"time"
)

type Shipment struct {
	ID          primitive.ObjectID `json:"id" bson:"_id,omitempty"`
	UserID      string             `json:"user_id" bson:"user_id"`
	Origin      string             `json:"origin" bson:"origin"`
	Destination string             `json:"destination" bson:"destination"`
	Deadline    time.Time          `json:"deadline" bson:"deadline"`
	Status      string             `json:"status" bson:"status"`
	CreatedAt   time.Time          `json:"created_at" bson:"created_at"`
	Items       []Item             `json:"items" bson:"items"`
	TotalWeight float64            `json:"total_weight" bson:"total_weight"`
	TotalVolume float64            `json:"total_volume" bson:"total_volume"`
}
