package domain

import "time"

// New struct for a single item (e.g., "Fridge")
type CargoItem struct {
	Description string     `bson:"description" json:"description"` // Optional name
	Length      float64    `bson:"length" json:"length"`
	Width       float64    `bson:"width" json:"width"`
	Height      float64    `bson:"height" json:"height"`
	Quantity    int        `bson:"quantity" json:"quantity"`
	Weight      float64    `bson:"weight" json:"weight"` // Weight per item
}

type Shipment struct {
	ID          string      `bson:"_id,omitempty" json:"id"`
	Origin      string      `bson:"origin" json:"origin"`
	Destination string      `bson:"destination" json:"destination"`
	Deadline    time.Time   `bson:"deadline" json:"deadline"`
	
	// Replaces the old single-dimension fields
	Items       []Item 		`bson:"items" json:"items"` 
	
	// Calculated totals (Logic will fill these)
	TotalWeight float64     `bson:"total_weight" json:"total_weight"`
	TotalVolume float64     `bson:"total_volume" json:"total_volume"`
	
	Status      string      `bson:"status" json:"status"`
}