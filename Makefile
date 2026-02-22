.PHONY: help install dev build clean test

help:
	@echo "Shellx - Development Commands"
	@echo ""
	@echo "  make install       Install dependencies"
	@echo "  make dev           Start backend + frontend"
	@echo "  make test          Run all tests"
	@echo "  make build         Build for production"
	@echo "  make clean         Remove build artifacts"
	@echo ""

install:
	@echo "Installing dependencies..."
	cd backend && go mod download
	cd frontend && npm install
	@echo "✅ Done!"

dev:
	@echo "Starting Shellx..."
	@echo "Backend: http://localhost:8080"
	@echo "Frontend: http://localhost:5173"
	@make -j2 dev-backend dev-frontend

dev-backend:
	cd backend && go run cmd/server/main.go

dev-frontend:
	cd frontend && npm run dev

build:
	@echo "Building..."
	cd backend && go build -o bin/shellx cmd/server/main.go
	cd frontend && npm run build
	@echo "✅ Built!"

test:
	@echo "Running tests..."
	cd backend && go test ./...
	cd frontend && npm run test

clean:
	@echo "Cleaning..."
	rm -rf backend/bin/ backend/shellx
	rm -rf frontend/dist/ frontend/.vite/
	@echo "✅ Cleaned!"
