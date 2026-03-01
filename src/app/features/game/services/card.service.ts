import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Card, CardElement, CardType } from '../../../shared/models/game.models';

// ─────────────────────────────────────────────────────────────────────────────
// Master Card Library
// ─────────────────────────────────────────────────────────────────────────────

export const CARD_LIBRARY: Card[] = [
  // ── Attack ─────────────────────────────────────────────────────────────────
  { id: 'c001', name: 'Hellfire Blast',   type: 'ATTACK', element: 'FIRE',      power: 28, mpCost: 10, emoji: '🔥', rarity: 'COMMON',   description: 'A blast of hellfire scorches the target.', unlockFloor: 1 },
  { id: 'c002', name: 'Frost Tomb',       type: 'ATTACK', element: 'ICE',       power: 22, mpCost: 8,  emoji: '❄️', rarity: 'COMMON',   description: 'Encases the target in a prison of ice.',   unlockFloor: 1 },
  { id: 'c003', name: 'Shadow Bind',      type: 'ATTACK', element: 'SHADOW',    power: 18, mpCost: 6,  emoji: '💜', rarity: 'COMMON',   description: 'Dark tendrils wrap and bind the foe.',     unlockFloor: 1 },
  { id: 'c004', name: 'Stone Curse',      type: 'CURSE',  element: 'EARTH',     power: 35, mpCost: 14, emoji: '💀', rarity: 'UNCOMMON', description: 'Petrifies the target for 2 turns.',         unlockFloor: 2 },
  { id: 'c005', name: 'Thunder Strike',   type: 'ATTACK', element: 'LIGHTNING', power: 30, mpCost: 12, emoji: '⚡', rarity: 'UNCOMMON', description: 'A bolt of lightning crashes down.',         unlockFloor: 2 },
  { id: 'c006', name: 'Void Rend',        type: 'MAGIC',  element: 'VOID',      power: 45, mpCost: 20, emoji: '🌑', rarity: 'RARE',     description: 'Tears a hole in reality. Ignores defense.', unlockFloor: 3 },
  { id: 'c007', name: 'Solar Smite',      type: 'ATTACK', element: 'HOLY',      power: 50, mpCost: 25, emoji: '✨', rarity: 'RARE',     description: 'Holy light devastates undead foes.',        unlockFloor: 3 },
  { id: 'c008', name: 'Soul Reap',        type: 'MAGIC',  element: 'SHADOW',    power: 80, mpCost: 35, emoji: '💎', rarity: 'LEGENDARY',description: 'Reaps the very soul. Massive damage.',       unlockFloor: 5, combosWith: ['c003'] },

  // ── Defense ───────────────────────────────────────────────────────────────
  { id: 'd001', name: 'Bone Shield',      type: 'DEFENSE', element: 'NONE',     power: 0, mpCost: 8,  emoji: '🛡️', rarity: 'COMMON',   description: 'Raises a shield of bone. +30 DEF for 1 turn.', unlockFloor: 1 },
  { id: 'd002', name: 'Shadow Veil',      type: 'DEFENSE', element: 'SHADOW',   power: 0, mpCost: 10, emoji: '🌒', rarity: 'UNCOMMON', description: 'Cloaks in shadow. Dodge next hit.',             unlockFloor: 2 },

  // ── Heal ──────────────────────────────────────────────────────────────────
  { id: 'h001', name: 'Ghost Elixir',     type: 'HEAL', element: 'NONE',        power: 30, mpCost: 12, emoji: '⚗️', rarity: 'COMMON',   description: 'Restores 30 HP.',                 unlockFloor: 1 },
  { id: 'h002', name: 'Blood Moon Heal',  type: 'HEAL', element: 'SHADOW',      power: 50, mpCost: 20, emoji: '🌕', rarity: 'UNCOMMON', description: 'Drains life from the enemy to heal.', unlockFloor: 2 },

  // ── Room Cards (MMO building mechanic) ────────────────────────────────────
  { id: 'r001', name: 'Build Crypt',      type: 'ROOM_CARD', element: 'SHADOW',  power: 0, mpCost: 0, emoji: '⚰️', rarity: 'UNCOMMON', description: 'Places a Crypt room on the current floor.', unlockFloor: 2 },
  { id: 'r002', name: 'Build Trap Room',  type: 'ROOM_CARD', element: 'NONE',    power: 0, mpCost: 0, emoji: '⚙️', rarity: 'RARE',     description: 'Places a Trap Room to ambush other players.', unlockFloor: 3 },

  // ── Summon ────────────────────────────────────────────────────────────────
  { id: 's001', name: 'Summon Skeleton',  type: 'SUMMON', element: 'NONE',      power: 20, mpCost: 18, emoji: '💀', rarity: 'UNCOMMON', description: 'Calls a skeleton ally to fight alongside you.', unlockFloor: 2 },
];

@Injectable({ providedIn: 'root' })
export class CardService {

  private deckCache = new Map<string, Card[]>();

  // Build a starter deck from the library filtered to unlocked cards
  buildStarterDeck(floor: number = 1): Card[] {
    const pool = CARD_LIBRARY.filter(c => c.unlockFloor <= floor && c.rarity !== 'LEGENDARY');
    const deck: Card[] = [];
    while (deck.length < 15) {
      const card = pool[Math.floor(Math.random() * pool.length)];
      deck.push({ ...card, id: `${card.id}-${Math.random().toString(36).slice(2)}` });
    }
    return deck;
  }

  // Draw `count` cards from a deck (or build starter deck)
  draw(count: number, deckId: string): Observable<Card[]> {
    if (!this.deckCache.has(deckId)) {
      this.deckCache.set(deckId, this.buildStarterDeck());
    }
    const deck = this.deckCache.get(deckId)!;
    const drawn: Card[] = [];
    for (let i = 0; i < count && deck.length > 0; i++) {
      const idx = Math.floor(Math.random() * deck.length);
      drawn.push(deck.splice(idx, 1)[0]);
    }
    // Reshuffle if deck runs out
    if (deck.length < 5) {
      this.deckCache.set(deckId, this.buildStarterDeck());
    }
    return of(drawn);
  }

  // Add a card from loot / shrine
  addCard(deckId: string, card: Card): void {
    const deck = this.deckCache.get(deckId) ?? [];
    deck.push(card);
    this.deckCache.set(deckId, deck);
  }

  // Get full card details by ID
  getById(id: string): Card | undefined {
    return CARD_LIBRARY.find(c => c.id === id || id.startsWith(c.id));
  }
}
