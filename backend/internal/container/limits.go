package container

import (
	"github.com/docker/docker/api/types/container"
)

const (
	MemoryLimit = 128 * 1024 * 1024  // 128MB
	CPUQuota    = 50000              // 0.5 CPU (50% of 100ms period)
	CPUPeriod   = 100000             // 100ms
	DiskQuota   = 100 * 1024 * 1024  // 100MB
)

func GetResourceConfig() container.Resources {
	return container.Resources{
		Memory:    MemoryLimit,
		CPUQuota:  CPUQuota,
		CPUPeriod: CPUPeriod,
	}
}

func GetHostConfig() *container.HostConfig {
	return &container.HostConfig{
		Resources: GetResourceConfig(),
		NetworkMode: "none", // No internet access
		ReadonlyRootfs: false, // Set to true for extra security, but may break some commands
		AutoRemove: false, // We'll remove manually for better control
		CapDrop: []string{"ALL"}, // Drop all capabilities
		SecurityOpt: []string{"no-new-privileges"},
	}
}
