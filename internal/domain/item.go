package domain

// Item represents a single cargo item (box, crate, machine, etc.)
type Item struct {
	Description string  `json:"description" bson:"description"`
	Quantity    int     `json:"quantity" bson:"quantity"`
	Length      float64 `json:"length" bson:"length"`
	Width       float64 `json:"width" bson:"width"`
	Height      float64 `json:"height" bson:"height"`
	Weight      float64 `json:"weight" bson:"weight"`
}