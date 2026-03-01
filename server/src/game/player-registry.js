const { v4: uuidv4 } = require('uuid');

// ─────────────────────────────────────────────────────────────────────────────
// PlayerRegistry — in-memory online player store
// In production: replace with Redis for horizontal scaling
// ─────────────────────────────────────────────────────────────────────────────

class _PlayerRegistry {
  constructor() {
    this._players = new Map(); // playerId → player
    this._sockets = new Map(); // playerId → socketId
  }

  register({ id, socketId, name, class: cls, floor, status }) {
    this._players.set(id, { id, name, class: cls, floor, status, level: 1, emoji: '👤' });
    this._sockets.set(id, socketId);
  }

  get(id)           { return this._players.get(id); }
  getSocketId(id)   { return this._sockets.get(id); }
  count()           { return this._players.size; }

  updateStatus(id, patch) {
    const p = this._players.get(id);
    if (p) this._players.set(id, { ...p, ...patch });
  }

  updatePosition(id, coord) {
    const p = this._players.get(id);
    if (p) this._players.set(id, { ...p, position: coord });
  }

  remove(id) {
    this._players.delete(id);
    this._sockets.delete(id);
  }

  getOnlineSummary() {
    return Array.from(this._players.values()).map(p => ({
      id:     p.id,
      name:   p.name,
      class:  p.class,
      emoji:  p.emoji,
      level:  p.level,
      floor:  p.floor,
      status: p.status,
      isOnSameFloor: false, // client fills this in based on own floor
    }));
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// GameRoomManager — tracks player-built rooms across all floors
// ─────────────────────────────────────────────────────────────────────────────

class _GameRoomManager {
  constructor() {
    this._rooms  = new Map(); // `${floor}-${x}-${y}` → room
    this._seed   = Date.now() ^ 0xdeadbeef;
  }

  getCurrentSeed() { return this._seed; }
  rotateSeed()     { this._seed = Date.now() ^ Math.floor(Math.random() * 0xffffff); }

  addRoom(room) {
    const key = `${room.floor}-${room.coord.x}-${room.coord.y}`;
    this._rooms.set(key, { ...room, builtAt: Date.now() });
  }

  getRoom(floor, x, y) {
    return this._rooms.get(`${floor}-${x}-${y}`) ?? null;
  }

  getRoomsForFloor(floor) {
    return Array.from(this._rooms.values()).filter(r => r.floor === floor);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// WorldEventBus — broadcast-worthy game events
// ─────────────────────────────────────────────────────────────────────────────

const RANDOM_EVENTS = [
  { message: 'A BOSS has spawned on Floor 5!',            emoji: '💀', type: 'BOSS'    },
  { message: 'New treasure room discovered on Floor 3',   emoji: '💎', type: 'DISCOVER'},
  { message: 'The house shifts — layout partially updated',emoji: '🏠',type: 'SYSTEM'  },
  { message: 'A cursed relic appeared in the Crypt',      emoji: '⚗️', type: 'LOOT'   },
  { message: 'Dark energy surges through Floor 4',         emoji: '🌑', type: 'SYSTEM' },
  { message: 'A mysterious card shrine opened on Floor 2', emoji: '🃏', type: 'DISCOVER'},
];

class _WorldEventBus {
  constructor() { this._events = []; }

  push(event) {
    const e = { ...event, id: uuidv4(), timestamp: new Date() };
    this._events.unshift(e);
    if (this._events.length > 100) this._events.pop();
    return e;
  }

  latest()  { return this._events[0] ?? null; }
  recent(n = 10) { return this._events.slice(0, n); }

  generateRandomEvent() {
    if (Math.random() > 0.3) return null; // 70% chance of no event
    const template = RANDOM_EVENTS[Math.floor(Math.random() * RANDOM_EVENTS.length)];
    return this.push(template);
  }
}

const PlayerRegistry  = new _PlayerRegistry();
const GameRoomManager = new _GameRoomManager();
const WorldEventBus   = new _WorldEventBus();

module.exports = { PlayerRegistry, GameRoomManager, WorldEventBus };
