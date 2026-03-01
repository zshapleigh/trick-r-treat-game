import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { EMPTY, interval, of } from 'rxjs';
import {
  switchMap, map, catchError, withLatestFrom,
  filter, tap, exhaustMap, takeUntil, debounceTime
} from 'rxjs/operators';

import { HouseGeneratorService } from '../services/house-generator.service';
import { CombatService } from '../services/combat.service';
import { CardService } from '../services/card.service';
import { SocketService } from '../../../core/services/socket.service';
import { AudioService } from '../../../core/services/audio.service';

import {
  SessionActions, MovementActions, CombatActions,
  CardActions, PlayerActions, HouseActions, MultiplayerActions, UIActions
} from './game.actions';
import { AppState } from '../../../core/store/app.reducer';
import { selectCurrentPlayer, selectCurrentRoom, selectCombatState } from './game.selectors';

@Injectable()
export class GameEffects {

  constructor(
    private actions$: Actions,
    private store: Store<AppState>,
    private houseGen: HouseGeneratorService,
    private combatService: CombatService,
    private cardService: CardService,
    private socketService: SocketService,
    private audio: AudioService,
  ) {}

  // ── Session ──────────────────────────────────────────────────────────────

  /** Generate a brand-new haunted house with a fresh seed on every login */
  startNewSession$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SessionActions.startNewSession),
      switchMap(() => {
        const seed = Date.now() ^ Math.floor(Math.random() * 999999);
        return this.houseGen.generate(seed).pipe(
          map(({ house, player }) =>
            SessionActions.sessionLoaded({ house, player, seed })
          ),
          catchError(err =>
            of(SessionActions.sessionError({ error: err.message }))
          ),
        );
      }),
    )
  );

  /** When session loads, draw opening hand and randomise UI layout */
  onSessionLoaded$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SessionActions.sessionLoaded),
      switchMap(({ seed }) => [
        CardActions.drawCards({ count: 4 }),
        UIActions.randomiseLayout({ seed: seed % 999999 }),
      ]),
    )
  );

  // ── Movement ─────────────────────────────────────────────────────────────

  move$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        MovementActions.moveNorth,
        MovementActions.moveSouth,
        MovementActions.moveEast,
        MovementActions.moveWest,
      ),
      withLatestFrom(
        this.store.select(selectCurrentRoom),
        this.store.select(selectCurrentPlayer),
      ),
      switchMap(([action, room, player]) => {
        if (!room || !player) return EMPTY;

        const dir = action.type.includes('North') ? 'NORTH'
                  : action.type.includes('South') ? 'SOUTH'
                  : action.type.includes('East')  ? 'EAST'
                  : 'WEST';

        const exit = room.exits.find(e => e.direction === dir);

        if (!exit) {
          return of(MovementActions.moveBlocked({ reason: 'Solid wall blocks the path.' }));
        }
        if (exit.locked) {
          return of(MovementActions.moveBlocked({ reason: 'This door is locked.' }));
        }

        return this.houseGen.getRoom(exit.toRoom, player.floor).pipe(
          switchMap(newRoom => {
            const coords = this.houseGen.getAdjacentCoords(newRoom.coord);
            this.audio.play('footstep');
            return of(
              MovementActions.moveSuccess({ room: newRoom, revealedCoords: coords }),
              MovementActions.enterRoom({ room: newRoom }),
            );
          }),
          catchError(() => of(MovementActions.moveBlocked({ reason: 'The passage is unstable.' }))),
        );
      }),
    )
  );

  /** Trigger room events when entering a room */
  roomEntry$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MovementActions.enterRoom),
      filter(({ room }) => room.event !== 'SAFE'),
      map(({ room }) => {
        if (room.event === 'COMBAT' && room.enemies.length > 0) {
          this.audio.play('encounter');
          return CombatActions.startCombat({
            enemyIds: room.enemies.map(e => e.id),
          });
        }
        return MovementActions.roomEventTrigger({ room });
      }),
    )
  );

  // ── ATB Timer ────────────────────────────────────────────────────────────

  /** Tick ATB every 100ms — full charge in ~4 seconds */
  atbTimer$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CombatActions.startCombat),
      switchMap(() =>
        interval(100).pipe(
          map(() => CombatActions.atbTick({ delta: 2.5 })),
          takeUntil(
            this.actions$.pipe(
              ofType(CombatActions.combatVictory, CombatActions.combatDefeat, CombatActions.combatFlee)
            )
          ),
        )
      ),
    )
  );

  /** When ATB hits 100, dispatch charged */
  atbCharged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CombatActions.atbTick),
      withLatestFrom(this.store.select(selectCombatState)),
      filter(([, combat]) => combat.atbProgress >= 100 && !combat.atbReady),
      map(() => CombatActions.atbCharged()),
    )
  );

  // ── Combat ───────────────────────────────────────────────────────────────

  resolveAction$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CombatActions.submitAction),
      withLatestFrom(this.store.select(selectCurrentPlayer)),
      switchMap(([{ action }, player]) =>
        this.combatService.resolve(action, player!).pipe(
          switchMap(result => [
            CombatActions.actionResolved({ result }),
            ...(result.damage ? [PlayerActions.gainXp({ amount: Math.floor(result.damage / 5) })] : []),
          ]),
          catchError(err => of(UIActions.showNotification({ message: err.message }))),
        )
      ),
    )
  );

  /** Enemy auto-attacks after player acts */
  enemyCounter$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CombatActions.actionResolved),
      debounceTime(600),
      withLatestFrom(this.store.select(selectCombatState)),
      filter(([, combat]) => combat.isActive),
      switchMap(([, combat]) =>
        this.combatService.enemyTurn(combat.enemyIds).pipe(
          map(result => CombatActions.enemyTurn({ result })),
        )
      ),
    )
  );

  // ── Cards ────────────────────────────────────────────────────────────────

  drawCards$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CardActions.drawCards),
      withLatestFrom(this.store.select(selectCurrentPlayer)),
      switchMap(([{ count }, player]) =>
        this.cardService.draw(count, player!.deckId).pipe(
          map(cards => CardActions.cardsDrawn({ cards })),
        )
      ),
    )
  );

  playCard$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CardActions.playCard),
      withLatestFrom(this.store.select(selectCurrentPlayer)),
      switchMap(([{ card, targetId }, player]) =>
        this.combatService.applyCard(card, player!, targetId).pipe(
          switchMap(result => [
            CardActions.cardEffectApplied({ result }),
            CardActions.discardCard({ cardId: card.id }),
            PlayerActions.useMP({ amount: card.mpCost }),
            ...(result.comboTriggered
              ? [CardActions.comboTriggered({ comboName: result.comboTriggered, bonus: 20 })]
              : []),
          ]),
        )
      ),
    )
  );

  // ── Multiplayer socket events ─────────────────────────────────────────────

  socketEvents$ = createEffect(() =>
    this.socketService.events$.pipe(
      switchMap(event => {
        switch (event.type) {
          case 'PLAYERS_UPDATE':
            return of(MultiplayerActions.playersUpdated({ players: event.payload }));
          case 'WORLD_EVENT':
            return of(MultiplayerActions.worldEvent({ event: event.payload }));
          case 'PLAYER_JOINED':
            return of(MultiplayerActions.playerJoinedFloor({ player: event.payload }));
          default:
            return EMPTY;
        }
      }),
    )
  );

  // ── Audio side effects ────────────────────────────────────────────────────

  playCombatSounds$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CombatActions.combatVictory),
      tap(() => this.audio.play('victory')),
    ),
    { dispatch: false }
  );

  playDamageSounds$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PlayerActions.takeDamage),
      tap(() => this.audio.play('hit')),
    ),
    { dispatch: false }
  );
}
