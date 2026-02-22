package container

import (
	"context"
	"fmt"
	"io"

	"github.com/docker/docker/api/types"
	"github.com/docker/docker/api/types/container"
	"github.com/docker/docker/client"
	"go.uber.org/zap"
)

type Manager struct {
	client *client.Client
	logger *zap.Logger
}

func NewManager(logger *zap.Logger) (*Manager, error) {
	cli, err := client.NewClientWithOpts(client.FromEnv, client.WithAPIVersionNegotiation())
	if err != nil {
		return nil, fmt.Errorf("failed to create docker client: %w", err)
	}

	return &Manager{
		client: cli,
		logger: logger,
	}, nil
}

func (m *Manager) PullImage(ctx context.Context, imageName string) error {
	m.logger.Info("Pulling image", zap.String("image", imageName))

	reader, err := m.client.ImagePull(ctx, imageName, types.ImagePullOptions{})
	if err != nil {
		return fmt.Errorf("failed to pull image: %w", err)
	}
	defer reader.Close()

	// Consume the output to ensure the pull completes
	_, err = io.Copy(io.Discard, reader)
	return err
}

func (m *Manager) CreateContainer(ctx context.Context, osType string) (string, error) {
	osImage, ok := GetOSImage(osType)
	if !ok {
		return "", fmt.Errorf("unknown OS type: %s", osType)
	}

	// Ensure image is available
	if err := m.PullImage(ctx, osImage.Image); err != nil {
		m.logger.Warn("Failed to pull image, attempting to use cached version",
			zap.String("image", osImage.Image),
			zap.Error(err),
		)
	}

	// Create container configuration
	config := &container.Config{
		Image:        osImage.Image,
		Cmd:          []string{osImage.Shell},
		Tty:          true,
		OpenStdin:    true,
		AttachStdin:  true,
		AttachStdout: true,
		AttachStderr: true,
		WorkingDir:   "/root",
	}

	hostConfig := GetHostConfig()

	resp, err := m.client.ContainerCreate(ctx, config, hostConfig, nil, nil, "")
	if err != nil {
		return "", fmt.Errorf("failed to create container: %w", err)
	}

	m.logger.Info("Container created",
		zap.String("container_id", resp.ID),
		zap.String("os_type", osType),
	)

	return resp.ID, nil
}

func (m *Manager) StartContainer(ctx context.Context, containerID string) error {
	if err := m.client.ContainerStart(ctx, containerID, types.ContainerStartOptions{}); err != nil {
		return fmt.Errorf("failed to start container: %w", err)
	}

	m.logger.Info("Container started", zap.String("container_id", containerID))
	return nil
}

func (m *Manager) StopAndRemove(ctx context.Context, containerID string) error {
	// Stop container with timeout
	timeout := 10
	stopOptions := container.StopOptions{
		Timeout: &timeout,
	}
	
	if err := m.client.ContainerStop(ctx, containerID, stopOptions); err != nil {
		m.logger.Warn("Failed to stop container",
			zap.String("container_id", containerID),
			zap.Error(err),
		)
	}

	// Remove container
	if err := m.client.ContainerRemove(ctx, containerID, types.ContainerRemoveOptions{
		Force: true,
	}); err != nil {
		return fmt.Errorf("failed to remove container: %w", err)
	}

	m.logger.Info("Container stopped and removed", zap.String("container_id", containerID))
	return nil
}

func (m *Manager) AttachToContainer(ctx context.Context, containerID string) (types.HijackedResponse, error) {
	options := types.ContainerAttachOptions{
		Stream: true,
		Stdin:  true,
		Stdout: true,
		Stderr: true,
	}

	resp, err := m.client.ContainerAttach(ctx, containerID, options)
	if err != nil {
		return types.HijackedResponse{}, fmt.Errorf("failed to attach to container: %w", err)
	}

	return resp, nil
}

func (m *Manager) CopyToContainer(ctx context.Context, containerID, path string, content io.Reader) error {
	err := m.client.CopyToContainer(ctx, containerID, path, content, types.CopyToContainerOptions{})
	if err != nil {
		return fmt.Errorf("failed to copy to container: %w", err)
	}
	return nil
}

func (m *Manager) CopyFromContainer(ctx context.Context, containerID, path string) (io.ReadCloser, error) {
	reader, _, err := m.client.CopyFromContainer(ctx, containerID, path)
	if err != nil {
		return nil, fmt.Errorf("failed to copy from container: %w", err)
	}
	return reader, nil
}

func (m *Manager) Close() error {
	return m.client.Close()
}
