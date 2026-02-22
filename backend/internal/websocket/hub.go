package websocket

import (
	"go.uber.org/zap"
)

type SessionStore interface {
	UpdateActivity(id string) error
}

type Hub struct {
	clients      map[*Client]bool
	register     chan *Client
	unregister   chan *Client
	sessionStore SessionStore
	logger       *zap.Logger
}

func NewHub(sessionStore SessionStore, logger *zap.Logger) *Hub {
	return &Hub{
		clients:      make(map[*Client]bool),
		register:     make(chan *Client),
		unregister:   make(chan *Client),
		sessionStore: sessionStore,
		logger:       logger,
	}
}

func (h *Hub) Run() {
	for {
		select {
		case client := <-h.register:
			h.clients[client] = true
			h.logger.Info("Client registered",
				zap.String("session_id", client.sessionID),
			)
		case client := <-h.unregister:
			if _, ok := h.clients[client]; ok {
				delete(h.clients, client)
				client.closeSendChannel()
				h.logger.Info("Client unregistered",
					zap.String("session_id", client.sessionID),
				)
			}
		}
	}
}

func (h *Hub) RegisterClient(client *Client) {
	h.register <- client
}

func (h *Hub) UnregisterClient(client *Client) {
	h.unregister <- client
}
