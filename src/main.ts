import { inject, provideAppInitializer } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import {
  RouteReuseStrategy,
  provideRouter,
  withComponentInputBinding,
  withPreloading,
  PreloadAllModules,
} from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular';

import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';
import { LanguageService } from './app/services/language.service';
import { LeaderboardService } from './app/services/leaderboard.service';
import { ProfileService } from './app/services/profile.service';
import { ThemeService } from './app/services/theme.service';
import { WalletService } from './app/services/wallet.service';

bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular(),
    provideRouter(routes, withPreloading(PreloadAllModules), withComponentInputBinding()),
    provideAppInitializer(() => {
      const wallet = inject(WalletService);
      const profile = inject(ProfileService);
      inject(LeaderboardService);
      return Promise.all([wallet.load(), profile.load(), inject(ThemeService).load(), inject(LanguageService).load()]);
    }),
  ],
});
