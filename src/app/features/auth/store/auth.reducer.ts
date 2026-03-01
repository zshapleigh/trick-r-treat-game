// ── Auth Reducer ──────────────────────────────────────────────────────────────
import { createReducer, on, createActionGroup, props, emptyProps } from '@ngrx/store';

export const AuthActions = createActionGroup({
  source: 'Auth',
  events: {
    'Login':         props<{ name: string; password: string }>(),
    'Login Success': props<{ token: string; playerId: string }>(),
    'Login Failure': props<{ error: string }>(),
    'Logout':        emptyProps(),
    'Guest Login':   props<{ name: string }>(),
  },
});

export interface AuthState {
  isAuthenticated: boolean;
  token:           string | null;
  playerId:        string | null;
  playerName:      string | null;
  error:           string | null;
  isLoading:       boolean;
}

const initialState: AuthState = {
  isAuthenticated: false,
  token:           null,
  playerId:        null,
  playerName:      null,
  error:           null,
  isLoading:       false,
};

export const authReducer = createReducer(
  initialState,
  on(AuthActions.login, s => ({ ...s, isLoading: true, error: null })),
  on(AuthActions.loginSuccess, (s, { token, playerId }) => ({
    ...s, isAuthenticated: true, token, playerId, isLoading: false,
  })),
  on(AuthActions.loginFailure, (s, { error }) => ({
    ...s, isLoading: false, error,
  })),
  on(AuthActions.logout, () => ({ ...initialState })),
  // Guest login — instant access, no token
  on(AuthActions.guestLogin, (s, { name }) => ({
    ...s,
    isAuthenticated: true,
    playerName: name,
    playerId: `guest-${Date.now()}`,
    token: null,
  })),
);
