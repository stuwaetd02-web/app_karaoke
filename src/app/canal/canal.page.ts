import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  IonContent,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonItem,
  IonInput,
  IonButton,
  IonList,
  IonLabel,
  IonButtons,
  IonBackButton,
  IonRefresher,
  IonRefresherContent,
  AlertController
} from '@ionic/angular/standalone';

import { CanalService } from '../services/canal.service';

@Component({
  selector: 'app-canal',
  standalone: true,
  templateUrl: './canal.page.html',
  styleUrls: ['./canal.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonItem,
    IonInput,
    IonButton,
    IonList,
    IonLabel,
    IonButtons,
    IonBackButton,
    IonRefresher,
    IonRefresherContent
  ]
})
export class CanalPage implements OnInit, OnDestroy {

  canalId = '';
  canciones: any[] = [];
  urlYoutube = '';
  titulo = '';
  canalExiste = true;
  isLoading = false;
  errorMessage = '';
  private intervalId: any = null;

  constructor(
    private route: ActivatedRoute,
    private canalService: CanalService,
    private location: Location,
    private alertController: AlertController
  ) {}

  async ngOnInit() {
    this.canalId = this.route.snapshot.paramMap.get('codigo') || '';
    console.log('📺 Cargando canal:', this.canalId);
    
    const existe = await this.canalService.validarCanal(this.canalId);
    
    if (!existe) {
      this.canalExiste = false;
      this.errorMessage = 'El canal no existe o el código es incorrecto.';
      return;
    }
    
    this.canalExiste = true;
    await this.cargarCanciones();
  }

  ngOnDestroy() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }

  goBack() {
    this.location.back();
  }

  async doRefresh(event: any) {
    console.log('🔄 Recargando canciones manualmente...');
    await this.cargarCanciones(true);
    event.target.complete();
  }

  async cargarCanciones(silent: boolean = false) {
    if (!silent) {
      this.isLoading = true;
    }
    
    this.canalService.getCanciones(this.canalId)
      .subscribe({
        next: async (res: any) => {
          console.log('📥 Respuesta del servidor:', res);
          
          if (!silent) {
            this.isLoading = false;
          }
          
          if (Array.isArray(res)) {
            this.canalExiste = true;
            this.canciones = res;
            this.errorMessage = '';
            console.log(`🎵 ${res.length} canciones cargadas`);
            return;
          }
          
          if (res && res.status === 'error') {
            this.canalExiste = false;
            this.canciones = [];
            this.errorMessage = res.message || 'Error al cargar el canal';
            
            const alert = await this.alertController.create({
              header: 'Error',
              message: this.errorMessage,
              buttons: ['OK']
            });
            await alert.present();
            return;
          }
          
          if (res && typeof res === 'object') {
            if (res.canciones && Array.isArray(res.canciones)) {
              this.canciones = res.canciones;
              return;
            }
            if (res.data && Array.isArray(res.data)) {
              this.canciones = res.data;
              return;
            }
          }
          
          this.canciones = [];
        },
        error: async (error) => {
          console.error('❌ Error de red:', error);
          if (!silent) {
            this.isLoading = false;
          }
          this.canciones = [];
          this.errorMessage = 'Error de conexión. Verifica tu internet.';
          
          const alert = await this.alertController.create({
            header: 'Error de conexión',
            message: this.errorMessage,
            buttons: ['OK']
          });
          await alert.present();
        }
      });
  }

  async agregarCancion() {
    if (!this.canalExiste) {
      const alert = await this.alertController.create({
        header: 'Canal no válido',
        message: 'No puedes agregar canciones a un canal que no existe.',
        buttons: ['OK']
      });
      await alert.present();
      return;
    }
    
    if (!this.urlYoutube || this.urlYoutube.trim() === '') {
      const alert = await this.alertController.create({
        header: 'URL requerida',
        message: 'Por favor, ingresa una URL de YouTube.',
        buttons: ['OK']
      });
      await alert.present();
      return;
    }

    console.log('📤 Agregando canción al canal:', this.canalId);
    this.isLoading = true;
    
    this.canalService.agregarCancion({
      canal: this.canalId,
      url: this.urlYoutube,
      titulo: this.titulo || 'Sin título'
    }).subscribe({
      next: async (response) => {
        console.log('✅ Canción agregada correctamente:', response);
        this.urlYoutube = '';
        this.titulo = '';
        await this.cargarCanciones();
        this.isLoading = false;
        
        // ✅ Mostrar alerta de éxito (sin duration)
        const alert = await this.alertController.create({
          header: 'Éxito',
          message: 'Canción agregada correctamente',
          buttons: ['OK']
        });
        await alert.present();
        
        // ✅ Cerrar automáticamente después de 2 segundos (opcional)
        setTimeout(() => {
          alert.dismiss();
        }, 2000);
      },
      error: async (error) => {
        console.error('❌ Error al agregar canción:', error);
        this.isLoading = false;
        
        const alert = await this.alertController.create({
          header: 'Error',
          message: error.error?.message || 'No se pudo agregar la canción. Intenta de nuevo.',
          buttons: ['OK']
        });
        await alert.present();
      }
    });
  }

  async siguiente() {
    if (!this.canalExiste) {
      return;
    }
    
    this.isLoading = true;
    
    this.canalService.siguienteCancion(this.canalId)
      .subscribe({
        next: async (response) => {
          console.log('✅ Siguiente canción:', response);
          await this.cargarCanciones();
          this.isLoading = false;
        },
        error: async (error) => {
          console.error('❌ Error en siguiente canción:', error);
          this.isLoading = false;
          
          const alert = await this.alertController.create({
            header: 'Error',
            message: 'Error al pasar a la siguiente canción.',
            buttons: ['OK']
          });
          await alert.present();
        }
      });
  }
}