package session

import (
	"testing"
	"time"
)

func TestMemoryStore_Create(t *testing.T) {
	store := NewMemoryStore()
	
	sess := &Session{
		ID:          "test-123",
		ContainerID: "container-123",
		OSType:      "alpine",
		CreatedAt:   time.Now(),
		LastActive:  time.Now(),
		IPAddress:   "127.0.0.1",
	}

	err := store.Create(sess)
	if err != nil {
		t.Fatalf("Create() error = %v", err)
	}

	// Try to create duplicate
	err = store.Create(sess)
	if err != ErrSessionExists {
		t.Errorf("Create() duplicate error = %v, want %v", err, ErrSessionExists)
	}
}

func TestMemoryStore_Get(t *testing.T) {
	store := NewMemoryStore()
	
	sess := &Session{
		ID:          "test-123",
		ContainerID: "container-123",
		OSType:      "alpine",
		CreatedAt:   time.Now(),
		LastActive:  time.Now(),
		IPAddress:   "127.0.0.1",
	}

	store.Create(sess)

	retrieved, err := store.Get("test-123")
	if err != nil {
		t.Fatalf("Get() error = %v", err)
	}

	if retrieved.ID != sess.ID {
		t.Errorf("Get() ID = %v, want %v", retrieved.ID, sess.ID)
	}

	// Try to get non-existent session
	_, err = store.Get("non-existent")
	if err != ErrSessionNotFound {
		t.Errorf("Get() error = %v, want %v", err, ErrSessionNotFound)
	}
}

func TestMemoryStore_Delete(t *testing.T) {
	store := NewMemoryStore()
	
	sess := &Session{
		ID:          "test-123",
		ContainerID: "container-123",
		OSType:      "alpine",
		CreatedAt:   time.Now(),
		LastActive:  time.Now(),
		IPAddress:   "127.0.0.1",
	}

	store.Create(sess)
	err := store.Delete("test-123")
	if err != nil {
		t.Fatalf("Delete() error = %v", err)
	}

	_, err = store.Get("test-123")
	if err != ErrSessionNotFound {
		t.Errorf("After Delete(), Get() error = %v, want %v", err, ErrSessionNotFound)
	}
}

func TestMemoryStore_UpdateActivity(t *testing.T) {
	store := NewMemoryStore()
	
	sess := &Session{
		ID:          "test-123",
		ContainerID: "container-123",
		OSType:      "alpine",
		CreatedAt:   time.Now(),
		LastActive:  time.Now().Add(-1 * time.Minute),
		IPAddress:   "127.0.0.1",
	}

	store.Create(sess)
	
	time.Sleep(10 * time.Millisecond)
	
	err := store.UpdateActivity("test-123")
	if err != nil {
		t.Fatalf("UpdateActivity() error = %v", err)
	}

	updated, _ := store.Get("test-123")
	if updated.LastActive.Before(sess.LastActive) {
		t.Error("UpdateActivity() did not update LastActive timestamp")
	}
}

func TestMemoryStore_GetByIP(t *testing.T) {
	store := NewMemoryStore()
	
	sess1 := &Session{
		ID:          "test-1",
		ContainerID: "container-1",
		OSType:      "alpine",
		CreatedAt:   time.Now(),
		LastActive:  time.Now(),
		IPAddress:   "192.168.1.1",
	}

	sess2 := &Session{
		ID:          "test-2",
		ContainerID: "container-2",
		OSType:      "ubuntu",
		CreatedAt:   time.Now(),
		LastActive:  time.Now(),
		IPAddress:   "192.168.1.1",
	}

	sess3 := &Session{
		ID:          "test-3",
		ContainerID: "container-3",
		OSType:      "debian",
		CreatedAt:   time.Now(),
		LastActive:  time.Now(),
		IPAddress:   "192.168.1.2",
	}

	store.Create(sess1)
	store.Create(sess2)
	store.Create(sess3)

	sessions, err := store.GetByIP("192.168.1.1")
	if err != nil {
		t.Fatalf("GetByIP() error = %v", err)
	}

	if len(sessions) != 2 {
		t.Errorf("GetByIP() returned %d sessions, want 2", len(sessions))
	}
}

func TestMemoryStore_GetAll(t *testing.T) {
	store := NewMemoryStore()
	
	sess1 := &Session{ID: "test-1", IPAddress: "127.0.0.1"}
	sess2 := &Session{ID: "test-2", IPAddress: "127.0.0.1"}
	sess3 := &Session{ID: "test-3", IPAddress: "127.0.0.1"}

	store.Create(sess1)
	store.Create(sess2)
	store.Create(sess3)

	all := store.GetAll()
	if len(all) != 3 {
		t.Errorf("GetAll() returned %d sessions, want 3", len(all))
	}
}
