import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { CombatAction, CombatResult, Player, Card } from '../../../shared/models/game.models';
import { ENEMY_REGISTRY } from './enemy-registry';

@Injectable({ providedIn: 'root' })
export class CombatService {

  // ── Player Action Resolution ──────────────────────────────────────────────

  resolve(action: CombatAction, player: Player): Observable<CombatResult> {
    const result = this.calcPlayerAction(action, player);
    return of(result);
  }

  private calcPlayerAction(action: CombatAction, player: Player): CombatResult {
    const isCrit = Math.random() < 0.1 + player.stats.luck * 0.005;
    const isMiss = Math.random() < 0.05;

    if (isMiss) {
      return {
        actionType: action.type,
        actorName: player.name,
        targetName: 'Enemy',
        isCrit: false, isMiss: true,
        message: `${player.name} missed!`,
      };
    }

    let damage = 0;
    let message = '';

    switch (action.type) {
      case 'ATTACK':
        damage = Math.floor((player.stats.str * 1.5 + Math.random() * 10)) * (isCrit ? 2 : 1);
        message = isCrit
          ? `CRITICAL HIT! ${player.name} strikes for ${damage}!`
          : `${player.name} attacks for ${damage} damage.`;
        break;

      case 'MAGIC':
        damage = Math.floor((player.stats.int * 2 + Math.random() * 15)) * (isCrit ? 2 : 1);
        message = `${player.name} casts a spell for ${damage} magic damage!`;
        break;

      case 'DEFEND':
        message = `${player.name} assumes a defensive stance. DEF +50% this round.`;
        break;

      case 'FLEE':
        const success = Math.random() < 0.4 + player.stats.agi * 0.01;
        message = success ? 'Escaped from battle!' : 'Cannot flee — the house holds you!';
        break;

      default:
        message = `${player.name} takes an action.`;
    }

    return {
      actionType: action.type,
      actorName: player.name,
      targetName: action.targetId ?? 'Enemy',
      damage,
      isCrit,
      isMiss: false,
      message,
    };
  }

  // ── Card Resolution ───────────────────────────────────────────────────────

  applyCard(card: Card, player: Player, targetId?: string): Observable<CombatResult> {
    const isCrit = Math.random() < 0.12;
    const base = card.power + Math.floor(player.stats.int * 0.5);
    const damage = Math.floor(base * (isCrit ? 2 : 1) * (1 + Math.random() * 0.2));

    // Check for combo triggers
    const comboTriggered = this.checkCombo(card, player);

    const result: CombatResult = {
      actionType: 'PLAY_CARD',
      actorName: player.name,
      targetName: targetId ?? 'Enemy',
      damage,
      isCrit,
      isMiss: false,
      message: isCrit
        ? `⚡ ${card.name} CRITICAL! ${damage} ${card.element} damage!`
        : `✦ ${card.emoji} ${card.name} deals ${damage} ${card.element} damage!`,
      comboTriggered: comboTriggered ?? undefined,
    };
    return of(result);
  }

  private checkCombo(card: Card, player: Player): string | null {
    if (!card.combosWith?.length) return null;
    const handIds = player.hand.map(c => c.id);
    const hasCombo = card.combosWith.some(id => handIds.includes(id));
    return hasCombo ? `${card.name} COMBO!` : null;
  }

  // ── Enemy Turn ────────────────────────────────────────────────────────────

  enemyTurn(enemyIds: string[]): Observable<CombatResult> {
    // Pick a random enemy from registry or use fallback
    const enemyId = enemyIds[Math.floor(Math.random() * enemyIds.length)];
    const enemy = ENEMY_REGISTRY[enemyId] ?? {
      name: 'Shadow Wraith', atk: 12, emoji: '👻'
    };

    const dmg = Math.floor(enemy.atk * (0.8 + Math.random() * 0.4));
    const isCrit = Math.random() < 0.08;
    const finalDmg = isCrit ? dmg * 2 : dmg;

    return of({
      actionType: 'ATTACK' as any,
      actorName: enemy.name,
      targetName: 'You',
      damage: finalDmg,
      isCrit,
      isMiss: false,
      message: isCrit
        ? `💥 ${enemy.emoji} ${enemy.name} CRITICAL STRIKE — ${finalDmg} damage!`
        : `${enemy.emoji} ${enemy.name} strikes for ${finalDmg} damage.`,
    });
  }
}
