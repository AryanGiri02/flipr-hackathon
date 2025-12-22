package repository

import (
	"context"
	"flipr-logistics/internal/domain"
	"time"

	"go.mongodb.org/mongo-driver/mongo"
)

type SearchRepository struct {
	collection *mongo.Collection
}

func NewSearchRepository(db *mongo.Client) *SearchRepository {
	return &SearchRepository{
		collection: db.Database("flipr_hackathon").Collection("search_logs"),
	}
}

func (r *SearchRepository) LogSearch(log domain.SearchLog) error {
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	_, err := r.collection.InsertOne(ctx, log)
	return err
}