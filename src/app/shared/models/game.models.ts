// ─────────────────────────────────────────────────────────────────────────────
// TRICK R TREAT — Core Game Models
// ─────────────────────────────────────────────────────────────────────────────

// ── Player ───────────────────────────────────────────────────────────────────

export type PlayerClass =
  | 'WITCH'
  | 'NECROMANCER'
  | 'WARRIOR'
  | 'ROGUE'
  | 'PALADIN'
  | 'BARD';

export interface PlayerStats {
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  str: number;
  int: number;
  def: number;
  agi: number;
  luck: number;
}

export interface Player {
  id: string;
  name: string;
  class: PlayerClass;
  level: number;
  xp: number;
  xpToNext: number;
  stats: PlayerStats;
  gold: number;
  position: RoomCoord;
  floor: number;
  hand: Card[];
  deckId: string;
  statusEffects: StatusEffect[];
  isOnline: boolean;
  lastSeen: Date;
  emoji: string;
  sessionSeed: number;        // randomises house layout each login
}

// ── House / Room ──────────────────────────────────────────────────────────────

export type RoomType =
  | 'CORRIDOR'
  | 'CHAMBER'
  | 'CRYPT'
  | 'BALLROOM'
  | 'KITCHEN'
  | 'STUDY'
  | 'DUNGEON'
  | 'BELFRY'
  | 'SEANCE'
  | 'THRONE'
  | 'TREASURY'
  | 'VOID';

export type RoomEvent =
  | 'COMBAT'
  | 'TREASURE'
  | 'TRAP'
  | 'SAFE'
  | 'BOSS'
  | 'HIDDEN_PASSAGE'
  | 'NPC'
  | 'CARD_SHRINE';

export interface RoomCoord {
  x: number;
  y: number;
}

export interface RoomExit {
  direction: 'NORTH' | 'SOUTH' | 'EAST' | 'WEST';
  toRoom: RoomCoord;
  locked: boolean;
  keyId?: string;
}

export interface Room {
  id: string;
  coord: RoomCoord;
  floor: number;
  type: RoomType;
  name: string;
  description: string;
  exits: RoomExit[];
  event: RoomEvent;
  isRevealed: boolean;
  isVisited: boolean;
  builtByPlayerId?: string;       // MMO room-building mechanic
  builtOnTurn?: number;
  enemies: Enemy[];
  loot: LootItem[];
  trap?: Trap;
  ambientEmoji: string;
}

export interface HouseFloor {
  floorNumber: number;
  rooms: Room[][];               // 2D grid [y][x]
  width: number;
  height: number;
  seed: number;
  bossRoomCoord?: RoomCoord;
}

export interface HauntedHouse {
  id: string;
  sessionId: string;
  floors: HouseFloor[];
  currentTurn: number;
  totalPlayers: number;
  seed: number;                  // changes every login
  createdAt: Date;
}

// ── Enemy ─────────────────────────────────────────────────────────────────────

export type EnemyTier = 'MINION' | 'ELITE' | 'MINI_BOSS' | 'BOSS';

export interface Enemy {
  id: string;
  name: string;
  emoji: string;
  tier: EnemyTier;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  speed: number;
  xpReward: number;
  goldReward: number;
  lootTable: LootItem[];
  statusEffects: StatusEffect[];
  abilities: EnemyAbility[];
  floorMin: number;
}

export interface EnemyAbility {
  name: string;
  description: string;
  damage?: number;
  effect?: StatusEffect;
  cooldownTurns: number;
}

// ── Cards ─────────────────────────────────────────────────────────────────────

export type CardType =
  | 'ATTACK'
  | 'MAGIC'
  | 'DEFENSE'
  | 'CURSE'
  | 'HEAL'
  | 'SUMMON'
  | 'TRAP_CARD'
  | 'ROOM_CARD';      // special: builds a new room

export type CardElement =
  | 'FIRE'
  | 'ICE'
  | 'SHADOW'
  | 'EARTH'
  | 'LIGHTNING'
  | 'VOID'
  | 'HOLY'
  | 'NONE';

export interface Card {
  id: string;
  name: string;
  type: CardType;
  element: CardElement;
  power: number;
  mpCost: number;
  description: string;
  emoji: string;
  rarity: 'COMMON' | 'UNCOMMON' | 'RARE' | 'LEGENDARY';
  unlockFloor: number;
  effect?: StatusEffect;
  combosWith?: string[];         // card IDs that trigger combos
}

export interface Deck {
  id: string;
  playerId: string;
  name: string;
  cards: Card[];                 // max 20 cards
  maxSize: number;
}

// ── Combat ────────────────────────────────────────────────────────────────────

export type ActionType =
  | 'ATTACK'
  | 'MAGIC'
  | 'PLAY_CARD'
  | 'DEFEND'
  | 'USE_ITEM'
  | 'FLEE';

export interface CombatAction {
  playerId: string;
  type: ActionType;
  cardId?: string;
  targetId?: string;
  timestamp: number;
}

export interface CombatResult {
  actionType: ActionType;
  actorName: string;
  targetName: string;
  damage?: number;
  healing?: number;
  statusApplied?: StatusEffect;
  isCrit: boolean;
  isMiss: boolean;
  message: string;
  comboTriggered?: string;
}

export interface CombatState {
  isActive: boolean;
  turnOrder: string[];           // player/enemy IDs
  currentActorId: string;
  atbProgress: number;           // 0-100
  round: number;
  log: CombatResult[];
}

// ── Status Effects ────────────────────────────────────────────────────────────

export type StatusEffectType =
  | 'POISONED'
  | 'CURSED'
  | 'BLESSED'
  | 'STUNNED'
  | 'BURNING'
  | 'FROZEN'
  | 'SHADOWED'
  | 'HASTED'
  | 'SHIELDED';

export interface StatusEffect {
  type: StatusEffectType;
  emoji: string;
  turnsRemaining: number;
  magnitude: number;
  sourceId?: string;
}

// ── Items / Loot ──────────────────────────────────────────────────────────────

export type ItemType = 'CONSUMABLE' | 'EQUIPMENT' | 'KEY' | 'QUEST' | 'MATERIAL';

export interface LootItem {
  id: string;
  name: string;
  type: ItemType;
  emoji: string;
  description: string;
  value: number;
  effect?: Partial<PlayerStats>;
  quantity: number;
}

export interface Trap {
  name: string;
  emoji: string;
  damage: number;
  effect?: StatusEffect;
  isTriggered: boolean;
}

// ── MMO / Multiplayer ─────────────────────────────────────────────────────────

export interface OnlinePlayer {
  id: string;
  name: string;
  class: PlayerClass;
  emoji: string;
  level: number;
  floor: number;
  status: 'IN_COMBAT' | 'EXPLORING' | 'IDLE' | 'DEAD' | 'BUILDING';
  isOnSameFloor: boolean;
}

export interface WorldEvent {
  id: string;
  message: string;
  emoji: string;
  type: 'KILL' | 'DISCOVER' | 'BUILD' | 'LOOT' | 'BOSS' | 'SYSTEM';
  playerId?: string;
  timestamp: Date;
}

export interface GameSession {
  id: string;
  seed: number;
  turn: number;
  onlinePlayers: OnlinePlayer[];
  worldEvents: WorldEvent[];
  house: HauntedHouse;
}

// ── UI State ──────────────────────────────────────────────────────────────────

export type GameView =
  | 'DUNGEON'       // first-person corridor (Shining style)
  | 'COMBAT'        // FFVII ATB battle
  | 'MAP'           // Zelda-style overhead map
  | 'INVENTORY'
  | 'DECK_BUILDER'
  | 'SHOP'
  | 'EVENT';        // room event / dialogue

export interface UIState {
  currentView: GameView;
  selectedCardId: string | null;
  isMenuOpen: boolean;
  isLoading: boolean;
  notification: string | null;
  layoutSeed: number;             // randomises panel layout each login
}
