import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private apiUrl = 'https://karaoke.mundiamarillas.com/api';

  constructor(private http: HttpClient) {}

  login(usuario: string, contrasena: string): Observable<string> {
    const body = new URLSearchParams();
    body.set('usuario', usuario);
    body.set('contrasena', contrasena);

    return this.http.post(`${this.apiUrl}/login.php`, body.toString(), {
      headers: new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' }),
      responseType: 'text'
    });
  }
}