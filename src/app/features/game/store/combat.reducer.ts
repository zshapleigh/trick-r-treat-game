import { createReducer, on } from '@ngrx/store';
import { CombatResult } from '../../../shared/models/game.models';
import { CombatActions } from './game.actions';

export interface CombatState {
  isActive:         boolean;
  enemyIds:         string[];
  currentActorId:   string | null;
  atbProgress:      number;        // 0–100
  atbReady:         boolean;
  round:            number;
  log:              CombatResult[];
  turnOrder:        string[];
  isPlayerTurn:     boolean;
  isProcessing:     boolean;
}

const initialState: CombatState = {
  isActive:       false,
  enemyIds:       [],
  currentActorId: null,
  atbProgress:    0,
  atbReady:       false,
  round:          0,
  log:            [],
  turnOrder:      [],
  isPlayerTurn:   false,
  isProcessing:   false,
};

export const combatReducer = createReducer(
  initialState,

  on(CombatActions.startCombat, (state, { enemyIds }) => ({
    ...initialState,
    isActive:  true,
    enemyIds,
    round:     1,
  })),

  on(CombatActions.atbTick, (state, { delta }) => {
    const next = Math.min(100, state.atbProgress + delta);
    return { ...state, atbProgress: next, atbReady: next >= 100 };
  }),

  on(CombatActions.atbCharged, state => ({
    ...state,
    atbProgress:  100,
    atbReady:     true,
    isPlayerTurn: true,
  })),

  on(CombatActions.actionResolved, (state, { result }) => ({
    ...state,
    isProcessing: false,
    atbProgress:  0,
    atbReady:     false,
    isPlayerTurn: false,
    log: [result, ...state.log].slice(0, 20),
  })),

  on(CombatActions.enemyTurn, (state, { result }) => ({
    ...state,
    log: [result, ...state.log].slice(0, 20),
    round: state.round + 1,
  })),

  on(CombatActions.combatVictory, state => ({
    ...state,
    isActive:    false,
    atbProgress: 0,
    atbReady:    false,
  })),

  on(CombatActions.combatDefeat, state => ({
    ...state,
    isActive: false,
  })),

  on(CombatActions.combatFlee, (state, { success }) =>
    success ? { ...state, isActive: false } : state
  ),
);
