package registry

import (
	"encoding/json"
	"os"
	"path/filepath"
	"sync"
	"time"

	"go.uber.org/zap"
)

type ImageCache struct {
	mu          sync.RWMutex
	images      map[string]ImageInfo
	lastUpdated time.Time
	logger      *zap.Logger
	cacheFile   string
}

func NewImageCache(logger *zap.Logger, cacheDir string) (*ImageCache, error) {
	// Ensure cache directory exists
	if err := os.MkdirAll(cacheDir, 0755); err != nil {
		return nil, err
	}

	cache := &ImageCache{
		images:    make(map[string]ImageInfo),
		logger:    logger,
		cacheFile: filepath.Join(cacheDir, "docker_images.json"),
	}

	// Try to load from cache file
	if err := cache.loadFromFile(); err != nil {
		logger.Warn("Failed to load cache from file", zap.Error(err))
	}

	return cache, nil
}

// Update replaces the entire cache with new data
func (c *ImageCache) Update(images map[string]ImageInfo) error {
	c.mu.Lock()
	defer c.mu.Unlock()

	c.images = images
	c.lastUpdated = time.Now()

	// Save to file
	return c.saveToFile()
}

// GetAll returns all cached images
func (c *ImageCache) GetAll() map[string]ImageInfo {
	c.mu.RLock()
	defer c.mu.RUnlock()

	// Create a copy to avoid race conditions
	result := make(map[string]ImageInfo, len(c.images))
	for k, v := range c.images {
		result[k] = v
	}

	return result
}

// GetAllAsInterface returns all cached images as interface{} for API compatibility
func (c *ImageCache) GetAllAsInterface() map[string]interface{} {
	c.mu.RLock()
	defer c.mu.RUnlock()

	// Create a copy to avoid race conditions
	result := make(map[string]interface{}, len(c.images))
	for k, v := range c.images {
		result[k] = v
	}

	return result
}

// GetLastUpdated returns when the cache was last updated
func (c *ImageCache) GetLastUpdated() time.Time {
	c.mu.RLock()
	defer c.mu.RUnlock()
	return c.lastUpdated
}

// IsEmpty returns true if the cache is empty
func (c *ImageCache) IsEmpty() bool {
	c.mu.RLock()
	defer c.mu.RUnlock()
	return len(c.images) == 0
}

type cacheData struct {
	Images      map[string]ImageInfo `json:"images"`
	LastUpdated time.Time            `json:"last_updated"`
}

func (c *ImageCache) saveToFile() error {
	data := cacheData{
		Images:      c.images,
		LastUpdated: c.lastUpdated,
	}

	file, err := os.Create(c.cacheFile)
	if err != nil {
		return err
	}
	defer file.Close()

	encoder := json.NewEncoder(file)
	encoder.SetIndent("", "  ")
	if err := encoder.Encode(data); err != nil {
		return err
	}

	c.logger.Info("Cache saved to file", 
		zap.String("file", c.cacheFile),
		zap.Int("count", len(c.images)),
	)

	return nil
}

func (c *ImageCache) loadFromFile() error {
	file, err := os.Open(c.cacheFile)
	if err != nil {
		if os.IsNotExist(err) {
			return nil // Not an error if file doesn't exist yet
		}
		return err
	}
	defer file.Close()

	var data cacheData
	if err := json.NewDecoder(file).Decode(&data); err != nil {
		return err
	}

	c.images = data.Images
	c.lastUpdated = data.LastUpdated

	c.logger.Info("Cache loaded from file", 
		zap.String("file", c.cacheFile),
		zap.Int("count", len(c.images)),
		zap.Time("last_updated", c.lastUpdated),
	)

	return nil
}
