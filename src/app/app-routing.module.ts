import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';

const routes: Routes = [
  // Default redirect
  {
    path: '',
    redirectTo: 'title',
    pathMatch: 'full',
  },

  // ── Title / Splash ──────────────────────────────────────────────────────────
  {
    path: 'title',
    loadChildren: () =>
      import('./features/auth/auth.module').then(m => m.AuthModule),
  },

  // ── Lobby (character select, online players, matchmaking) ───────────────────
  {
    path: 'lobby',
    loadChildren: () =>
      import('./features/lobby/lobby.module').then(m => m.LobbyModule),
    canActivate: [AuthGuard],
  },

  // ── Main Game (haunted house dungeon) ───────────────────────────────────────
  {
    path: 'game',
    loadChildren: () =>
      import('./features/game/game.module').then(m => m.GameModule),
    canActivate: [AuthGuard],
  },

  // ── Catch-all ───────────────────────────────────────────────────────────────
  {
    path: '**',
    redirectTo: 'title',
  },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules }),
  ],
  exports: [RouterModule],
})
export class AppRoutingModule {}
