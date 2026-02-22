package registry

import (
	"context"
	"time"

	"go.uber.org/zap"
)

type Updater struct {
	client *DockerHubClient
	cache  *ImageCache
	logger *zap.Logger
	ticker *time.Ticker
	stopCh chan struct{}
}

func NewUpdater(client *DockerHubClient, cache *ImageCache, logger *zap.Logger) *Updater {
	return &Updater{
		client: client,
		cache:  cache,
		logger: logger,
		stopCh: make(chan struct{}),
	}
}

// Start begins the periodic update process
func (u *Updater) Start(ctx context.Context, interval time.Duration) {
	u.logger.Info("Starting image updater", zap.Duration("interval", interval))

	// Do an initial update if cache is empty
	if u.cache.IsEmpty() {
		u.logger.Info("Cache is empty, performing initial update")
		if err := u.update(); err != nil {
			u.logger.Error("Initial update failed", zap.Error(err))
		}
	}

	// Start the ticker
	u.ticker = time.NewTicker(interval)

	go func() {
		for {
			select {
			case <-ctx.Done():
				u.logger.Info("Context cancelled, stopping updater")
				return
			case <-u.stopCh:
				u.logger.Info("Stop signal received, stopping updater")
				return
			case <-u.ticker.C:
				u.logger.Info("Periodic update triggered")
				if err := u.update(); err != nil {
					u.logger.Error("Periodic update failed", zap.Error(err))
				}
			}
		}
	}()
}

// Stop stops the periodic updates
func (u *Updater) Stop() {
	u.logger.Info("Stopping image updater")
	if u.ticker != nil {
		u.ticker.Stop()
	}
	close(u.stopCh)
}

// UpdateNow triggers an immediate update
func (u *Updater) UpdateNow() error {
	u.logger.Info("Manual update triggered")
	return u.update()
}

func (u *Updater) update() error {
	startTime := time.Now()
	u.logger.Info("Fetching latest image information from Docker Hub")

	images, err := u.client.FetchOfficialImages()
	if err != nil {
		return err
	}

	if err := u.cache.Update(images); err != nil {
		return err
	}

	duration := time.Since(startTime)
	u.logger.Info("Image cache updated successfully",
		zap.Int("count", len(images)),
		zap.Duration("duration", duration),
	)

	return nil
}
