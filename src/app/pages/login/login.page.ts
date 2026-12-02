import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonContent,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonItem,
  IonInput,
  IonButton,
  IonText,
} from '@ionic/angular';

import { authErrorMessage } from '../../services/auth-errors';
import { AuthService } from '../../services/auth.service';
import { ProfileService } from '../../services/profile.service';

@Component({
  selector: 'app-login',
  templateUrl: 'login.page.html',
  styleUrls: ['login.page.scss'],
  imports: [
    FormsModule,
    IonContent,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonItem,
    IonInput,
    IonButton,
    IonText,
  ],
})
export class LoginPage {
  auth = inject(AuthService);
  private profile = inject(ProfileService);
  private router = inject(Router);

  mode: 'login' | 'register' = 'login';
  name = '';
  email = '';
  password = '';
  passwordConfirm = '';
  error = signal<string | null>(null);
  loading = signal(false);

  validate(): string | null {
    if (!/^\S+@\S+\.\S+$/.test(this.email.trim())) {
      return 'Zadej platný e-mail.';
    }
    if (this.password.length < 6) {
      return 'Heslo musí mít alespoň 6 znaků.';
    }
    if (this.mode === 'register' && this.password !== this.passwordConfirm) {
      return 'Hesla se neshodují.';
    }
    return null;
  }

  async submit(): Promise<void> {
    if (this.loading()) return;

    const validationError = this.validate();
    this.error.set(validationError);
    if (validationError) return;

    this.loading.set(true);
    try {
      if (this.mode === 'login') {
        await this.auth.login(this.email, this.password);
      } else {
        const name = this.name.trim();
        await this.auth.register(name, this.email, this.password);
        if (name) {
          await this.profile.saveName(name);
        }
      }
      this.password = '';
      this.passwordConfirm = '';
      await this.router.navigateByUrl('/tabs/games', { replaceUrl: true });
    } catch (error) {
      this.error.set(authErrorMessage(error));
    } finally {
      this.loading.set(false);
    }
  }
}
