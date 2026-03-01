import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { switchMap, map, tap, catchError } from 'rxjs/operators';
import { AuthActions } from './auth.reducer';
import { SessionActions } from '../../game/store/game.actions';
import { Store } from '@ngrx/store';

@Injectable()
export class AuthEffects {
  constructor(
    private actions$: Actions,
    private router: Router,
    private store: Store,
  ) {}

  /** Guest login — no backend needed, go straight to game */
  guestLogin$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.guestLogin),
      switchMap(() => [
        SessionActions.startNewSession(),
      ]),
      tap(() => this.router.navigate(['/game'])),
    )
  );

  loginSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.loginSuccess),
      tap(() => this.router.navigate(['/lobby'])),
    ),
    { dispatch: false }
  );

  logout$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.logout),
      tap(() => this.router.navigate(['/title'])),
    ),
    { dispatch: false }
  );
}
