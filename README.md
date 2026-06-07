# Scalable Task Management System

A full-stack task management application built as a technical assessment, focused on clean architecture, real-time communication, and scalability awareness.

**Stack:** Node.js (Express), Socket.IO, React.js (planned)  
**Storage:** In-memory (`Map`) — no external database required

---

## Assessment Requirements Coverage

| Requirement | Status | Notes |
|-------------|--------|-------|
| Backend REST API (Node.js + Express) | ✅ Complete | Layered architecture implemented |
| Create / Read / Update / Delete tasks | ✅ Complete | Full CRUD with validation |
| Pagination | ✅ Complete | All list endpoints support `page` & `limit` |
| Filter by status | ✅ Complete | `pending`, `in-progress`, `completed` |
| Search by title | ✅ Complete | Case-insensitive partial match |
| Task model (id, title, description, status, createdAt) | ✅ Complete | UUID ids, auto-generated timestamps |
| Layered architecture (routes → controllers → services) | ✅ Complete | Clear separation of concerns |
| Centralized error handling | ✅ Complete | Global middleware with typed responses |
| Logging middleware | ✅ Complete | Custom logger + Morgan |
| Rate-limiting middleware | ✅ Complete | Configurable via environment variables |
| Environment variables (.env) | ✅ Complete | Centralized in `src/config/env.js` |
| WebSocket / Socket.IO | 🟡 Partial | Server initialized; emit helpers ready |
| React frontend | ⏳ Planned | Backend API is frontend-ready (CORS configured) |

---

## Project Accomplishments

### 1. Backend API — Fully Implemented

A production-oriented REST API with a scalable folder structure:

```
├── server.js                 # HTTP server + Socket.IO bootstrap
├── src/
│   ├── app.js                # Express app, middleware, routes
│   ├── config/
│   │   └── env.js            # Environment variable configuration
│   ├── controllers/
│   │   └── taskController.js # Request/response handling
│   ├── middleware/
│   │   ├── errorHandler.js   # Centralized error handling
│   │   ├── logger.js         # Custom request/response logging
│   │   └── rateLimiter.js    # API rate limiting
│   ├── models/
│   │   └── Task.js           # Task entity & validation
│   ├── routes/
│   │   └── taskRoutes.js     # API route definitions
│   ├── services/
│   │   └── taskService.js    # Business logic & in-memory storage
│   └── sockets/
│       └── socketHandler.js  # WebSocket connection & event emitters
└── vercel.json               # Deployment configuration
```

#### REST Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/tasks` | Create a new task |
| `GET` | `/api/tasks` | Get all tasks (paginated) |
| `GET` | `/api/tasks/:id` | Get a single task by ID |
| `PUT` | `/api/tasks/:id` | Update task (title, description, status) |
| `DELETE` | `/api/tasks/:id` | Delete a task |
| `GET` | `/api/tasks/status/:status` | Filter tasks by status (paginated) |
| `GET` | `/api/tasks/search?q=term` | Search tasks by title (paginated) |
| `GET` | `/health` | Health check endpoint |
| `GET` | `/` | API info & endpoint discovery |

#### Task Schema

```json
{
  "id": "uuid-v4",
  "title": "string (required)",
  "description": "string (required)",
  "status": "pending | in-progress | completed",
  "createdAt": "ISO 8601 timestamp (auto-generated)"
}
```

#### Pagination Response Format

```json
{
  "success": true,
  "data": {
    "tasks": [ /* ... */ ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 3,
      "totalItems": 25,
      "itemsPerPage": 10
    }
  }
}
```

### 2. Layered Architecture

The backend follows a strict three-layer pattern for maintainability and testability:

- **Routes** — Define HTTP endpoints and apply middleware (rate limiting)
- **Controllers** — Parse requests, invoke services, format JSON responses
- **Services** — Contain all business logic and data access (in-memory `Map`)

Errors propagate from services → controllers → centralized `errorHandler`, ensuring consistent API error responses.

### 3. Middleware & Cross-Cutting Concerns

| Middleware | Purpose |
|------------|---------|
| **Helmet** | Security headers |
| **CORS** | Cross-origin support for React dev servers (`:3000`, `:5173`, `:5174`) |
| **Morgan** | HTTP request logging (`dev` format) |
| **Custom Logger** | Request timing and status-code logging |
| **Rate Limiter** | 100 requests per 15 minutes (configurable) |
| **Error Handler** | Maps domain errors to `400`, `404`, and `500` responses |
| **404 Handler** | Unknown route fallback |

### 4. Real-Time WebSocket Infrastructure

Socket.IO is integrated at the server level:

- HTTP server created with `http.createServer` for Socket.IO compatibility
- CORS configured for frontend origins
- Connection/disconnection lifecycle logging
- Event emitters prepared:
  - `task-update` — Broadcasts task changes (includes `status_changed` type)
  - `task-deleted` — Broadcasts task deletions

**WebSocket events (client subscription):**

```javascript
// Listen for task updates
socket.on('task-update', (data) => {
  // data: { task, type, timestamp, oldStatus? }
});

// Listen for task deletions
socket.on('task-deleted', (data) => {
  // data: { taskId, timestamp }
});
```

### 5. Environment Configuration

Configuration is centralized and loaded via `dotenv`:

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `5000` | Server port |
| `NODE_ENV` | `development` | Environment mode |
| `RATE_LIMIT_WINDOW_MS` | `900000` | Rate limit window (15 min) |
| `RATE_LIMIT_MAX_REQUESTS` | `100` | Max requests per window |

Create a `.env` file in the project root:

```env
PORT=5000
NODE_ENV=development
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### 6. Deployment Readiness

- `vercel.json` configured for serverless Node.js deployment
- Graceful shutdown handler (`SIGTERM`) for clean server teardown
- Health check endpoint for load balancer / monitoring probes

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd task-management-system-using-ai

# Install dependencies
npm install

# Create environment file
cp .env.example .env   # or create .env manually (see above)
```

### Running the Server

```bash
# Development (with hot reload)
npm run dev

# Production
npm start
```

The API will be available at `http://localhost:5000`.

### Quick API Test

```bash
# Create a task
curl -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Setup project","description":"Initialize repo and dependencies","status":"in-progress"}'

# Get all tasks (paginated)
curl "http://localhost:5000/api/tasks?page=1&limit=10"

# Filter by status
curl "http://localhost:5000/api/tasks/status/pending?page=1&limit=10"

# Search by title
curl "http://localhost:5000/api/tasks/search?q=setup&page=1&limit=10"

# Update a task
curl -X PUT http://localhost:5000/api/tasks/<task-id> \
  -H "Content-Type: application/json" \
  -d '{"status":"completed"}'

# Delete a task
curl -X DELETE http://localhost:5000/api/tasks/<task-id>
```

---

## Scalability Considerations

Although the current implementation uses in-memory storage, the architecture is designed for horizontal scaling:

### Current Design Decisions

- **Service layer abstraction** — Swapping `Map` for PostgreSQL, MongoDB, or Redis requires changes only in `taskService.js`
- **Stateless API** — No session state on the server; each request is independent
- **Rate limiting** — Protects against abuse at the API gateway level
- **Pagination** — Prevents unbounded data transfer on list endpoints

### Production Scaling Path (Conceptual AWS Awareness)

```
                    ┌─────────────┐
                    │  CloudFront │  (CDN for React static assets)
                    └──────┬──────┘
                           │
                    ┌──────▼──────┐
                    │     ALB     │  (Application Load Balancer)
                    └──────┬──────┘
              ┌────────────┼────────────┐
              │            │            │
       ┌──────▼───┐ ┌──────▼───┐ ┌──────▼───┐
       │  EC2 /   │ │  EC2 /   │ │  EC2 /   │  (Node.js API instances)
       │  ECS #1  │ │  ECS #2  │ │  ECS #3  │
       └──────┬───┘ └──────┬───┘ └──────┬───┘
              │            │            │
              └────────────┼────────────┘
                           │
              ┌────────────▼────────────┐
              │   ElastiCache (Redis)   │  (Shared state + Socket.IO adapter)
              └────────────┬────────────┘
                           │
              ┌────────────▼────────────┐
              │   RDS / DynamoDB      │  (Persistent task storage)
              └───────────────────────┘
```

**Key scaling strategies:**

1. **Database migration** — Replace in-memory `Map` with RDS (PostgreSQL) or DynamoDB
2. **WebSocket scaling** — Use Redis adapter for Socket.IO to broadcast across multiple server instances
3. **Caching** — ElastiCache for frequently accessed task lists and search results
4. **Containerization** — Docker + ECS/EKS for auto-scaling API instances behind an ALB
5. **CI/CD** — CodePipeline or GitHub Actions for automated testing and deployment

---

## Frontend (Planned)

The React frontend will consume the existing API and WebSocket layer:

| Feature | Backend Support | Frontend Status |
|---------|----------------|-----------------|
| Paginated task list | ✅ | ⏳ Planned |
| Create / edit tasks | ✅ | ⏳ Planned |
| Filter by status | ✅ | ⏳ Planned |
| Search by title | ✅ | ⏳ Planned |
| Real-time updates | 🟡 Infrastructure ready | ⏳ Planned |
| Loading & error states | ✅ API error format defined | ⏳ Planned |

**Planned frontend structure:**

```
client/
├── src/
│   ├── components/     # UI components (TaskList, TaskForm, etc.)
│   ├── services/       # API & WebSocket service layer
│   ├── hooks/          # Custom hooks (useTasks, useSocket)
│   ├── context/        # State management (Context API or Zustand)
│   └── App.jsx
```

---

## Dependencies

| Package | Purpose |
|---------|---------|
| `express` | Web framework |
| `socket.io` | Real-time WebSocket communication |
| `cors` | Cross-origin resource sharing |
| `helmet` | Security headers |
| `morgan` | HTTP request logging |
| `express-rate-limit` | API rate limiting |
| `dotenv` | Environment variable management |
| `uuid` | Unique task ID generation |
| `nodemon` | Development hot reload (dev) |

---

## Remaining Work

To fully satisfy the assessment brief:

1. **Wire WebSocket emits** — Call `emitTaskUpdate` / `emitTaskDeleted` from `taskController` on update and delete
2. **Build React frontend** — UI with hooks, API service layer, and Socket.IO client
3. **Add `.env.example`** — Template for environment variables
4. **End-to-end testing** — Verify real-time sync across multiple browser tabs

---
