import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { AppState } from '../../../core/store/app.reducer';
import {
  selectCurrentPlayer, selectCurrentRoom, selectCurrentView,
  selectIsInCombat, selectAtbReady, selectPlayerHand,
  selectOnlinePlayers, selectWorldEvents, selectMinimapData,
  selectCombatLog, selectLayoutSeed, selectCurrentTurn,
  selectPlayerHp, selectPlayerMp, selectXpProgress,
} from '../store/game.selectors';
import {
  MovementActions, CombatActions, CardActions, UIActions, SessionActions
} from '../store/game.actions';
import { Player, Room, OnlinePlayer, WorldEvent, Card, GameView } from '../../../shared/models/game.models';

@Component({
  selector:    'app-game-page',
  templateUrl: './game-page.component.html',
  styleUrls:   ['./game-page.component.scss'],
})
export class GamePageComponent implements OnInit, OnDestroy {

  // ── Store slices ────────────────────────────────────────────────────────────
  player$         = this.store.select(selectCurrentPlayer);
  room$           = this.store.select(selectCurrentRoom);
  view$           = this.store.select(selectCurrentView);
  isInCombat$     = this.store.select(selectIsInCombat);
  atbReady$       = this.store.select(selectAtbReady);
  hand$           = this.store.select(selectPlayerHand);
  onlinePlayers$  = this.store.select(selectOnlinePlayers);
  worldEvents$    = this.store.select(selectWorldEvents);
  minimapData$    = this.store.select(selectMinimapData);
  combatLog$      = this.store.select(selectCombatLog);
  layoutSeed$     = this.store.select(selectLayoutSeed);
  turn$           = this.store.select(selectCurrentTurn);
  hp$             = this.store.select(selectPlayerHp);
  mp$             = this.store.select(selectPlayerMp);
  xp$             = this.store.select(selectXpProgress);

  private destroy$ = new Subject<void>();

  constructor(private store: Store<AppState>) {}

  ngOnInit(): void {
    this.store.dispatch(SessionActions.startNewSession());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ── Keyboard controls ───────────────────────────────────────────────────────
  @HostListener('document:keydown', ['$event'])
  onKey(e: KeyboardEvent): void {
    const map: Record<string, () => void> = {
      ArrowUp:    () => this.store.dispatch(MovementActions.moveNorth()),
      ArrowDown:  () => this.store.dispatch(MovementActions.moveSouth()),
      ArrowLeft:  () => this.store.dispatch(MovementActions.moveWest()),
      ArrowRight: () => this.store.dispatch(MovementActions.moveEast()),
      w: () => this.store.dispatch(MovementActions.moveNorth()),
      s: () => this.store.dispatch(MovementActions.moveSouth()),
      a: () => this.store.dispatch(MovementActions.moveWest()),
      d: () => this.store.dispatch(MovementActions.moveEast()),
      1: () => this.submitAction('ATTACK'),
      2: () => this.submitAction('MAGIC'),
      3: () => this.submitAction('DEFEND'),
      4: () => this.submitAction('FLEE'),
      m: () => this.store.dispatch(UIActions.changeView({ view: 'MAP' })),
      i: () => this.store.dispatch(UIActions.changeView({ view: 'INVENTORY' })),
      Escape: () => this.store.dispatch(UIActions.changeView({ view: 'DUNGEON' })),
    };
    map[e.key]?.();
  }

  // ── Combat actions ──────────────────────────────────────────────────────────
  submitAction(type: 'ATTACK' | 'MAGIC' | 'DEFEND' | 'FLEE'): void {
    this.store.dispatch(CombatActions.submitAction({
      action: { playerId: '', type, timestamp: Date.now() }
    }));
  }

  playCard(card: Card): void {
    this.store.dispatch(CardActions.playCard({ card }));
  }

  // ── Navigation ──────────────────────────────────────────────────────────────
  setView(view: GameView): void {
    this.store.dispatch(UIActions.changeView({ view }));
  }

  trackByCard(_: number, card: Card): string { return card.id; }
  trackByPlayer(_: number, p: OnlinePlayer): string { return p.id; }
  trackByEvent(_: number, e: WorldEvent): string { return e.id; }
}
