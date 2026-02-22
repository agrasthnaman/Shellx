package api

import (
	"archive/tar"
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"path/filepath"
	"strings"
	"time"

	"github.com/google/uuid"
	"github.com/gorilla/mux"
	"github.com/gorilla/websocket"
	"go.uber.org/zap"

	"github.com/shellx/backend/internal/container"
	"github.com/shellx/backend/internal/session"
	ws "github.com/shellx/backend/internal/websocket"
)

type Handler struct {
	containerMgr     *container.Manager
	sessionStore     session.Store
	wsHub            *ws.Hub
	logger           *zap.Logger
	upgrader         websocket.Upgrader
	maxSessionsPerIP int
	imageCache       ImageCacheInterface
}

// ImageCacheInterface defines the interface for image cache
type ImageCacheInterface interface {
	GetAllAsInterface() map[string]interface{}
}

func NewHandler(
	containerMgr *container.Manager,
	sessionStore session.Store,
	wsHub *ws.Hub,
	logger *zap.Logger,
	allowedOrigins string,
	maxSessionsPerIP int,
	imageCache ImageCacheInterface,
) *Handler {
	return &Handler{
		containerMgr:     containerMgr,
		sessionStore:     sessionStore,
		wsHub:            wsHub,
		logger:           logger,
		maxSessionsPerIP: maxSessionsPerIP,
		imageCache:       imageCache,
		upgrader: websocket.Upgrader{
			ReadBufferSize:  1024,
			WriteBufferSize: 1024,
			CheckOrigin: func(r *http.Request) bool {
				origin := r.Header.Get("Origin")
				if allowedOrigins == "*" {
					return true
				}
				for _, allowed := range strings.Split(allowedOrigins, ",") {
					if strings.TrimSpace(allowed) == origin {
						return true
					}
				}
				return false
			},
		},
	}
}

type CreateSessionRequest struct {
	OSType string `json:"osType"`
}

type CreateSessionResponse struct {
	SessionID string `json:"sessionId"`
	OSType    string `json:"osType"`
	WSUrl     string `json:"wsUrl"`
}

type ErrorResponse struct {
	Error string `json:"error"`
}

func (h *Handler) CreateSession(w http.ResponseWriter, r *http.Request) {
	var req CreateSessionRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		h.respondError(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	// Validate OS type
	if _, ok := container.GetOSImage(req.OSType); !ok {
		h.respondError(w, "Invalid OS type", http.StatusBadRequest)
		return
	}

	// Get client IP
	clientIP := getClientIP(r)

	// Check session limit per IP
	existingSessions, _ := h.sessionStore.GetByIP(clientIP)
	if len(existingSessions) >= h.maxSessionsPerIP {
		h.respondError(w, "Maximum sessions per IP exceeded", http.StatusTooManyRequests)
		return
	}

	// Generate session ID
	sessionID := uuid.New().String()

	// Create container
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	containerID, err := h.containerMgr.CreateContainer(ctx, req.OSType)
	if err != nil {
		h.logger.Error("Failed to create container", zap.Error(err))
		h.respondError(w, "Failed to create session", http.StatusInternalServerError)
		return
	}

	// Start container
	if err := h.containerMgr.StartContainer(ctx, containerID); err != nil {
		h.logger.Error("Failed to start container", zap.Error(err))
		h.containerMgr.StopAndRemove(ctx, containerID)
		h.respondError(w, "Failed to start session", http.StatusInternalServerError)
		return
	}

	// Create session
	sess := &session.Session{
		ID:          sessionID,
		ContainerID: containerID,
		OSType:      req.OSType,
		CreatedAt:   time.Now(),
		LastActive:  time.Now(),
		IPAddress:   clientIP,
	}

	if err := h.sessionStore.Create(sess); err != nil {
		h.logger.Error("Failed to create session", zap.Error(err))
		h.containerMgr.StopAndRemove(ctx, containerID)
		h.respondError(w, "Failed to create session", http.StatusInternalServerError)
		return
	}

	h.logger.Info("Session created",
		zap.String("session_id", sessionID),
		zap.String("container_id", containerID),
		zap.String("os_type", req.OSType),
	)

	// Respond with session info
	h.respondJSON(w, CreateSessionResponse{
		SessionID: sessionID,
		OSType:    req.OSType,
		WSUrl:     fmt.Sprintf("/ws/%s", sessionID),
	}, http.StatusCreated)
}

func (h *Handler) HandleWebSocket(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	sessionID := vars["sessionId"]

	// Get session
	sess, err := h.sessionStore.Get(sessionID)
	if err != nil {
		h.logger.Error("Session not found", zap.String("session_id", sessionID))
		http.Error(w, "Session not found", http.StatusNotFound)
		return
	}

	// Upgrade connection
	conn, err := h.upgrader.Upgrade(w, r, nil)
	if err != nil {
		h.logger.Error("Failed to upgrade connection", zap.Error(err))
		return
	}

	// Create WebSocket client
	client := ws.NewClient(h.wsHub, conn, sessionID, h.logger)

	// Attach to container
	ctx := context.Background()
	containerConn, err := h.containerMgr.AttachToContainer(ctx, sess.ContainerID)
	if err != nil {
		h.logger.Error("Failed to attach to container", zap.Error(err))
		client.SendMessage(ws.Message{
			Type:    ws.MessageTypeError,
			Message: "Failed to attach to container",
		})
		conn.Close()
		return
	}

	client.SetContainerConnection(containerConn)

	// Register client
	h.wsHub.RegisterClient(client)

	// Send session ready message
	client.SendMessage(ws.Message{
		Type:      ws.MessageTypeSessionReady,
		SessionID: sessionID,
	})

	// Start client pumps
	client.Start(ctx)
}

func (h *Handler) GetSessionStatus(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	sessionID := vars["sessionId"]

	sess, err := h.sessionStore.Get(sessionID)
	if err != nil {
		h.respondError(w, "Session not found", http.StatusNotFound)
		return
	}

	h.respondJSON(w, map[string]interface{}{
		"sessionId":   sess.ID,
		"containerId": sess.ContainerID,
		"osType":      sess.OSType,
		"createdAt":   sess.CreatedAt,
		"lastActive":  sess.LastActive,
	}, http.StatusOK)
}

func (h *Handler) DeleteSession(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	sessionID := vars["sessionId"]

	sess, err := h.sessionStore.Get(sessionID)
	if err != nil {
		h.respondError(w, "Session not found", http.StatusNotFound)
		return
	}

	ctx := context.Background()
	if err := h.containerMgr.StopAndRemove(ctx, sess.ContainerID); err != nil {
		h.logger.Error("Failed to stop container", zap.Error(err))
	}

	if err := h.sessionStore.Delete(sessionID); err != nil {
		h.logger.Error("Failed to delete session", zap.Error(err))
	}

	w.WriteHeader(http.StatusNoContent)
}

func (h *Handler) UploadFile(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	sessionID := vars["sessionId"]

	sess, err := h.sessionStore.Get(sessionID)
	if err != nil {
		h.respondError(w, "Session not found", http.StatusNotFound)
		return
	}

	// Parse multipart form (10MB max)
	if err := r.ParseMultipartForm(10 << 20); err != nil {
		h.respondError(w, "Failed to parse form", http.StatusBadRequest)
		return
	}

	file, header, err := r.FormFile("file")
	if err != nil {
		h.respondError(w, "Failed to read file", http.StatusBadRequest)
		return
	}
	defer file.Close()

	// Read file content
	fileContent, err := io.ReadAll(file)
	if err != nil {
		h.respondError(w, "Failed to read file content", http.StatusInternalServerError)
		return
	}

	// Create tar archive
	var buf bytes.Buffer
	tw := tar.NewWriter(&buf)

	tarHeader := &tar.Header{
		Name: filepath.Base(header.Filename),
		Size: int64(len(fileContent)),
		Mode: 0644,
	}

	if err := tw.WriteHeader(tarHeader); err != nil {
		h.respondError(w, "Failed to create tar header", http.StatusInternalServerError)
		return
	}

	if _, err := tw.Write(fileContent); err != nil {
		h.respondError(w, "Failed to write to tar", http.StatusInternalServerError)
		return
	}

	if err := tw.Close(); err != nil {
		h.respondError(w, "Failed to close tar", http.StatusInternalServerError)
		return
	}

	// Copy to container
	ctx := context.Background()
	if err := h.containerMgr.CopyToContainer(ctx, sess.ContainerID, "/tmp/", &buf); err != nil {
		h.logger.Error("Failed to copy to container", zap.Error(err))
		h.respondError(w, "Failed to upload file", http.StatusInternalServerError)
		return
	}

	h.respondJSON(w, map[string]string{
		"message": "File uploaded successfully",
		"path":    fmt.Sprintf("/tmp/%s", filepath.Base(header.Filename)),
	}, http.StatusOK)
}

func (h *Handler) DownloadFile(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	sessionID := vars["sessionId"]

	sess, err := h.sessionStore.Get(sessionID)
	if err != nil {
		h.respondError(w, "Session not found", http.StatusNotFound)
		return
	}

	// Get file path from query
	filePath := r.URL.Query().Get("path")
	if filePath == "" {
		h.respondError(w, "File path required", http.StatusBadRequest)
		return
	}

	// Validate path (prevent path traversal)
	if strings.Contains(filePath, "..") {
		h.respondError(w, "Invalid file path", http.StatusBadRequest)
		return
	}

	ctx := context.Background()
	reader, err := h.containerMgr.CopyFromContainer(ctx, sess.ContainerID, filePath)
	if err != nil {
		h.logger.Error("Failed to copy from container", zap.Error(err))
		h.respondError(w, "Failed to download file", http.StatusInternalServerError)
		return
	}
	defer reader.Close()

	// Set headers
	w.Header().Set("Content-Type", "application/x-tar")
	w.Header().Set("Content-Disposition", fmt.Sprintf("attachment; filename=%s.tar", filepath.Base(filePath)))

	// Stream file
	if _, err := io.Copy(w, reader); err != nil {
		h.logger.Error("Failed to stream file", zap.Error(err))
	}
}

func (h *Handler) ListImages(w http.ResponseWriter, r *http.Request) {
	// Always return our defined OS images, not the cache
	// The cache is for Docker Hub metadata, but we control what's available
	images := container.ListOSImages()
	h.respondJSON(w, images, http.StatusOK)
}

func (h *Handler) HealthCheck(w http.ResponseWriter, r *http.Request) {
	h.respondJSON(w, map[string]string{"status": "ok"}, http.StatusOK)
}

func (h *Handler) respondJSON(w http.ResponseWriter, data interface{}, status int) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(data)
}

func (h *Handler) respondError(w http.ResponseWriter, message string, status int) {
	h.respondJSON(w, ErrorResponse{Error: message}, status)
}

func getClientIP(r *http.Request) string {
	// Check X-Forwarded-For header
	if ip := r.Header.Get("X-Forwarded-For"); ip != "" {
		return strings.Split(ip, ",")[0]
	}
	// Check X-Real-IP header
	if ip := r.Header.Get("X-Real-IP"); ip != "" {
		return ip
	}
	// Fall back to RemoteAddr
	return strings.Split(r.RemoteAddr, ":")[0]
}
