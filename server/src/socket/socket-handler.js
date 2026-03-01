/**
 * socketHandler — wires up all Socket.io event listeners for the MMO.
 * Each client connection gets its own scope; shared state lives in the
 * injected managers.
 */
function socketHandler(io, GameRoomManager, PlayerRegistry, WorldEventBus) {

  io.on('connection', (socket) => {
    console.log(`[Socket] Connected: ${socket.id}`);
    let currentPlayerId = null;
    let currentFloor    = null;

    // ── Auth / Register ─────────────────────────────────────────────────────

    socket.on('REGISTER', ({ playerId, name, playerClass }) => {
      currentPlayerId = playerId;
      PlayerRegistry.register({
        id:       playerId,
        socketId: socket.id,
        name,
        class:    playerClass,
        floor:    1,
        status:   'EXPLORING',
      });

      // Broadcast join to world
      WorldEventBus.push({
        type:     'SYSTEM',
        message:  `${name} has entered the Haunted House`,
        emoji:    '👻',
        playerId,
      });
      io.emit('WORLD_EVENT', WorldEventBus.latest());

      // Send current player list to new joiner
      socket.emit('PLAYERS_UPDATE', PlayerRegistry.getOnlineSummary());
    });

    // ── Floor Management ────────────────────────────────────────────────────

    socket.on('JOIN_FLOOR', ({ floorNumber, playerId }) => {
      // Leave previous floor room
      if (currentFloor !== null) {
        socket.leave(`floor-${currentFloor}`);
        io.to(`floor-${currentFloor}`).emit('PLAYER_LEFT', { playerId });
      }

      currentFloor = floorNumber;
      socket.join(`floor-${floorNumber}`);
      PlayerRegistry.updateStatus(playerId, { floor: floorNumber });

      // Notify others on this floor
      const player = PlayerRegistry.get(playerId);
      if (player) {
        socket.to(`floor-${floorNumber}`).emit('PLAYER_JOINED', {
          id:    player.id,
          name:  player.name,
          class: player.class,
          floor: floorNumber,
          status: 'EXPLORING',
          emoji: player.emoji ?? '👤',
          level: player.level ?? 1,
          isOnSameFloor: true,
        });
      }
    });

    // ── Movement ────────────────────────────────────────────────────────────

    socket.on('PLAYER_MOVED', ({ playerId, coord }) => {
      PlayerRegistry.updatePosition(playerId, coord);
      // Broadcast to same-floor players (not self)
      socket.to(`floor-${currentFloor}`).emit('PLAYER_MOVED', { playerId, coord });
    });

    // ── Combat Events ───────────────────────────────────────────────────────

    socket.on('COMBAT_START', ({ playerId, enemyName, floor }) => {
      PlayerRegistry.updateStatus(playerId, { status: 'IN_COMBAT' });
      const player = PlayerRegistry.get(playerId);
      if (player) {
        WorldEventBus.push({
          type: 'KILL',
          message: `${player.name} engages ${enemyName} on Floor ${floor}`,
          emoji: '⚔️',
          playerId,
        });
        // Broadcast on same floor only
        io.to(`floor-${floor}`).emit('COMBAT_STARTED', { playerId, enemyName });
      }
    });

    socket.on('COMBAT_WIN', ({ playerId, enemyName, xp, gold }) => {
      PlayerRegistry.updateStatus(playerId, { status: 'EXPLORING' });
      const player = PlayerRegistry.get(playerId);
      if (player) {
        WorldEventBus.push({
          type: 'KILL',
          message: `${player.name} defeated ${enemyName}! (+${xp} XP)`,
          emoji: '💀',
          playerId,
        });
        io.emit('WORLD_EVENT', WorldEventBus.latest());
      }
    });

    // ── Room Building (MMO mechanic) ────────────────────────────────────────

    socket.on('BUILD_ROOM', (room) => {
      // Persist to GameRoomManager and broadcast to all players on that floor
      GameRoomManager.addRoom(room);
      io.to(`floor-${room.floor}`).emit('ROOM_BUILT', room);

      const player = PlayerRegistry.get(currentPlayerId);
      if (player) {
        WorldEventBus.push({
          type: 'BUILD',
          message: `${player.name} built a new room: ${room.name}`,
          emoji: '🏗️',
          playerId: currentPlayerId,
        });
        io.emit('WORLD_EVENT', WorldEventBus.latest());
      }
    });

    // ── Co-op ───────────────────────────────────────────────────────────────

    socket.on('CO_OP_REQUEST', ({ targetPlayerId }) => {
      const targetSocket = PlayerRegistry.getSocketId(targetPlayerId);
      if (targetSocket) {
        io.to(targetSocket).emit('CO_OP_INVITE', {
          fromPlayerId: currentPlayerId,
          fromName: PlayerRegistry.get(currentPlayerId)?.name,
        });
      }
    });

    socket.on('CO_OP_ACCEPT', ({ hostPlayerId }) => {
      // Join the same floor room as the host
      const host = PlayerRegistry.get(hostPlayerId);
      if (host) {
        socket.join(`coop-${hostPlayerId}`);
        io.to(`coop-${hostPlayerId}`).emit('CO_OP_READY', {
          players: [hostPlayerId, currentPlayerId],
        });
      }
    });

    // ── Loot / Discovery Broadcasts ─────────────────────────────────────────

    socket.on('FOUND_TREASURE', ({ playerId, itemName, floor }) => {
      const player = PlayerRegistry.get(playerId);
      if (player) {
        WorldEventBus.push({
          type: 'LOOT',
          message: `${player.name} found ${itemName} on Floor ${floor}!`,
          emoji: '💎',
          playerId,
        });
        io.emit('WORLD_EVENT', WorldEventBus.latest());
      }
    });

    // ── Disconnect ──────────────────────────────────────────────────────────

    socket.on('disconnect', () => {
      console.log(`[Socket] Disconnected: ${socket.id}`);
      if (currentPlayerId) {
        const player = PlayerRegistry.get(currentPlayerId);
        PlayerRegistry.remove(currentPlayerId);

        if (player && currentFloor !== null) {
          io.to(`floor-${currentFloor}`).emit('PLAYER_LEFT', { playerId: currentPlayerId });
        }

        io.emit('PLAYERS_UPDATE', PlayerRegistry.getOnlineSummary());
      }
    });
  });
}

module.exports = { socketHandler };
