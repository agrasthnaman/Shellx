package container

import (
	"testing"

	"go.uber.org/zap"
)

func TestGetOSImage(t *testing.T) {
	tests := []struct {
		name    string
		osType  string
		wantOK  bool
	}{
		{"valid alpine", "alpine", true},
		{"valid ubuntu", "ubuntu", true},
		{"valid debian", "debian", true},
		{"invalid type", "invalid", false},
		{"empty type", "", false},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			_, ok := GetOSImage(tt.osType)
			if ok != tt.wantOK {
				t.Errorf("GetOSImage(%q) ok = %v, want %v", tt.osType, ok, tt.wantOK)
			}
		})
	}
}

func TestListOSImages(t *testing.T) {
	images := ListOSImages()
	
	if len(images) == 0 {
		t.Error("ListOSImages() returned empty map")
	}

	expectedKeys := []string{"alpine", "ubuntu", "debian"}
	for _, key := range expectedKeys {
		if _, ok := images[key]; !ok {
			t.Errorf("ListOSImages() missing expected key %q", key)
		}
	}
}

func TestGetResourceConfig(t *testing.T) {
	resources := GetResourceConfig()

	if resources.Memory != MemoryLimit {
		t.Errorf("Memory = %d, want %d", resources.Memory, MemoryLimit)
	}

	if resources.CPUQuota != CPUQuota {
		t.Errorf("CPUQuota = %d, want %d", resources.CPUQuota, CPUQuota)
	}
}

func TestGetHostConfig(t *testing.T) {
	config := GetHostConfig()

	if config.NetworkMode != "none" {
		t.Errorf("NetworkMode = %q, want %q", config.NetworkMode, "none")
	}

	if config.Resources.Memory != MemoryLimit {
		t.Errorf("Memory limit = %d, want %d", config.Resources.Memory, MemoryLimit)
	}
}

func TestNewManager(t *testing.T) {
	logger := zap.NewNop()
	
	_, err := NewManager(logger)
	// In CI environment, Docker might not be available
	// Just test that the function doesn't panic
	if err != nil {
		t.Logf("NewManager() returned error (expected in CI): %v", err)
	}
}
