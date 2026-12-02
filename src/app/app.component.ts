import { Component, inject, signal } from '@angular/core';
import { IonApp, IonRouterOutlet, IonSpinner } from '@ionic/angular';

import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  imports: [IonApp, IonRouterOutlet, IonSpinner],
})
export class AppComponent {
  /** Splash se ukazuje, dokud Firebase nezjistí, jestli je někdo přihlášený. */
  authReady = signal(false);

  constructor() {
    void inject(AuthService).ready.finally(() => this.authReady.set(true));
  }
}
