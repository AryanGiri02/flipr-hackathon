package domain

import "go.mongodb.org/mongo-driver/bson/primitive"

type User struct {
	ID       primitive.ObjectID `json:"id" bson:"_id,omitempty"`
	Email    string             `json:"email" bson:"email"`
	Password string             `json:"password" bson:"password"` // Stores the Hash, not plain text
	Role     string             `json:"role" bson:"role"`         // "warehouse" or "dealer"

	// Warehouse Only
    CompanyName string `bson:"company_name,omitempty" json:"company_name,omitempty"`
    ManagerName string `bson:"manager_name,omitempty" json:"manager_name,omitempty"`
    Location    string `bson:"location,omitempty" json:"location,omitempty"`

    // For Dealer Users
    ServiceArea string   `bson:"service_area,omitempty" json:"service_area,omitempty"` // e.g. "North India"
    TruckTypes  []string `bson:"truck_types,omitempty" json:"truck_types,omitempty"`   // e.g. ["Refrigerated", "Flatbed"]
}