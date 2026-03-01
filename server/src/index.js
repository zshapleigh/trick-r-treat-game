require('dotenv').config();
const express   = require('express');
const http      = require('http');
const { Server } = require('socket.io');
const cors      = require('cors');
const helmet    = require('helmet');

const { GameRoomManager } = require('./game/game-room-manager');
const { PlayerRegistry }  = require('./game/player-registry');
const { WorldEventBus }   = require('./game/world-event-bus');
const { authRouter }      = require('./auth/auth.routes');
const { socketHandler }   = require('./socket/socket-handler');

// ─────────────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
const app  = express();
const srv  = http.createServer(app);

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:8100' }));
app.use(express.json());

// ── REST Routes ───────────────────────────────────────────────────────────────
app.use('/api/auth', authRouter);

app.get('/api/health', (_, res) => res.json({
  status: 'ok',
  players: PlayerRegistry.count(),
  uptime: process.uptime(),
}));

app.get('/api/house/seed', (_, res) => {
  // Clients may fetch a server-assigned seed so all players share the same house
  res.json({ seed: GameRoomManager.getCurrentSeed() });
});

// ── Socket.io ─────────────────────────────────────────────────────────────────
const io = new Server(srv, {
  cors: {
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:8100',
    methods: ['GET', 'POST'],
  },
  transports: ['websocket', 'polling'],
});

// Attach socket handlers
socketHandler(io, GameRoomManager, PlayerRegistry, WorldEventBus);

// ── World event broadcast loop ────────────────────────────────────────────────
// Every 15 seconds push a world event to all connected clients
setInterval(() => {
  const event = WorldEventBus.generateRandomEvent();
  if (event) {
    io.emit('WORLD_EVENT', event);
  }
}, 15_000);

// ── Player list broadcast ─────────────────────────────────────────────────────
setInterval(() => {
  io.emit('PLAYERS_UPDATE', PlayerRegistry.getOnlineSummary());
}, 5_000);

// ── Start ─────────────────────────────────────────────────────────────────────
srv.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════════╗
  ║   👻  TRICK R TREAT  — MMO Server        ║
  ║   Port: ${PORT}                              ║
  ║   Socket.io + Express ready              ║
  ╚══════════════════════════════════════════╝
  `);
});

module.exports = { app, io };
