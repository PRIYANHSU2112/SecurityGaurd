import 'dotenv/config';
import http from 'http';
import express from 'express';
import { Server as SocketServer } from 'socket.io';

import { corsMiddleware }      from './middlewares/cors.middleware.js';
import { helmetMiddleware }    from './middlewares/helmet.middleware.js';
import { rateLimiter }         from './middlewares/rateLimiter.middleware.js';
import { requestLogger }       from './middlewares/logger.middleware.js';
import { errorHandler }        from './middlewares/errorHandler.middleware.js';
import { notFoundHandler }     from './middlewares/notFound.middleware.js';

import { registerRoutes } from './routes/index.js';

import { initSocket }          from './sockets/socket.js';
import { connectRedis }        from './redis/redisClient.js';
import { connectDB }           from './config/database.js';
import config                  from './config/index.js';

// ─── Create App & HTTP Server ─────────────────
const app    = express();
const server = http.createServer(app);

// ─── Socket.io ───────────────────────────────
const io = new SocketServer(server, {
  cors: { origin: config.corsOrigin, methods: ['GET', 'POST'] },
});
initSocket(io); // delegate socket logic to sockets/socket.js

// ─── Security Middlewares ─────────────────────
app.use(helmetMiddleware);
app.use(corsMiddleware);
app.use(rateLimiter);

// ─── Body Parsing ─────────────────────────────
app.use(express.json({ limit: '10kb' }));        // JSON body
app.use(express.urlencoded({ extended: true })); // URL-encoded body

// ─── HTTP Request Logger ──────────────────────
app.use(requestLogger);

// ─── Health Check ─────────────────────────────
app.get('/health', (_req, res) => res.json({ status: 'ok', env: config.env }));

// ─── Route Registration ───────────────────────
registerRoutes(app);
// ─── 404 & Error Handlers ─────────────────────
app.use(notFoundHandler);
app.use(errorHandler);

// ─── Start Server ─────────────────────────────
const startServer = async () => {
  await connectDB();    // connect MongoDB first (required)
  await connectRedis(); 
  // connect Redis (optional — app continues without it)

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`\n❌ Port ${config.port} is already in use. Kill the other process or change PORT in .env\n`);
      process.exit(1);
    }
    throw err;
  });

  server.listen(config.port, () => {
    console.log(`\n🚀 Server running in [${config.env}] mode on port ${config.port}`);
    console.log(`📡 Socket.io ready`);
    console.log(`🔗 Health: http://localhost:${config.port}/health\n`);
  });
};

startServer();
