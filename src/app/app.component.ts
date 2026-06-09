import { Component } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';

import { App } from '@capacitor/app';
import { Router } from '@angular/router';
import { Preferences } from '@capacitor/preferences';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent {

  constructor(private router: Router) {
    this.initDeepLinks();
  }

  initDeepLinks() {

    App.addListener('appUrlOpen', async (data) => {

      const url = data.url;
      console.log('URL abierta:', url);

      // Detecta callback de login APK
      if (url.includes('login-success')) {

        try {
          const parsedUrl = new URL(url);
          const token = parsedUrl.searchParams.get('token');

          console.log('TOKEN:', token);

          if (token) {
            // Guardar sesión local en la app
            await Preferences.set({
              key: 'user_data',
              value: JSON.stringify({ token })
            });
          }

          // SIEMPRE ir a home dentro de la app
          this.router.navigateByUrl('/home', {
            replaceUrl: true
          });

        } catch (err) {
          console.error('Error parsing deep link:', err);

          this.router.navigateByUrl('/home', {
            replaceUrl: true
          });
        }
      }

    });

  }
}