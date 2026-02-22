package config

import (
	"os"
	"strconv"
	"time"
)

type Config struct {
	Port              string
	DockerHost        string
	SessionTimeout    time.Duration
	MaxSessionsPerIP  int
	AllowedOrigins    string
	LogLevel          string
}

func Load() *Config {
	return &Config{
		Port:              getEnv("PORT", "8080"),
		DockerHost:        getEnv("DOCKER_HOST", "unix:///var/run/docker.sock"),
		SessionTimeout:    parseDuration(getEnv("SESSION_TIMEOUT", "5m")),
		MaxSessionsPerIP:  parseInt(getEnv("MAX_SESSIONS_PER_IP", "5")),
		AllowedOrigins:    getEnv("ALLOWED_ORIGINS", "http://localhost:5173"),
		LogLevel:          getEnv("LOG_LEVEL", "info"),
	}
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}

func parseDuration(s string) time.Duration {
	d, err := time.ParseDuration(s)
	if err != nil {
		return 5 * time.Minute
	}
	return d
}

func parseInt(s string) int {
	i, err := strconv.Atoi(s)
	if err != nil {
		return 5
	}
	return i
}
