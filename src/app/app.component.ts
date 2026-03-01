import { Component, OnInit } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
import { Platform } from '@ionic/angular';
import { SocketService } from './core/services/socket.service';
import { AudioService } from './core/services/audio.service';

@Component({
  selector: 'app-root',
  template: `
    <ion-app>
      <ion-router-outlet></ion-router-outlet>
    </ion-app>
  `,
  styleUrls: ['app.component.scss'],
})
export class AppComponent implements OnInit {

  constructor(
    private platform: Platform,
    private socketService: SocketService,
    private audioService: AudioService,
  ) {}

  async ngOnInit() {
    await this.platform.ready();
    this.initNativePlugins();
    this.socketService.connect();
    this.audioService.preload();
  }

  private async initNativePlugins() {
    if (this.platform.is('capacitor')) {
      await StatusBar.setStyle({ style: Style.Dark });
      await StatusBar.setBackgroundColor({ color: '#050308' });
      await SplashScreen.hide({ fadeOutDuration: 500 });
    }
  }
}
