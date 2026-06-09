import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, of, firstValueFrom } from 'rxjs';
import { map, catchError, timeout } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CanalService {
  private apiUrl = environment.apiUrl;
  private timeoutMs = 30000;

  constructor(private http: HttpClient) {
    console.log('🌐 API URL configurada:', this.apiUrl);
  }

  /**
   * Valida si un canal existe en el servidor
   * @param canalId - Código del canal (texto, ej: "KCTQ1PW2")
   * @returns Promise<boolean> - true si existe, false si no
   */
  async validarCanal(canalId: string): Promise<boolean> {
    if (!canalId || canalId.trim() === '') {
      console.log('❌ Canal vacío');
      return false;
    }

    try {
      const url = `${this.apiUrl}/obtener_canciones.php?canal=${encodeURIComponent(canalId)}`;
      console.log('🔍 Validando canal:', url);
      
      const response = await firstValueFrom(
        this.http.get<any>(url, { withCredentials: false }).pipe(timeout(10000))
      );
      
      console.log('📥 Respuesta validación:', response);
      
      // ✅ Caso 1: Es un array (tiene canciones o está vacío) → canal existe
      if (Array.isArray(response)) {
        console.log('✅ Canal existe (respuesta es array)');
        return true;
      }
      
      // ✅ Caso 2: Es un objeto con status 'ok' y propiedad data
      if (response && response.status === 'ok' && Array.isArray(response.data)) {
        console.log('✅ Canal existe (formato con status ok)');
        return true;
      }
      
      // ✅ Caso 3: Tiene propiedad data y es array
      if (response && response.data && Array.isArray(response.data)) {
        console.log('✅ Canal existe (tiene data)');
        return true;
      }
      
      // ✅ Caso 4: Tiene propiedad canciones y es array
      if (response && response.canciones && Array.isArray(response.canciones)) {
        console.log('✅ Canal existe (tiene canciones)');
        return true;
      }
      
      // ❌ Caso 5: Status error explícito
      if (response && response.status === 'error') {
        console.log('❌ Canal NO existe (status error)');
        return false;
      }
      
      // ❌ Por defecto, asumimos que no existe
      console.log('❌ Canal NO existe (formato desconocido)');
      return false;
      
    } catch (error) {
      console.error('❌ Error validando canal:', error);
      return false;
    }
  }

  /**
   * Obtiene la lista de canciones de un canal
   * @param canalId - Código del canal
   * @returns Observable con array de canciones
   */
  getCanciones(canalId: string): Observable<any[]> {
    const url = `${this.apiUrl}/obtener_canciones.php?canal=${encodeURIComponent(canalId)}`;
    console.log('📡 GET Canciones:', url);
    
    return this.http.get<any>(url, { withCredentials: false })
      .pipe(
        timeout(this.timeoutMs),
        map(response => {
          console.log('📥 Respuesta recibida del servidor:', response);
          
          // ✅ Caso 1: Array directo (formato ideal)
          if (Array.isArray(response)) {
            console.log(`✅ Array directo con ${response.length} canciones`);
            return response;
          }
          
          // ✅ Caso 2: Objeto con status 'ok' y propiedad data
          if (response && response.status === 'ok' && Array.isArray(response.data)) {
            console.log(`✅ Extraído de response.data con ${response.data.length} canciones`);
            return response.data;
          }
          
          // ✅ Caso 3: Objeto con propiedad data (array)
          if (response && response.data && Array.isArray(response.data)) {
            console.log(`✅ Extraído de response.data con ${response.data.length} canciones`);
            return response.data;
          }
          
          // ✅ Caso 4: Objeto con propiedad canciones (array)
          if (response && response.canciones && Array.isArray(response.canciones)) {
            console.log(`✅ Extraído de response.canciones con ${response.canciones.length} canciones`);
            return response.canciones;
          }
          
          // ✅ Caso 5: Objeto con propiedad results (array)
          if (response && response.results && Array.isArray(response.results)) {
            console.log(`✅ Extraído de response.results con ${response.results.length} canciones`);
            return response.results;
          }
          
          // ✅ Caso 6: Status error pero con mensaje
          if (response && response.status === 'error') {
            console.warn('⚠️ API devuelve error:', response.message || 'Sin mensaje');
            return [];
          }
          
          // ✅ Caso 7: Respuesta vacía o formato desconocido
          console.warn('⚠️ Formato no reconocido, devolviendo array vacío');
          return [];
        }),
        catchError((error: HttpErrorResponse) => {
          console.error('❌ Error en getCanciones:', error.status, error.statusText);
          
          if (error.status === 0) {
            console.error('🔌 Error de conexión - ¿El servidor está disponible?');
          } else if (error.status === 404) {
            console.error('📁 Endpoint no encontrado (404) - Revisa la URL de la API');
          } else if (error.status === 500) {
            console.error('🔥 Error interno del servidor (500)');
          }
          
          return of([]);
        })
      );
  }

  /**
   * Agrega una nueva canción a un canal
   * @param data - Objeto con canal, url y titulo
   * @returns Observable con la respuesta del servidor
   */
  agregarCancion(data: { canal: string; url: string; titulo: string }): Observable<any> {
    const url = `${this.apiUrl}/agregar_cancion.php`;
    console.log('📤 POST Agregar canción:', url, data);
    
    return this.http.post(url, data, { withCredentials: false })
      .pipe(
        timeout(this.timeoutMs),
        map(response => {
          console.log('📥 Respuesta POST agregar:', response);
          return response;
        }),
        catchError((error: HttpErrorResponse) => {
          console.error('❌ Error en agregarCancion:', error);
          
          if (error.status === 0) {
            console.error('🔌 Error de conexión');
          } else if (error.status === 404) {
            console.error('📁 Endpoint no encontrado');
          } else if (error.status === 500) {
            console.error('🔥 Error interno del servidor');
          }
          
          throw error;
        })
      );
  }

  /**
   * Marca la siguiente canción como activa
   * @param canalId - Código del canal
   * @returns Observable con la respuesta del servidor
   */
  siguienteCancion(canalId: string): Observable<any> {
    const url = `${this.apiUrl}/siguiente_cancion.php`;
    console.log('⏭️ POST Siguiente canción:', url, { canal: canalId });
    
    return this.http.post(url, { canal: canalId }, { withCredentials: false })
      .pipe(
        timeout(this.timeoutMs),
        map(response => {
          console.log('📥 Respuesta POST siguiente:', response);
          return response;
        }),
        catchError((error: HttpErrorResponse) => {
          console.error('❌ Error en siguienteCancion:', error);
          throw error;
        })
      );
  }
}