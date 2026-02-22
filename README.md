# Shellx

**Instant container environments in your browser. Zero setup.**

Spin up 50+ OS and development environments with a web-based terminal. Perfect for testing, learning, and quick experiments.

---

## Features

- 50+ environments (Ubuntu, Alpine, Node.js, Python, Go, Rust, Java, etc.)
- Interactive terminal with file upload/download
- Session management with auto-cleanup
- Modern, responsive UI

---

## Quick Start

### Prerequisites
- Docker Desktop or Rancher Desktop (running)
- Go 1.24+ (backend dev)
- Node.js 18+ (frontend dev)

### Setup

```bash
# Clone
git clone https://github.com/yourusername/shellx.git
cd shellx

# Backend
cd backend
cp .env.example .env
# Edit .env and set DOCKER_HOST
go run cmd/server/main.go

# Frontend (new terminal)
cd frontend
npm install
npm run dev

# Open http://localhost:5173
```

### Using Makefile

```bash
make install    # Install dependencies
make dev        # Start both backend + frontend
make test       # Run tests
make build      # Build for production
```

### Using Docker Compose

```bash
docker-compose up
# Open http://localhost:5173
```

---

## Configuration

Edit `backend/.env`:

```bash
# For Docker Desktop
DOCKER_HOST=unix:///var/run/docker.sock

# For Rancher Desktop (macOS)
DOCKER_HOST=unix:///Users/YOUR_USERNAME/.rd/docker.sock

# Session settings
SESSION_TIMEOUT=5m
MAX_SESSIONS_PER_IP=10
```

---

## Architecture

```
shellx/
├── backend/          # Go + Docker API
│   ├── cmd/          # Server entry point
│   └── internal/     # Core logic (api, container, session, websocket)
├── frontend/         # React + TypeScript + Vite
│   └── src/          # Components, hooks, services
└── docker-compose.yml
```

**Tech Stack:**
- Backend: Go, Docker SDK, WebSocket
- Frontend: React, TypeScript, TailwindCSS, xterm.js

---

## API

### REST Endpoints
- `GET /api/health` - Health check
- `GET /api/images` - List environments
- `POST /api/sessions` - Create session
- `DELETE /api/sessions/:id` - Delete session
- `POST /api/sessions/:id/upload` - Upload file
- `GET /api/sessions/:id/download` - Download file

### WebSocket
- `ws://localhost:8080/ws/:sessionId` - Terminal stream

---

## Troubleshooting

**Docker connection fails:**
- Check Docker is running
- Verify `DOCKER_HOST` in `.env`
- Test: `docker ps`

**Port in use:**
```bash
lsof -i :8080  # Find process
kill -9 <PID>  # Kill it
```

**Session limit exceeded:**
- Increase `MAX_SESSIONS_PER_IP` in `.env`
- Clean up: `docker ps -a | grep shellx`
- Restart backend

---

## License

MIT License - see [LICENSE](LICENSE)

---

**Built for developers, by developers** 🚀
