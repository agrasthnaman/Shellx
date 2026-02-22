package websocket

const (
	MessageTypeInput        = "input"
	MessageTypeOutput       = "output"
	MessageTypeResize       = "resize"
	MessageTypeSessionReady = "session_ready"
	MessageTypeSessionEnd   = "session_end"
	MessageTypeError        = "error"
	MessageTypePing         = "ping"
	MessageTypePong         = "pong"
)

type Message struct {
	Type      string `json:"type"`
	Data      string `json:"data,omitempty"`
	SessionID string `json:"sessionId,omitempty"`
	Reason    string `json:"reason,omitempty"`
	Message   string `json:"message,omitempty"`
	Rows      int    `json:"rows,omitempty"`
	Cols      int    `json:"cols,omitempty"`
}
