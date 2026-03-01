import { createActionGroup, createAction, emptyProps, props } from '@ngrx/store';
import {
  Player, Room, HauntedHouse, CombatAction, CombatResult,
  Card, LootItem, WorldEvent, OnlinePlayer, GameView
} from '../../../shared/models/game.models';

// ─────────────────────────────────────────────────────────────────────────────
// Session Actions
// ─────────────────────────────────────────────────────────────────────────────

export const SessionActions = createActionGroup({
  source: 'Session',
  events: {
    'Start New Session':  emptyProps(),
    'Resume Session':     props<{ sessionId: string }>(),
    'Session Loaded':     props<{ house: HauntedHouse; player: Player; seed: number }>(),
    'Session Error':      props<{ error: string }>(),
    'End Session':        emptyProps(),
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// Movement Actions
// ─────────────────────────────────────────────────────────────────────────────

export const MovementActions = createActionGroup({
  source: 'Movement',
  events: {
    'Move North':         emptyProps(),
    'Move South':         emptyProps(),
    'Move East':          emptyProps(),
    'Move West':          emptyProps(),
    'Move Success':       props<{ room: Room; revealedCoords: string[] }>(),
    'Move Blocked':       props<{ reason: string }>(),
    'Enter Room':         props<{ room: Room }>(),
    'Room Event Trigger': props<{ room: Room }>(),
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// Combat Actions
// ─────────────────────────────────────────────────────────────────────────────

export const CombatActions = createActionGroup({
  source: 'Combat',
  events: {
    'Start Combat':       props<{ enemyIds: string[] }>(),
    'Submit Action':      props<{ action: CombatAction }>(),
    'Action Resolved':    props<{ result: CombatResult }>(),
    'ATB Tick':           props<{ delta: number }>(),
    'ATB Charged':        emptyProps(),
    'Enemy Turn':         props<{ result: CombatResult }>(),
    'Combat Victory':     props<{ xp: number; gold: number; loot: LootItem[] }>(),
    'Combat Defeat':      emptyProps(),
    'Combat Flee':        props<{ success: boolean }>(),
    'Apply Status Effect': props<{ targetId: string; effect: any }>(),
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// Card Actions
// ─────────────────────────────────────────────────────────────────────────────

export const CardActions = createActionGroup({
  source: 'Cards',
  events: {
    'Play Card':          props<{ card: Card; targetId?: string }>(),
    'Card Effect Applied': props<{ result: CombatResult }>(),
    'Draw Cards':         props<{ count: number }>(),
    'Cards Drawn':        props<{ cards: Card[] }>(),
    'Discard Card':       props<{ cardId: string }>(),
    'Add Card To Deck':   props<{ card: Card }>(),
    'Remove Card From Deck': props<{ cardId: string }>(),
    'Combo Triggered':    props<{ comboName: string; bonus: number }>(),
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// Player Actions
// ─────────────────────────────────────────────────────────────────────────────

export const PlayerActions = createActionGroup({
  source: 'Player',
  events: {
    'Gain XP':            props<{ amount: number }>(),
    'Level Up':           emptyProps(),
    'Gain Gold':          props<{ amount: number }>(),
    'Take Damage':        props<{ amount: number; source: string }>(),
    'Heal HP':            props<{ amount: number }>(),
    'Use MP':             props<{ amount: number }>(),
    'Restore MP':         props<{ amount: number }>(),
    'Player Died':        emptyProps(),
    'Revive Player':      emptyProps(),
    'Equip Item':         props<{ item: LootItem }>(),
    'Pick Up Loot':       props<{ items: LootItem[] }>(),
    'Use Item':           props<{ itemId: string }>(),
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// House / Room Building Actions (MMO mechanic)
// ─────────────────────────────────────────────────────────────────────────────

export const HouseActions = createActionGroup({
  source: 'House',
  events: {
    'Build Room':         props<{ coord: { x: number; y: number }; roomType: any }>(),
    'Room Built':         props<{ room: Room }>(),
    'Place Trap':         props<{ roomId: string; trap: any }>(),
    'Reveal Room':        props<{ coord: string }>(),
    'Floor Cleared':      props<{ floorNumber: number }>(),
    'Unlock New Floor':   props<{ floorNumber: number }>(),
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// MMO / Multiplayer Actions
// ─────────────────────────────────────────────────────────────────────────────

export const MultiplayerActions = createActionGroup({
  source: 'Multiplayer',
  events: {
    'Players Updated':    props<{ players: OnlinePlayer[] }>(),
    'World Event':        props<{ event: WorldEvent }>(),
    'Player Joined Floor': props<{ player: OnlinePlayer }>(),
    'Player Left Floor':  props<{ playerId: string }>(),
    'Co-op Invite':       props<{ fromPlayerId: string }>(),
    'Trade Request':      props<{ fromPlayerId: string; items: LootItem[] }>(),
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// UI Actions
// ─────────────────────────────────────────────────────────────────────────────

export const UIActions = createActionGroup({
  source: 'UI',
  events: {
    'Change View':        props<{ view: GameView }>(),
    'Open Menu':          emptyProps(),
    'Close Menu':         emptyProps(),
    'Select Card':        props<{ cardId: string | null }>(),
    'Show Notification':  props<{ message: string }>(),
    'Clear Notification': emptyProps(),
    'Randomise Layout':   props<{ seed: number }>(),
  },
});
