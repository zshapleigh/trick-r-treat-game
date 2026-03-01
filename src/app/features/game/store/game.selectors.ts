import { createFeatureSelector, createSelector } from '@ngrx/store';
import { GameState } from './game.reducer';
import { CombatState } from './combat.reducer';

// ─────────────────────────────────────────────────────────────────────────────
// Feature Selectors
// ─────────────────────────────────────────────────────────────────────────────

export const selectGameState   = createFeatureSelector<GameState>('game');
export const selectCombatState = createFeatureSelector<CombatState>('combat');

// ─────────────────────────────────────────────────────────────────────────────
// Game Selectors
// ─────────────────────────────────────────────────────────────────────────────

export const selectCurrentPlayer   = createSelector(selectGameState, s => s.player);
export const selectCurrentRoom     = createSelector(selectGameState, s => s.currentRoom);
export const selectHouse           = createSelector(selectGameState, s => s.house);
export const selectRevealedRooms   = createSelector(selectGameState, s => s.revealedRooms);
export const selectOnlinePlayers   = createSelector(selectGameState, s => s.onlinePlayers);
export const selectWorldEvents     = createSelector(selectGameState, s => s.worldEvents);
export const selectCurrentTurn     = createSelector(selectGameState, s => s.turn);
export const selectSessionSeed     = createSelector(selectGameState, s => s.sessionSeed);
export const selectIsLoading       = createSelector(selectGameState, s => s.isLoading);
export const selectError           = createSelector(selectGameState, s => s.error);

// ── UI ───────────────────────────────────────────────────────────────────────

export const selectUI              = createSelector(selectGameState, s => s.ui);
export const selectCurrentView     = createSelector(selectUI, ui => ui.currentView);
export const selectSelectedCardId  = createSelector(selectUI, ui => ui.selectedCardId);
export const selectIsMenuOpen      = createSelector(selectUI, ui => ui.isMenuOpen);
export const selectNotification    = createSelector(selectUI, ui => ui.notification);
export const selectLayoutSeed      = createSelector(selectUI, ui => ui.layoutSeed);

// ── Player Derived ────────────────────────────────────────────────────────────

export const selectPlayerHp = createSelector(
  selectCurrentPlayer,
  p => ({ current: p?.stats.hp ?? 0, max: p?.stats.maxHp ?? 100 })
);

export const selectPlayerMp = createSelector(
  selectCurrentPlayer,
  p => ({ current: p?.stats.mp ?? 0, max: p?.stats.maxMp ?? 100 })
);

export const selectPlayerHand = createSelector(
  selectCurrentPlayer,
  p => p?.hand ?? []
);

export const selectPlayerLevel = createSelector(
  selectCurrentPlayer,
  p => p?.level ?? 1
);

export const selectXpProgress = createSelector(
  selectCurrentPlayer,
  p => p ? Math.floor((p.xp / p.xpToNext) * 100) : 0
);

// ── House / Map ───────────────────────────────────────────────────────────────

export const selectCurrentFloor = createSelector(
  selectCurrentPlayer,
  p => p?.floor ?? 1
);

export const selectCurrentFloorRooms = createSelector(
  selectHouse,
  selectCurrentFloor,
  (house, floor) => house?.floors.find(f => f.floorNumber === floor)?.rooms ?? []
);

export const selectMinimapData = createSelector(
  selectCurrentFloorRooms,
  selectRevealedRooms,
  selectCurrentPlayer,
  (rooms, revealed, player) => ({
    rooms,
    revealed,
    playerPos: player?.position,
  })
);

// ── Combat Derived ────────────────────────────────────────────────────────────

export const selectIsInCombat    = createSelector(selectCombatState, c => c.isActive);
export const selectAtbProgress   = createSelector(selectCombatState, c => c.atbProgress);
export const selectAtbReady      = createSelector(selectCombatState, c => c.atbReady);
export const selectCombatLog     = createSelector(selectCombatState, c => c.log);
export const selectIsPlayerTurn  = createSelector(selectCombatState, c => c.isPlayerTurn);
export const selectCombatRound   = createSelector(selectCombatState, c => c.round);
