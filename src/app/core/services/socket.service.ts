import { Injectable, OnDestroy } from '@angular/core';
import { Observable, Subject, BehaviorSubject } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface SocketEvent {
  type: string;
  payload: any;
}

@Injectable({ providedIn: 'root' })
export class SocketService implements OnDestroy {

  private socket: any = null;
  private events$$ = new Subject<SocketEvent>();
  private connected$$ = new BehaviorSubject<boolean>(false);

  readonly events$: Observable<SocketEvent> = this.events$$.asObservable();
  readonly connected$: Observable<boolean>   = this.connected$$.asObservable();

  connect(token?: string): void {
    if (this.socket?.connected) return;

    // Dynamic import so the app still compiles without the socket.io-client
    // being present during unit tests
    import('socket.io-client').then(({ io }) => {
      this.socket = io(environment.wsUrl, {
        transports: ['websocket'],
        auth: { token },
        reconnectionAttempts: 5,
        reconnectionDelay: 2000,
      });

      this.socket.on('connect', () => {
        console.log('[Socket] Connected:', this.socket.id);
        this.connected$$.next(true);
      });

      this.socket.on('disconnect', () => {
        console.log('[Socket] Disconnected');
        this.connected$$.next(false);
      });

      // ── Game Events ─────────────────────────────────────────────────────────

      this.socket.on('PLAYERS_UPDATE', (payload: any) =>
        this.events$$.next({ type: 'PLAYERS_UPDATE', payload })
      );

      this.socket.on('WORLD_EVENT', (payload: any) =>
        this.events$$.next({ type: 'WORLD_EVENT', payload })
      );

      this.socket.on('PLAYER_JOINED', (payload: any) =>
        this.events$$.next({ type: 'PLAYER_JOINED', payload })
      );

      this.socket.on('PLAYER_LEFT', (payload: any) =>
        this.events$$.next({ type: 'PLAYER_LEFT', payload })
      );

      this.socket.on('ROOM_BUILT', (payload: any) =>
        this.events$$.next({ type: 'ROOM_BUILT', payload })
      );

      this.socket.on('BOSS_SPAWNED', (payload: any) =>
        this.events$$.next({ type: 'BOSS_SPAWNED', payload })
      );

      this.socket.on('CO_OP_INVITE', (payload: any) =>
        this.events$$.next({ type: 'CO_OP_INVITE', payload })
      );

    }).catch(err => console.warn('[Socket] socket.io-client not available:', err));
  }

  /** Emit an event to the server */
  emit(event: string, payload?: any): void {
    if (!this.socket?.connected) {
      console.warn('[Socket] Cannot emit — not connected');
      return;
    }
    this.socket.emit(event, payload);
  }

  // ── Convenience emitters ──────────────────────────────────────────────────

  joinFloor(floorNumber: number, playerId: string): void {
    this.emit('JOIN_FLOOR', { floorNumber, playerId });
  }

  leaveFloor(floorNumber: number, playerId: string): void {
    this.emit('LEAVE_FLOOR', { floorNumber, playerId });
  }

  broadcastMove(playerId: string, coord: { x: number; y: number }): void {
    this.emit('PLAYER_MOVED', { playerId, coord });
  }

  broadcastBuildRoom(room: any): void {
    this.emit('BUILD_ROOM', room);
  }

  requestCoOp(targetPlayerId: string): void {
    this.emit('CO_OP_REQUEST', { targetPlayerId });
  }

  disconnect(): void {
    this.socket?.disconnect();
    this.socket = null;
  }

  ngOnDestroy(): void {
    this.disconnect();
  }
}
