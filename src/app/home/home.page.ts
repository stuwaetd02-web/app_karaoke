import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Preferences } from '@capacitor/preferences';
import { FormsModule } from '@angular/forms';
import { CapacitorBarcodeScanner, CapacitorBarcodeScannerTypeHint } from '@capacitor/barcode-scanner';
import { 
  IonContent, 
  IonButton, 
  IonInput,
  AlertController
} from '@ionic/angular/standalone';
import { CanalService } from '../services/canal.service'; // ✅ Importar el servicio

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [FormsModule, IonContent, IonButton, IonInput],
})
export class HomePage {
  usuario = '';
  codigoCanal = '';

  constructor(
    private router: Router,
    private alertController: AlertController,
    private canalService: CanalService  // ✅ Inyectar el servicio
  ) {
    this.cargarUsuario();
  }

  async cargarUsuario() {
    const { value } = await Preferences.get({ key: 'user_data' });
    if (value) {
      const data = JSON.parse(value);
      this.usuario = data.usuario;
    }
  }

  // ✅ Método para ingresar al canal con validación
  async ingresarCanal() {
    if (!this.codigoCanal) return;
    
    // Mostrar loading
    const loading = await this.alertController.create({
      header: 'Validando canal',
      message: 'Por favor espera...',
      buttons: [],
      backdropDismiss: false
    });
    await loading.present();
    
    try {
      // ✅ Validar que el canal existe ANTES de navegar
      const canalExiste = await this.canalService.validarCanal(this.codigoCanal);
      
      await loading.dismiss();
      
      if (canalExiste) {
        // ✅ Si existe, navegar al canal
        this.router.navigateByUrl(`/canal/${this.codigoCanal}`, { replaceUrl: true });
      } else {
        // ✅ Si no existe, mostrar mensaje de error
        const alert = await this.alertController.create({
          header: 'Canal no encontrado',
          message: `El canal "${this.codigoCanal}" no existe. Verifica el código e intenta de nuevo.`,
          buttons: ['OK']
        });
        await alert.present();
        this.codigoCanal = '';
      }
    } catch (error) {
      await loading.dismiss();
      console.error('Error al validar canal:', error);
      const errorAlert = await this.alertController.create({
        header: 'Error',
        message: 'No se pudo conectar al servidor. Verifica tu conexión.',
        buttons: ['OK']
      });
      await errorAlert.present();
    }
  }

  // Escáner QR
  async escanearQR() {
    try {
      const result = await CapacitorBarcodeScanner.scanBarcode({
        hint: CapacitorBarcodeScannerTypeHint.ALL,
      });
      
      if (result && result.ScanResult) {
        this.codigoCanal = result.ScanResult;
        
        // ✅ Mostrar mensaje de éxito
        const successAlert = await this.alertController.create({
          header: '✅ Código escaneado',
          message: `Código: ${result.ScanResult}`,
          buttons: ['OK']
        });
        await successAlert.present();
        
        // ✅ Automáticamente intentar ingresar al canal escaneado
        await this.ingresarCanal();
      }
      
    } catch (error) {
      console.error('Error al escanear:', error);
      
      const errorAlert = await this.alertController.create({
        header: 'Error',
        message: 'No se pudo escanear el código. Intenta de nuevo.',
        buttons: ['OK']
      });
      await errorAlert.present();
    }
  }

  logout() {
    Preferences.remove({ key: 'user_data' });
    this.router.navigateByUrl('/login', { replaceUrl: true });
  }
}