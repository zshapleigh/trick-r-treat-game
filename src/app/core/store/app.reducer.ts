import { ActionReducerMap, MetaReducer } from '@ngrx/store';
import { environment } from '../../../environments/environment';

// Feature reducers
import { gameReducer, GameState } from '../../features/game/store/game.reducer';
import { authReducer, AuthState } from '../../features/auth/store/auth.reducer';
import { combatReducer, CombatState } from '../../features/game/store/combat.reducer';

// ─────────────────────────────────────────────────────────────────────────────
// Root App State
// ─────────────────────────────────────────────────────────────────────────────

export interface AppState {
  auth:   AuthState;
  game:   GameState;
  combat: CombatState;
}

export const reducers: ActionReducerMap<AppState> = {
  auth:   authReducer,
  game:   gameReducer,
  combat: combatReducer,
};

export const metaReducers: MetaReducer<AppState>[] = !environment.production
  ? []
  : [];
