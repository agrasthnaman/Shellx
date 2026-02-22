package session

import (
	"time"
)

type Session struct {
	ID          string
	ContainerID string
	OSType      string
	CreatedAt   time.Time
	LastActive  time.Time
	IPAddress   string
}

type Store interface {
	Create(session *Session) error
	Get(id string) (*Session, error)
	Delete(id string) error
	UpdateActivity(id string) error
	GetByIP(ip string) ([]*Session, error)
	GetAll() []*Session
}
