package session

import (
	"context"
	"time"

	"go.uber.org/zap"
)

type CleanupService struct {
	store          Store
	containerMgr   ContainerManager
	logger         *zap.Logger
	sessionTimeout time.Duration
	maxAge         time.Duration
}

type ContainerManager interface {
	StopAndRemove(ctx context.Context, containerID string) error
}

func NewCleanupService(store Store, containerMgr ContainerManager, logger *zap.Logger, sessionTimeout time.Duration) *CleanupService {
	return &CleanupService{
		store:          store,
		containerMgr:   containerMgr,
		logger:         logger,
		sessionTimeout: sessionTimeout,
		maxAge:         15 * time.Minute, // Maximum session age
	}
}

func (c *CleanupService) Start(ctx context.Context) {
	ticker := time.NewTicker(30 * time.Second)
	defer ticker.Stop()

	for {
		select {
		case <-ctx.Done():
			c.logger.Info("Stopping cleanup service")
			return
		case <-ticker.C:
			c.cleanup(ctx)
		}
	}
}

func (c *CleanupService) cleanup(ctx context.Context) {
	sessions := c.store.GetAll()
	now := time.Now()

	for _, session := range sessions {
		shouldClean := false
		reason := ""

		// Check if session is idle too long
		if now.Sub(session.LastActive) > c.sessionTimeout {
			shouldClean = true
			reason = "idle timeout"
		}

		// Check if session is too old
		if now.Sub(session.CreatedAt) > c.maxAge {
			shouldClean = true
			reason = "max age exceeded"
		}

		if shouldClean {
			c.logger.Info("Cleaning up session",
				zap.String("session_id", session.ID),
				zap.String("container_id", session.ContainerID),
				zap.String("reason", reason),
			)

			// Stop and remove container
			if err := c.containerMgr.StopAndRemove(ctx, session.ContainerID); err != nil {
				c.logger.Error("Failed to stop container",
					zap.String("container_id", session.ContainerID),
					zap.Error(err),
				)
			}

			// Remove session from store
			if err := c.store.Delete(session.ID); err != nil {
				c.logger.Error("Failed to delete session",
					zap.String("session_id", session.ID),
					zap.Error(err),
				)
			}
		}
	}
}
