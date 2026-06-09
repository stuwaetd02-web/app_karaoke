import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private authenticated = new BehaviorSubject<boolean>(false);

  auth$ = this.authenticated.asObservable();

  constructor() {
    this.init();
  }

  async init() {
    const { value } = await Preferences.get({ key: 'user_data' });
    this.authenticated.next(!!value);
  }

  async login(usuario: string, password: string): Promise<boolean> {

    if (usuario === 'admin' && password === '123') {

      await Preferences.set({
        key: 'user_data',
        value: JSON.stringify({ usuario })
      });

      this.authenticated.next(true);
      return true;
    }

    return false;
  }

  async logout(): Promise<void> {
    await Preferences.remove({ key: 'user_data' });
    this.authenticated.next(false);
  }

  async getUser() {
    const { value } = await Preferences.get({ key: 'user_data' });
    return value ? JSON.parse(value) : null;
  }
}