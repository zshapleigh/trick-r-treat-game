import { createReducer, on } from '@ngrx/store';
import { Player, HauntedHouse, Room, OnlinePlayer, WorldEvent, UIState } from '../../../shared/models/game.models';
import {
  SessionActions, MovementActions, PlayerActions,
  HouseActions, MultiplayerActions, UIActions, CardActions
} from './game.actions';

// ─────────────────────────────────────────────────────────────────────────────
// State Shape
// ─────────────────────────────────────────────────────────────────────────────

export interface GameState {
  player:         Player | null;
  house:          HauntedHouse | null;
  currentRoom:    Room | null;
  revealedRooms:  Set<string>;
  onlinePlayers:  OnlinePlayer[];
  worldEvents:    WorldEvent[];
  ui:             UIState;
  turn:           number;
  sessionSeed:    number;
  isLoading:      boolean;
  error:          string | null;
}

const initialUIState: UIState = {
  currentView:    'DUNGEON',
  selectedCardId: null,
  isMenuOpen:     false,
  isLoading:      false,
  notification:   null,
  layoutSeed:     Math.floor(Math.random() * 999999),
};

export const initialGameState: GameState = {
  player:        null,
  house:         null,
  currentRoom:   null,
  revealedRooms: new Set(),
  onlinePlayers: [],
  worldEvents:   [],
  ui:            initialUIState,
  turn:          0,
  sessionSeed:   Math.floor(Math.random() * 999999),
  isLoading:     false,
  error:         null,
};

// ─────────────────────────────────────────────────────────────────────────────
// Reducer
// ─────────────────────────────────────────────────────────────────────────────

export const gameReducer = createReducer(
  initialGameState,

  // Session
  on(SessionActions.startNewSession, state => ({
    ...state,
    isLoading: true,
    sessionSeed: Math.floor(Math.random() * 999999),
    ui: { ...state.ui, layoutSeed: Math.floor(Math.random() * 999999) },
  })),

  on(SessionActions.sessionLoaded, (state, { house, player, seed }) => ({
    ...state,
    house,
    player,
    sessionSeed: seed,
    isLoading: false,
    turn: house.currentTurn,
    currentRoom: house.floors[0]?.rooms[0]?.[0] ?? null,
  })),

  on(SessionActions.sessionError, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Movement
  on(MovementActions.moveSuccess, (state, { room, revealedCoords }) => {
    const revealed = new Set(state.revealedRooms);
    revealedCoords.forEach(c => revealed.add(c));
    return {
      ...state,
      currentRoom: room,
      revealedRooms: revealed,
      turn: state.turn + 1,
    };
  }),

  on(MovementActions.moveBlocked, (state, { reason }) => ({
    ...state,
    ui: { ...state.ui, notification: reason },
  })),

  // Player
  on(PlayerActions.takeDamage, (state, { amount }) => {
    if (!state.player) return state;
    const newHp = Math.max(0, state.player.stats.hp - amount);
    return {
      ...state,
      player: {
        ...state.player,
        stats: { ...state.player.stats, hp: newHp },
      },
    };
  }),

  on(PlayerActions.healHp, (state, { amount }) => {
    if (!state.player) return state;
    const newHp = Math.min(state.player.stats.maxHp, state.player.stats.hp + amount);
    return {
      ...state,
      player: { ...state.player, stats: { ...state.player.stats, hp: newHp } },
    };
  }),

  on(PlayerActions.gainXp, (state, { amount }) => {
    if (!state.player) return state;
    return {
      ...state,
      player: { ...state.player, xp: state.player.xp + amount },
    };
  }),

  on(PlayerActions.levelUp, state => {
    if (!state.player) return state;
    return {
      ...state,
      player: {
        ...state.player,
        level: state.player.level + 1,
        stats: {
          ...state.player.stats,
          maxHp: state.player.stats.maxHp + 10,
          maxMp: state.player.stats.maxMp + 5,
          hp: state.player.stats.maxHp + 10,
        },
      },
    };
  }),

  on(PlayerActions.gainGold, (state, { amount }) => {
    if (!state.player) return state;
    return { ...state, player: { ...state.player, gold: state.player.gold + amount } };
  }),

  on(PlayerActions.pickUpLoot, (state, { items }) => {
    // Items added to inventory (simplified — extend as needed)
    return state;
  }),

  // Cards
  on(CardActions.cardsDrawn, (state, { cards }) => {
    if (!state.player) return state;
    return {
      ...state,
      player: { ...state.player, hand: [...state.player.hand, ...cards].slice(0, 6) },
    };
  }),

  on(CardActions.discardCard, (state, { cardId }) => {
    if (!state.player) return state;
    return {
      ...state,
      player: { ...state.player, hand: state.player.hand.filter(c => c.id !== cardId) },
    };
  }),

  // House building
  on(HouseActions.roomBuilt, (state, { room }) => {
    if (!state.house) return state;
    const floors = state.house.floors.map(f => {
      if (f.floorNumber !== room.floor) return f;
      const rooms = f.rooms.map(row => [...row]);
      rooms[room.coord.y][room.coord.x] = room;
      return { ...f, rooms };
    });
    return { ...state, house: { ...state.house, floors } };
  }),

  // Multiplayer
  on(MultiplayerActions.playersUpdated, (state, { players }) => ({
    ...state,
    onlinePlayers: players,
  })),

  on(MultiplayerActions.worldEvent, (state, { event }) => ({
    ...state,
    worldEvents: [event, ...state.worldEvents].slice(0, 50),
  })),

  // UI
  on(UIActions.changeView, (state, { view }) => ({
    ...state,
    ui: { ...state.ui, currentView: view },
  })),

  on(UIActions.openMenu,  state => ({ ...state, ui: { ...state.ui, isMenuOpen: true } })),
  on(UIActions.closeMenu, state => ({ ...state, ui: { ...state.ui, isMenuOpen: false } })),

  on(UIActions.selectCard, (state, { cardId }) => ({
    ...state,
    ui: { ...state.ui, selectedCardId: cardId },
  })),

  on(UIActions.showNotification, (state, { message }) => ({
    ...state,
    ui: { ...state.ui, notification: message },
  })),

  on(UIActions.clearNotification, state => ({
    ...state,
    ui: { ...state.ui, notification: null },
  })),

  on(UIActions.randomiseLayout, (state, { seed }) => ({
    ...state,
    ui: { ...state.ui, layoutSeed: seed },
  })),
);
