/**
 * sockets/socket.js — Socket.io Handler
 * ─────────────────────────────────────────────────
 * Initializes Socket.io events.
 * Called from app.js with the io instance.
 *
 * Features demonstrated:
 *  - Connection / disconnection lifecycle
 *  - Joining a named room
 *  - Sending a message to a room
 *  - Broadcasting to all connected clients
 */

/**
 * @param {import('socket.io').Server} io
 */
export const initSocket = (io) => {
  // ── Connection event ─────────────────────
  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected:  ${socket.id}`);

    // ── Join a Room ───────────────────────
    // Client emits: { room: 'guard-room-1' }
    socket.on('joinRoom', ({ room }) => {
      socket.join(room);
      console.log(`📦 Socket ${socket.id} joined room: ${room}`);

      // Notify others in the room
      socket.to(room).emit('roomNotification', {
        message: `A new user has joined room: ${room}`,
        socketId: socket.id,
      });
    });

    // ── Send Message to Room ──────────────
    // Client emits: { room: 'guard-room-1', message: 'Hello!' }
    socket.on('sendMessage', ({ room, message }) => {
      if (!room || !message) return;

      console.log(`💬 Message in [${room}] from ${socket.id}: ${message}`);

      // Emit to all sockets in the room (including sender)
      io.to(room).emit('receiveMessage', {
        from:    socket.id,
        room,
        message,
        sentAt:  new Date().toISOString(),
      });
    });

    // ── Leave Room ────────────────────────
    socket.on('leaveRoom', ({ room }) => {
      socket.leave(room);
      console.log(`🚪 Socket ${socket.id} left room: ${room}`);
    });

    // ── Disconnect event ─────────────────
    socket.on('disconnect', (reason) => {
      console.log(`❌ Socket disconnected: ${socket.id} — reason: ${reason}`);
    });
  });
};
