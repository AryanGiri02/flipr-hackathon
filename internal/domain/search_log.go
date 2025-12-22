package domain

import "time"

type SearchLog struct {
	ID          string    `bson:"_id,omitempty" json:"id"`
	Origin      string    `bson:"origin" json:"origin"`
	Destination string    `bson:"destination" json:"destination"`
	ItemCount   int       `bson:"item_count" json:"item_count"`
	TotalWeight float64   `bson:"total_weight" json:"total_weight"`
	Timestamp   time.Time `bson:"timestamp" json:"timestamp"`
}
