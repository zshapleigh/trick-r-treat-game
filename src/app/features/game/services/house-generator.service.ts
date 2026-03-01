import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import {
  HauntedHouse, HouseFloor, Room, RoomType, RoomEvent,
  RoomCoord, RoomExit, Enemy, Player, PlayerClass
} from '../../../shared/models/game.models';

// ─────────────────────────────────────────────────────────────────────────────
// Seeded RNG — gives reproducible layouts per session seed
// ─────────────────────────────────────────────────────────────────────────────

class SeededRng {
  private s: number;
  constructor(seed: number) { this.s = seed; }
  next(): number {
    this.s = (this.s * 1664525 + 1013904223) & 0xffffffff;
    return (this.s >>> 0) / 0xffffffff;
  }
  int(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }
  pick<T>(arr: T[]): T { return arr[this.int(0, arr.length - 1)]; }
  chance(p: number): boolean { return this.next() < p; }
}

// ─────────────────────────────────────────────────────────────────────────────
// Data Tables
// ─────────────────────────────────────────────────────────────────────────────

const ROOM_NAMES: Record<RoomType, string[]> = {
  CORRIDOR:  ['Wailing Corridor', 'Shadowed Passage', 'Bone-Lined Hall', 'The Whispering Walk'],
  CHAMBER:   ['Dark Chamber', 'Forgotten Chamber', 'Cursed Alcove', 'Echo Chamber'],
  CRYPT:     ['Ancient Crypt', 'Crypt of Echoes', 'Sealed Tomb', 'Ancestor\'s Rest'],
  BALLROOM:  ['Ballroom of Bones', 'Grand Ballroom', 'The Dancing Dead'],
  KITCHEN:   ['Witch\'s Kitchen', 'The Cauldron Room', 'Poison Pantry'],
  STUDY:     ['Master\'s Study', 'Forbidden Library', 'Arcane Study', 'Scroll Chamber'],
  DUNGEON:   ['Dungeon Cell', 'The Iron Keep', 'Prisoner\'s Hold'],
  BELFRY:    ['Belfry Passage', 'Bell Tower', 'Bat Roost'],
  SEANCE:    ['Séance Chamber', 'Spirit Room', 'Mirror of Souls'],
  THRONE:    ['Vampire\'s Throne Room', 'Dark Throne', 'The Blood Court'],
  TREASURY:  ['Hidden Treasury', 'Cursed Vault', 'Gold-Bone Chamber'],
  VOID:      ['The Void', 'Null Space', 'The Between'],
};

const ROOM_TYPES: RoomType[] = [
  'CORRIDOR','CORRIDOR','CORRIDOR',
  'CHAMBER','CHAMBER',
  'CRYPT','CRYPT',
  'KITCHEN','STUDY','DUNGEON',
  'BELFRY','SEANCE',
];

const ENEMY_POOL: Partial<Enemy>[] = [
  { name: 'Shadow Wraith',   emoji: '👻', tier: 'MINION',    hp: 40,  atk: 8,  def: 2,  xpReward: 30,  goldReward: 5,  floorMin: 1 },
  { name: 'Rotting Zombie',  emoji: '🧟', tier: 'MINION',    hp: 55,  atk: 12, def: 5,  xpReward: 45,  goldReward: 8,  floorMin: 1 },
  { name: 'Giant Dreadspider',emoji: '🕷',tier: 'MINION',    hp: 35,  atk: 15, def: 1,  xpReward: 40,  goldReward: 6,  floorMin: 1 },
  { name: 'Bone Sentinel',   emoji: '💀', tier: 'ELITE',     hp: 80,  atk: 18, def: 10, xpReward: 90,  goldReward: 20, floorMin: 2 },
  { name: 'Vampire Bat Swarm',emoji: '🦇',tier: 'ELITE',     hp: 60,  atk: 14, def: 6,  xpReward: 70,  goldReward: 15, floorMin: 2 },
  { name: 'The Watching Eye', emoji: '👁', tier: 'ELITE',    hp: 90,  atk: 22, def: 8,  xpReward: 100, goldReward: 25, floorMin: 3 },
  { name: 'Lich Apostle',    emoji: '⚗️', tier: 'MINI_BOSS', hp: 150, atk: 30, def: 15, xpReward: 200, goldReward: 50, floorMin: 3 },
  { name: 'The Lich King',   emoji: '💎', tier: 'BOSS',      hp: 500, atk: 50, def: 25, xpReward: 1000,goldReward: 200,floorMin: 5 },
];

const AMBIENT_EMOJIS = ['🕯️','🩸','💀','🕸️','🔮','⚰️','🗝️','🦇','🌙','🌑'];

@Injectable({ providedIn: 'root' })
export class HouseGeneratorService {

  private cachedHouse: HauntedHouse | null = null;
  private rng!: SeededRng;

  // ── Public API ─────────────────────────────────────────────────────────────

  /** Generate a full house + starter player from a seed */
  generate(seed: number): Observable<{ house: HauntedHouse; player: Player }> {
    this.rng = new SeededRng(seed);
    const house = this.buildHouse(seed);
    this.cachedHouse = house;
    const player = this.buildStarterPlayer(seed);
    return of({ house, player });
  }

  /** Fetch a specific room (from cache) */
  getRoom(coord: RoomCoord, floor: number): Observable<Room> {
    const room = this.cachedHouse?.floors
      .find(f => f.floorNumber === floor)
      ?.rooms[coord.y]?.[coord.x];
    return room ? of(room) : of(this.buildRoom(coord, floor, this.rng));
  }

  /** Get coord keys for adjacent cells */
  getAdjacentCoords(coord: RoomCoord): string[] {
    const { x, y } = coord;
    return [
      `${x},${y}`,
      `${x-1},${y}`, `${x+1},${y}`,
      `${x},${y-1}`, `${x},${y+1}`,
    ];
  }

  // ── House Building ─────────────────────────────────────────────────────────

  private buildHouse(seed: number): HauntedHouse {
    const floors: HouseFloor[] = [];
    for (let f = 1; f <= 5; f++) {
      floors.push(this.buildFloor(f, seed + f));
    }
    return {
      id:           `house-${seed}`,
      sessionId:    `sess-${seed}`,
      floors,
      currentTurn:  1,
      totalPlayers: 0,
      seed,
      createdAt:    new Date(),
    };
  }

  private buildFloor(floorNumber: number, seed: number): HouseFloor {
    const rng = new SeededRng(seed);
    const W = 8, H = 6;
    const rooms: Room[][] = [];

    for (let y = 0; y < H; y++) {
      const row: Room[] = [];
      for (let x = 0; x < W; x++) {
        row.push(this.buildRoom({ x, y }, floorNumber, rng));
      }
      rooms.push(row);
    }

    // Connect rooms with exits
    this.connectRooms(rooms, W, H, rng);

    return {
      floorNumber,
      rooms,
      width: W,
      height: H,
      seed,
      bossRoomCoord: floorNumber % 2 === 0 ? { x: W - 1, y: H - 1 } : undefined,
    };
  }

  private buildRoom(coord: RoomCoord, floor: number, rng: SeededRng): Room {
    const type: RoomType = rng.pick(ROOM_TYPES);
    const name  = rng.pick(ROOM_NAMES[type]);
    const event = this.rollEvent(floor, rng);
    const enemies = event === 'COMBAT' ? [this.spawnEnemy(floor, rng)] : [];

    return {
      id:          `room-${coord.x}-${coord.y}-f${floor}`,
      coord,
      floor,
      type,
      name,
      description: this.describeRoom(type, rng),
      exits:       [],              // filled in by connectRooms
      event,
      isRevealed:  coord.x === 0 && coord.y === 0,
      isVisited:   coord.x === 0 && coord.y === 0,
      enemies,
      loot:        event === 'TREASURE' ? [this.genLoot(floor, rng)] : [],
      trap:        event === 'TRAP' ? this.genTrap(floor, rng) : undefined,
      ambientEmoji: rng.pick(AMBIENT_EMOJIS),
    };
  }

  private connectRooms(rooms: Room[][], W: number, H: number, rng: SeededRng): void {
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const room = rooms[y][x];
        const exits: RoomExit[] = [];

        if (y > 0   && rng.chance(0.75)) exits.push({ direction: 'NORTH', toRoom: { x, y: y - 1 }, locked: rng.chance(0.1) });
        if (y < H-1 && rng.chance(0.75)) exits.push({ direction: 'SOUTH', toRoom: { x, y: y + 1 }, locked: rng.chance(0.1) });
        if (x < W-1 && rng.chance(0.75)) exits.push({ direction: 'EAST',  toRoom: { x: x + 1, y }, locked: rng.chance(0.1) });
        if (x > 0   && rng.chance(0.75)) exits.push({ direction: 'WEST',  toRoom: { x: x - 1, y }, locked: rng.chance(0.1) });

        // Guarantee at least one exit
        if (exits.length === 0) {
          exits.push({ direction: 'EAST', toRoom: { x: Math.min(W - 1, x + 1), y }, locked: false });
        }

        room.exits = exits;
      }
    }
  }

  // ── Events & Enemies ──────────────────────────────────────────────────────

  private rollEvent(floor: number, rng: SeededRng): RoomEvent {
    const roll = rng.next();
    if (roll < 0.40) return 'COMBAT';
    if (roll < 0.55) return 'SAFE';
    if (roll < 0.65) return 'TREASURE';
    if (roll < 0.72) return 'TRAP';
    if (roll < 0.77) return 'HIDDEN_PASSAGE';
    if (roll < 0.82) return 'CARD_SHRINE';
    if (roll < 0.87) return 'NPC';
    if (floor >= 3 && roll < 0.90) return 'BOSS';
    return 'SAFE';
  }

  private spawnEnemy(floor: number, rng: SeededRng): Enemy {
    const eligible = ENEMY_POOL.filter(e => (e.floorMin ?? 1) <= floor);
    const template = rng.pick(eligible);
    const scale = 1 + (floor - 1) * 0.2;
    return {
      id:           `enemy-${Math.random().toString(36).slice(2)}`,
      name:         template.name!,
      emoji:        template.emoji!,
      tier:         template.tier!,
      hp:           Math.floor(template.hp! * scale),
      maxHp:        Math.floor(template.hp! * scale),
      atk:          Math.floor(template.atk! * scale),
      def:          Math.floor(template.def! * scale),
      speed:        rng.int(5, 15),
      xpReward:     Math.floor(template.xpReward! * scale),
      goldReward:   Math.floor(template.goldReward! * scale),
      lootTable:    [],
      statusEffects:[],
      abilities:    [],
      floorMin:     template.floorMin!,
    };
  }

  private genLoot(floor: number, rng: SeededRng) {
    const items = ['Ghost Elixir','Mana Crystal','Cursed Ring','Shadow Tome','Bone Key'];
    const emojis = ['⚗️','💎','💍','📖','🗝️'];
    const i = rng.int(0, items.length - 1);
    return {
      id: `loot-${Math.random().toString(36).slice(2)}`,
      name: items[i], type: 'CONSUMABLE' as any,
      emoji: emojis[i], description: '',
      value: rng.int(10, 100) * floor, quantity: 1,
    };
  }

  private genTrap(floor: number, rng: SeededRng) {
    const traps = [
      { name: 'Spike Pit', emoji: '🩸', damage: 15 },
      { name: 'Poison Gas', emoji: '☠️', damage: 10 },
      { name: 'Cursed Rune', emoji: '🔮', damage: 8 },
    ];
    const t = rng.pick(traps);
    return { ...t, isTriggered: false };
  }

  private describeRoom(type: RoomType, rng: SeededRng): string {
    const descs: Record<string, string[]> = {
      CORRIDOR:  ['A cold wind howls through the passage.', 'Shadows cling to the damp stone walls.'],
      CRYPT:     ['The air reeks of ancient rot.', 'Bones are stacked neatly in alcoves.'],
      BALLROOM:  ['Skeletal dancers frozen mid-waltz litter the floor.', 'A chandelier of femurs hangs above.'],
      KITCHEN:   ['A cauldron bubbles with something unspeakable.', 'Herbs and hexes line the shelves.'],
      STUDY:     ['Forbidden tomes crowd every shelf.', 'A candle burns, but no one is here.'],
    };
    const pool = descs[type] ?? ['The room is shrouded in darkness.'];
    return rng.pick(pool);
  }

  // ── Starter Player ────────────────────────────────────────────────────────

  private buildStarterPlayer(seed: number): Player {
    const classes: PlayerClass[] = ['WITCH','NECROMANCER','WARRIOR','ROGUE','PALADIN','BARD'];
    const rng = new SeededRng(seed);
    const cls = rng.pick(classes);
    const emojis: Record<PlayerClass, string> = {
      WITCH: '🧙', NECROMANCER: '💀', WARRIOR: '⚔️', ROGUE: '🗡️', PALADIN: '🛡️', BARD: '🎵'
    };

    return {
      id:       `player-${seed}`,
      name:     'DARKWITCH',
      class:    cls,
      level:    1,
      xp:       0,
      xpToNext: 100,
      stats: { hp: 100, maxHp: 100, mp: 60, maxMp: 60, str: 12, int: 20, def: 8, agi: 14, luck: 7 },
      gold:     0,
      position: { x: 0, y: 0 },
      floor:    1,
      hand:     [],
      deckId:   `deck-${seed}`,
      statusEffects: [],
      isOnline: true,
      lastSeen: new Date(),
      emoji:    emojis[cls],
      sessionSeed: seed,
    };
  }
}
