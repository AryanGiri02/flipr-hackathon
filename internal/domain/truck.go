package domain

import "time"

// Dimensions represents physical size in meters
type Dimensions struct {
	Length float64 `bson:"length" json:"length"`
	Width  float64 `bson:"width" json:"width"`
	Height float64 `bson:"height" json:"height"`
}

type Truck struct {
	ID           string     `bson:"_id,omitempty" json:"id"`
	PlateNumber  string     `bson:"plate_number" json:"plate_number"`
	
	// Capacity Constraints
	MaxWeight    float64    `bson:"max_weight" json:"max_weight"` // in kg
	MaxVolume    float64    `bson:"max_volume" json:"max_volume"` // in cubic meters
	Dimensions   Dimensions `bson:"dimensions" json:"dimensions"` // Truck bed size
	
	// Route Logic (The Graph Nodes)
	RouteID      string     `bson:"route_id" json:"route_id"`     // e.g. "R-101"
	RouteStops   []string   `bson:"route_stops" json:"route_stops"` // e.g. ["Delhi", "Jaipur", "Mumbai"]
	
	// Economic Factors
	FuelType     string     `bson:"fuel_type" json:"fuel_type"`     // "Diesel", "Electric"
	CostPerKm    float64    `bson:"cost_per_km" json:"cost_per_km"` // Base cost
	
	IsAvailable  bool       `bson:"is_available" json:"is_available"`
	AvailableFrom  time.Time `bson:"available_from" json:"available_from"`
}