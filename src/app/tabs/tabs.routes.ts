import type { Routes } from '@angular/router';

import { TabsPage } from './tabs.page';

export const routes: Routes = [
  {
    path: 'tabs',
    component: TabsPage,
    children: [
      {
        path: 'games',
        loadComponent: () => import('../pages/games/games.page').then((m) => m.GamesPage),
      },
      {
        path: 'games/coin-flip',
        loadComponent: () => import('../pages/coin-flip/coin-flip.page').then((m) => m.CoinFlipPage),
      },
      {
        path: 'games/wheel',
        loadComponent: () => import('../pages/wheel/wheel.page').then((m) => m.WheelPage),
      },
      {
        path: 'games/dice',
        loadComponent: () => import('../pages/dice/dice.page').then((m) => m.DicePage),
      },
      {
        path: 'games/mines',
        loadComponent: () => import('../pages/mines/mines.page').then((m) => m.MinesPage),
      },
      {
        path: 'leaderboard',
        loadComponent: () =>
          import('../pages/leaderboard/leaderboard.page').then((m) => m.LeaderboardPage),
      },
      {
        path: 'history',
        loadComponent: () => import('../pages/history/history.page').then((m) => m.HistoryPage),
      },
      {
        path: 'settings',
        loadComponent: () => import('../pages/settings/settings.page').then((m) => m.SettingsPage),
      },
      {
        path: 'settings/ui',
        loadComponent: () =>
          import('../pages/settings/settings-ui.page').then((m) => m.SettingsUiPage),
      },
      {
        path: 'settings/account',
        loadComponent: () =>
          import('../pages/settings/settings-account.page').then((m) => m.SettingsAccountPage),
      },
      {
        path: 'profile',
        loadComponent: () => import('../pages/profile/profile.page').then((m) => m.ProfilePage),
      },
      { path: '', redirectTo: '/tabs/games', pathMatch: 'full' },
    ],
  },
  { path: '', redirectTo: '/tabs/games', pathMatch: 'full' },
];
