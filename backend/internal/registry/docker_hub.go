package registry

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"strings"
	"time"

	"go.uber.org/zap"
)

const (
	dockerHubAPI = "https://hub.docker.com/v2"
	registryAPI  = "https://registry.hub.docker.com/v2"
)

type DockerHubClient struct {
	logger     *zap.Logger
	httpClient *http.Client
}

type ImageInfo struct {
	Name        string   `json:"name"`
	Description string   `json:"description"`
	Tags        []string `json:"tags"`
	Size        int64    `json:"size"`
	Icon        string   `json:"icon"`
	Category    string   `json:"category"`
	LastUpdated string   `json:"last_updated"`
}

type TagsResponse struct {
	Count   int `json:"count"`
	Results []struct {
		Name        string `json:"name"`
		FullSize    int64  `json:"full_size"`
		LastUpdated string `json:"last_updated"`
	} `json:"results"`
}

type RepositoryResponse struct {
	Name        string `json:"name"`
	Description string `json:"description"`
	PullCount   int    `json:"pull_count"`
	StarCount   int    `json:"star_count"`
}

func NewDockerHubClient(logger *zap.Logger) *DockerHubClient {
	return &DockerHubClient{
		logger: logger,
		httpClient: &http.Client{
			Timeout: 30 * time.Second,
		},
	}
}

// FetchOfficialImages fetches information about official Docker images
func (c *DockerHubClient) FetchOfficialImages() (map[string]ImageInfo, error) {
	images := make(map[string]ImageInfo)

	// Define the images we want to fetch
	imageDefs := []struct {
		repo     string
		name     string
		icon     string
		category string
		shell    string
	}{
		// Popular
		{"library/ubuntu", "Ubuntu", "🐧", "popular", "/bin/bash"},
		{"library/debian", "Debian", "🌀", "popular", "/bin/bash"},

		// Lightweight
		{"library/alpine", "Alpine Linux", "🏔️", "lightweight", "/bin/sh"},
		{"library/busybox", "BusyBox", "📦", "lightweight", "/bin/sh"},

		// Enterprise
		{"rockylinux/rockylinux", "Rocky Linux", "⛰️", "enterprise", "/bin/bash"},
		{"almalinux/almalinux", "AlmaLinux", "🏢", "enterprise", "/bin/bash"},
		{"library/fedora", "Fedora", "🎩", "enterprise", "/bin/bash"},

		// Development
		{"library/node", "Node.js", "💚", "development", "/bin/sh"},
		{"library/python", "Python", "🐍", "development", "/bin/sh"},
		{"library/golang", "Go", "🔷", "development", "/bin/sh"},
		{"library/rust", "Rust", "🦀", "development", "/bin/sh"},
		{"library/openjdk", "OpenJDK", "☕", "development", "/bin/bash"},
		{"library/ruby", "Ruby", "💎", "development", "/bin/sh"},

		// Specialized
		{"library/archlinux", "Arch Linux", "🏛️", "specialized", "/bin/bash"},
		{"nixos/nix", "NixOS", "❄️", "specialized", "/bin/sh"},
	}

	for _, img := range imageDefs {
		c.logger.Info("Fetching image info", zap.String("repo", img.repo))

		// Fetch repository info
		repoInfo, err := c.fetchRepositoryInfo(img.repo)
		if err != nil {
			c.logger.Warn("Failed to fetch repo info", zap.String("repo", img.repo), zap.Error(err))
			continue
		}

		// Fetch tags
		tags, err := c.fetchTags(img.repo)
		if err != nil {
			c.logger.Warn("Failed to fetch tags", zap.String("repo", img.repo), zap.Error(err))
			continue
		}

		// Get the latest tag or most common version tags
		latestTags := c.filterRelevantTags(tags)

		// Create entries for each relevant tag
		for _, tag := range latestTags {
			key := c.generateKey(img.repo, tag.Name)

			// Create description
			description := repoInfo.Description
			if len(description) > 100 {
				description = description[:97] + "..."
			}

			images[key] = ImageInfo{
				Name:        fmt.Sprintf("%s %s", img.name, tag.Name),
				Description: description,
				Tags:        []string{tag.Name, img.category},
				Size:        tag.FullSize,
				Icon:        img.icon,
				Category:    img.category,
				LastUpdated: tag.LastUpdated,
			}
		}
	}

	c.logger.Info("Fetched image info", zap.Int("count", len(images)))
	return images, nil
}

func (c *DockerHubClient) fetchRepositoryInfo(repo string) (*RepositoryResponse, error) {
	url := fmt.Sprintf("%s/repositories/%s", dockerHubAPI, repo)

	resp, err := c.httpClient.Get(url)
	if err != nil {
		return nil, fmt.Errorf("failed to fetch repository: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		body, _ := io.ReadAll(resp.Body)
		return nil, fmt.Errorf("unexpected status %d: %s", resp.StatusCode, string(body))
	}

	var repoInfo RepositoryResponse
	if err := json.NewDecoder(resp.Body).Decode(&repoInfo); err != nil {
		return nil, fmt.Errorf("failed to decode response: %w", err)
	}

	return &repoInfo, nil
}

func (c *DockerHubClient) fetchTags(repo string) ([]struct {
	Name        string `json:"name"`
	FullSize    int64  `json:"full_size"`
	LastUpdated string `json:"last_updated"`
}, error) {
	url := fmt.Sprintf("%s/repositories/%s/tags?page_size=100", dockerHubAPI, repo)

	resp, err := c.httpClient.Get(url)
	if err != nil {
		return nil, fmt.Errorf("failed to fetch tags: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("unexpected status %d", resp.StatusCode)
	}

	var tagsResp TagsResponse
	if err := json.NewDecoder(resp.Body).Decode(&tagsResp); err != nil {
		return nil, fmt.Errorf("failed to decode response: %w", err)
	}

	return tagsResp.Results, nil
}

func (c *DockerHubClient) filterRelevantTags(tags []struct {
	Name        string `json:"name"`
	FullSize    int64  `json:"full_size"`
	LastUpdated string `json:"last_updated"`
}) []struct {
	Name        string `json:"name"`
	FullSize    int64  `json:"full_size"`
	LastUpdated string `json:"last_updated"`
} {
	var filtered []struct {
		Name        string `json:"name"`
		FullSize    int64  `json:"full_size"`
		LastUpdated string `json:"last_updated"`
	}

	// Priority tags we want to include
	priorityTags := map[string]bool{
		"latest":   true,
		"stable":   true,
		"lts":      true,
		"alpine":   true,
		"slim":     true,
		"bookworm": true,
		"bullseye": true,
		"jammy":    true,
		"focal":    true,
		"noble":    true,
	}

	// Version patterns (e.g., 3.19, 22.04, 20)
	for _, tag := range tags {
		tagLower := strings.ToLower(tag.Name)

		// Include priority tags
		if priorityTags[tagLower] {
			filtered = append(filtered, tag)
			continue
		}

		// Include version-like tags (numbers with dots, or just numbers)
		if c.isVersionTag(tag.Name) {
			filtered = append(filtered, tag)
			if len(filtered) >= 3 {
				break
			}
		}
	}

	// If no filtered tags, take latest
	if len(filtered) == 0 && len(tags) > 0 {
		filtered = append(filtered, tags[0])
	}

	return filtered
}

func (c *DockerHubClient) isVersionTag(tag string) bool {
	// Check if tag looks like a version (e.g., 3.19, 22.04, 20, 1.22-alpine)
	parts := strings.Split(tag, "-")
	mainPart := parts[0]

	// Check if it starts with a digit
	if len(mainPart) == 0 || !isDigit(mainPart[0]) {
		return false
	}

	// Check if it contains only digits and dots
	for _, char := range mainPart {
		if !isDigit(byte(char)) && char != '.' {
			return false
		}
	}

	return true
}

func isDigit(c byte) bool {
	return c >= '0' && c <= '9'
}

func (c *DockerHubClient) generateKey(repo, tag string) string {
	// Remove library/ prefix if present
	repo = strings.TrimPrefix(repo, "library/")
	// Replace / with -
	repo = strings.ReplaceAll(repo, "/", "-")
	// Create key
	return fmt.Sprintf("%s-%s", repo, tag)
}

func (c *DockerHubClient) formatSize(bytes int64) string {
	const unit = 1024
	if bytes < unit {
		return fmt.Sprintf("%d B", bytes)
	}
	div, exp := int64(unit), 0
	for n := bytes / unit; n >= unit; n /= unit {
		div *= unit
		exp++
	}
	return fmt.Sprintf("%.1f %cB", float64(bytes)/float64(div), "KMGTPE"[exp])
}
