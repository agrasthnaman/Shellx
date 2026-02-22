package api

import (
	"github.com/gorilla/mux"
	"github.com/rs/cors"
	"net/http"
)

func SetupRoutes(handler *Handler, allowedOrigins string) http.Handler {
	r := mux.NewRouter()

	// API routes
	api := r.PathPrefix("/api").Subrouter()
	api.HandleFunc("/session/create", handler.CreateSession).Methods("POST")
	api.HandleFunc("/session/{sessionId}/status", handler.GetSessionStatus).Methods("GET")
	api.HandleFunc("/session/{sessionId}", handler.DeleteSession).Methods("DELETE")
	api.HandleFunc("/session/{sessionId}/upload", handler.UploadFile).Methods("POST")
	api.HandleFunc("/session/{sessionId}/download", handler.DownloadFile).Methods("GET")
	api.HandleFunc("/images", handler.ListImages).Methods("GET")
	api.HandleFunc("/health", handler.HealthCheck).Methods("GET")

	// WebSocket route
	r.HandleFunc("/ws/{sessionId}", handler.HandleWebSocket)

	// Setup CORS
	c := cors.New(cors.Options{
		AllowedOrigins:   []string{allowedOrigins},
		AllowedMethods:   []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"Accept", "Authorization", "Content-Type"},
		AllowCredentials: true,
	})

	return c.Handler(r)
}
