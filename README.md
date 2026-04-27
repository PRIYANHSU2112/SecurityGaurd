# 🛡️ Express.js Production Boilerplate

A production-ready Node.js + Express.js backend boilerplate with **ES Modules**, **Redis**, **Socket.io**, **JWT auth**, **Joi validation**, and clean architecture.

---

## 📁 Project Structure

```
src/
├── app.js                          # Entry point — bootstraps everything
├── config/
│   └── index.js                    # Central env-based config
├── controllers/                    # (Thin — only req/res handling)
├── services/                       # (Fat — all business logic lives here)
├── routes/
│   └── index.js                    # Optional central route registry
├── middlewares/
│   ├── auth.middleware.js          # JWT auth + role authorization
│   ├── cors.middleware.js          # CORS configuration
│   ├── errorHandler.middleware.js  # Global error handler
│   ├── helmet.middleware.js        # Security headers
│   ├── logger.middleware.js        # Morgan HTTP logger
│   ├── notFound.middleware.js      # 404 handler
│   ├── rateLimiter.middleware.js   # Rate limiting
│   └── validate.middleware.js      # Joi validation factory
├── utils/
│   ├── asyncHandler.util.js        # Async error wrapper
│   ├── jwt.util.js                 # Token generation/verification
│   └── response.util.js            # Standardized response helpers
├── errors/
│   └── AppError.js                 # Custom error class
├── redis/
│   └── redisClient.js              # Redis client + cache helpers
├── sockets/
│   └── socket.js                   # Socket.io event handlers
└── modules/
    ├── guard/
    │   ├── guard.controller.js
    │   ├── guard.service.js
    │   ├── guard.routes.js
    │   └── guard.validator.js
    └── client/
        ├── client.controller.js
        ├── client.service.js
        ├── client.routes.js
        └── client.validator.js
```

---

## ⚡ Quick Start

### Prerequisites (Ubuntu)
```bash
# Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Redis
sudo apt update && sudo apt install redis-server -y
sudo systemctl start redis && sudo systemctl enable redis

# Verify
node -v && redis-cli ping
```

### Installation
```bash
# 1. Clone / enter project
cd your-project-folder

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env
# Edit .env with your values

# 4. Start dev server
npm run dev

# 5. Start production server
npm start
```

---

## 🌐 API Endpoints

### Health Check
| Method | Endpoint  | Auth | Description      |
|--------|-----------|------|------------------|
| GET    | /health   | None | Server health    |

### Guard Module — `/api/v1/guard`
| Method | Endpoint    | Auth       | Description             |
|--------|-------------|------------|-------------------------|
| POST   | /register   | None       | Register a new guard    |
| POST   | /login      | None       | Login, receive JWT      |
| GET    | /profile    | JWT        | Get own profile (cached)|
| GET    | /all        | JWT+Admin  | List all guards         |

### Client Module — `/api/v1/client`
| Method | Endpoint    | Auth  | Description             |
|--------|-------------|-------|-------------------------|
| POST   | /register   | None  | Register a new client   |
| POST   | /login      | None  | Login, receive JWT      |
| GET    | /profile    | JWT   | Get own profile (cached)|
| PATCH  | /profile    | JWT   | Update own profile      |

---

## 🔐 Authentication

Send JWT in every protected request header:
```
Authorization: Bearer <your_jwt_token>
```

---

## 🔴 Redis Caching

The profile endpoints use Redis cache (TTL: 10 min):
- Cache hit → returns from Redis
- Cache miss → fetches from DB, stores in Redis
- Profile update → invalidates cache key

---

## 🔌 Socket.io Events

Connect to: `ws://localhost:5001`

| Event (emit)    | Payload                            | Description            |
|-----------------|------------------------------------|------------------------|
| `joinRoom`      | `{ room: "guard-room-1" }`         | Join a socket room     |
| `sendMessage`   | `{ room: "...", message: "..." }`  | Send message to room   |
| `leaveRoom`     | `{ room: "guard-room-1" }`         | Leave a room           |

| Event (listen)       | Description                      |
|----------------------|----------------------------------|
| `receiveMessage`     | Incoming message in room         |
| `roomNotification`   | User joined notification         |

---

## 🛡️ Security Features

| Feature           | Package              | Location                        |
|-------------------|----------------------|---------------------------------|
| Security Headers  | helmet               | middlewares/helmet.middleware   |
| CORS              | cors                 | middlewares/cors.middleware     |
| Rate Limiting     | express-rate-limit   | middlewares/rateLimiter.middleware |
| Input Validation  | joi                  | middlewares/validate.middleware |
| JWT Auth          | jsonwebtoken         | middlewares/auth.middleware     |
| Password Hashing  | bcryptjs             | inside each service             |

---

## 🏗️ Architecture Rules

| Layer       | Responsibility                          | Files                     |
|-------------|------------------------------------------|---------------------------|
| Controller  | Parse req, call service, send res        | `*.controller.js`         |
| Service     | All business logic, DB calls, caching   | `*.service.js`            |
| Route       | Wire methods + middlewares to endpoints | `*.routes.js`             |
| Middleware  | Cross-cutting concerns                  | `middlewares/*.js`        |
| Validator   | Joi schema definitions                  | `*.validator.js`          |
| Error       | AppError + global handler               | `errors/`, `middlewares/` |

---

## 📦 Dependencies

| Package             | Purpose                      |
|---------------------|------------------------------|
| express             | HTTP framework               |
| socket.io           | Real-time WebSocket server   |
| ioredis             | Redis client                 |
| jsonwebtoken        | JWT sign/verify              |
| bcryptjs            | Password hashing             |
| joi                 | Request validation           |
| helmet              | HTTP security headers        |
| cors                | Cross-origin resource sharing|
| express-rate-limit  | IP-based rate limiting       |
| morgan              | HTTP request logger          |
| dotenv              | Environment variable loader  |
| uuid                | UUID generation              |
| nodemon             | Dev auto-restart             |
