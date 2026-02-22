package websocket

import (
	"context"
	"encoding/json"
	"io"
	"sync"
	"time"

	"github.com/docker/docker/api/types"
	"github.com/gorilla/websocket"
	"go.uber.org/zap"
)

const (
	writeWait      = 10 * time.Second
	pongWait       = 60 * time.Second
	pingPeriod     = 54 * time.Second
	maxMessageSize = 8192
)

type Client struct {
	hub           *Hub
	conn          *websocket.Conn
	send          chan []byte
	sessionID     string
	containerConn types.HijackedResponse
	logger        *zap.Logger
	closeOnce     sync.Once
	closed        bool
}

func NewClient(hub *Hub, conn *websocket.Conn, sessionID string, logger *zap.Logger) *Client {
	return &Client{
		hub:       hub,
		conn:      conn,
		send:      make(chan []byte, 256),
		sessionID: sessionID,
		logger:    logger,
	}
}

func (c *Client) SetContainerConnection(conn types.HijackedResponse) {
	c.containerConn = conn
}

func (c *Client) closeSendChannel() {
	c.closeOnce.Do(func() {
		c.closed = true
		close(c.send)
	})
}

func (c *Client) readPump(ctx context.Context) {
	defer func() {
		c.hub.unregister <- c
		c.conn.Close()
	}()

	c.conn.SetReadLimit(maxMessageSize)
	c.conn.SetReadDeadline(time.Now().Add(pongWait))
	c.conn.SetPongHandler(func(string) error {
		c.conn.SetReadDeadline(time.Now().Add(pongWait))
		return nil
	})

	for {
		_, message, err := c.conn.ReadMessage()
		if err != nil {
			if websocket.IsUnexpectedCloseError(err, websocket.CloseGoingAway, websocket.CloseAbnormalClosure) {
				c.logger.Error("WebSocket error", zap.Error(err))
			}
			break
		}

		var msg Message
		if err := json.Unmarshal(message, &msg); err != nil {
			c.logger.Error("Failed to unmarshal message", zap.Error(err))
			continue
		}

		// Update session activity
		if c.hub.sessionStore != nil {
			c.hub.sessionStore.UpdateActivity(c.sessionID)
		}

		switch msg.Type {
		case MessageTypeInput:
			// Write input to container stdin
			if c.containerConn.Conn != nil {
				_, err := c.containerConn.Conn.Write([]byte(msg.Data))
				if err != nil {
					c.logger.Error("Failed to write to container", zap.Error(err))
				}
			}
		case MessageTypePing:
			// Respond with pong
			c.SendMessage(Message{Type: MessageTypePong})
		}
	}
}

func (c *Client) writePump() {
	ticker := time.NewTicker(pingPeriod)
	defer func() {
		ticker.Stop()
		c.conn.Close()
	}()

	for {
		select {
		case message, ok := <-c.send:
			c.conn.SetWriteDeadline(time.Now().Add(writeWait))
			if !ok {
				c.conn.WriteMessage(websocket.CloseMessage, []byte{})
				return
			}

			w, err := c.conn.NextWriter(websocket.TextMessage)
			if err != nil {
				return
			}
			w.Write(message)

			// Add queued messages to the current websocket message
			n := len(c.send)
			for i := 0; i < n; i++ {
				w.Write([]byte{'\n'})
				w.Write(<-c.send)
			}

			if err := w.Close(); err != nil {
				return
			}
		case <-ticker.C:
			c.conn.SetWriteDeadline(time.Now().Add(writeWait))
			if err := c.conn.WriteMessage(websocket.PingMessage, nil); err != nil {
				return
			}
		}
	}
}

func (c *Client) containerOutputPump() {
	defer func() {
		if c.containerConn.Conn != nil {
			c.containerConn.Close()
		}
	}()

	buf := make([]byte, 8192)
	for {
		n, err := c.containerConn.Reader.Read(buf)
		if err != nil {
			if err != io.EOF {
				c.logger.Error("Error reading from container", zap.Error(err))
			}
			// Send session end message
			c.SendMessage(Message{
				Type:   MessageTypeSessionEnd,
				Reason: "container_closed",
			})
			break
		}

		if n > 0 {
			// Send output to WebSocket
			c.SendMessage(Message{
				Type: MessageTypeOutput,
				Data: string(buf[:n]),
			})
		}
	}
}

func (c *Client) SendMessage(msg Message) {
	// Check if client is already closed
	if c.closed {
		return
	}

	data, err := json.Marshal(msg)
	if err != nil {
		c.logger.Error("Failed to marshal message", zap.Error(err))
		return
	}

	// Use defer and recover to prevent panic from sending on closed channel
	defer func() {
		if r := recover(); r != nil {
			c.logger.Warn("Attempted to send on closed channel")
		}
	}()

	select {
	case c.send <- data:
	default:
		c.logger.Warn("Send buffer full")
	}
}

func (c *Client) Start(ctx context.Context) {
	go c.writePump()
	go c.readPump(ctx)
	
	// Start pumping container output if connection is set
	if c.containerConn.Conn != nil {
		go c.containerOutputPump()
	}
}
