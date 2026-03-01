import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { IonicModule } from '@ionic/angular';

import { GamePageComponent } from './pages/game-page.component';
import { DungeonViewComponent } from './components/dungeon-view/dungeon-view.component';
import { BattleCommandsComponent } from './components/battle-commands/battle-commands.component';
import { CardHandComponent } from './components/card-hand/card-hand.component';
import { MinimapComponent } from './components/minimap/minimap.component';
import { PlayerPanelComponent } from './components/player-panel/player-panel.component';
import { OnlinePlayersComponent } from './components/online-players/online-players.component';
import { MessageLogComponent } from './components/message-log/message-log.component';
import { StatusBarComponent } from './components/status-bar/status-bar.component';
import { AtbGaugeComponent } from './components/atb-gauge/atb-gauge.component';
import { EnemyDisplayComponent } from './components/enemy-display/enemy-display.component';

const routes: Routes = [
  { path: '', component: GamePageComponent },
];

@NgModule({
  declarations: [
    GamePageComponent,
    DungeonViewComponent,
    BattleCommandsComponent,
    CardHandComponent,
    MinimapComponent,
    PlayerPanelComponent,
    OnlinePlayersComponent,
    MessageLogComponent,
    StatusBarComponent,
    AtbGaugeComponent,
    EnemyDisplayComponent,
  ],
  imports: [
    CommonModule,
    IonicModule,
    RouterModule.forChild(routes),
  ],
})
export class GameModule {}
