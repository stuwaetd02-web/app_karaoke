import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
import { Preferences } from '@capacitor/preferences';
import { ApiService } from '../services/api.service';
import { Browser } from '@capacitor/browser';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonicModule
  ],
  template: `
    <ion-content class="ion-padding">

      <div style="display:flex;flex-direction:column;justify-content:center;align-items:center;min-height:100%;">

        <div style="text-align:center;margin-bottom:40px;">
          <div style="font-size:80px;">🎤</div>
          <h1 style="color:white;">Karaoke Mundial</h1>
          <p style="color:rgba(255,255,255,.8)">La mejor experiencia musical</p>
        </div>

        <div style="width:100%;max-width:300px;">

          <ion-item>
            <ion-input
              label="Usuario o Email"
              labelPlacement="floating"
              type="text"
              [(ngModel)]="usuario">
            </ion-input>
          </ion-item>

          <ion-item>
            <ion-input
              label="Contraseña"
              labelPlacement="floating"
              type="password"
              [(ngModel)]="contrasena">
            </ion-input>
          </ion-item>

          <ion-button
            expand="block"
            (click)="onLogin()"
            [disabled]="cargando"
            style="margin-top:20px;">
            Ingresar
          </ion-button>

          <ion-button
            expand="block"
            fill="outline"
            (click)="loginGoogle()">
            Continuar con Google
          </ion-button>

          <div *ngIf="mensajeError" style="color:#ff6b6b;text-align:center;margin-top:15px;">
            {{ mensajeError }}
          </div>

        </div>

      </div>

    </ion-content>
  `
})
export class LoginPage {

  usuario = '';
  contrasena = '';
  cargando = false;
  mensajeError = '';

  constructor(
    private api: ApiService,
    private router: Router
  ) {}

  async onLogin() {

    if (!this.usuario || !this.contrasena) {
      this.mensajeError = 'Completa todos los campos';
      return;
    }

    this.cargando = true;
    this.mensajeError = '';

    this.api.login(this.usuario, this.contrasena).subscribe({

      next: async (respuesta) => {

        console.log('Respuesta:', respuesta);

        if (respuesta.includes('✅')) {

          await Preferences.set({
            key: 'user_data',
            value: JSON.stringify({
              usuario: this.usuario,
              tipo: 'local'
            })
          });

          this.router.navigateByUrl('/home', {
            replaceUrl: true
          });

        } else {
          this.mensajeError = respuesta;
        }

        this.cargando = false;
      },

      error: () => {
        this.mensajeError = 'Error de conexión con el servidor';
        this.cargando = false;
      }

    });

  }

  async loginGoogle() {

    await Browser.open({
      url: 'https://karaoke.mundiamarillas.com/api/google_login.php'
    });

  }

}