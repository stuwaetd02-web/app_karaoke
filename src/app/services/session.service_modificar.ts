import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

@Injectable({
  providedIn: 'root'
})
export class SessionService {

  async isLogged(): Promise<boolean> {

    const { value } =
      await Preferences.get({
        key: 'user_data'
      });

    return !!value;

  }

  async logout() {

    await Preferences.remove({
      key: 'user_data'
    });

  }

}