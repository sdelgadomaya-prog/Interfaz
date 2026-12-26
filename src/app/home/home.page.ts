
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [IonContent, RouterLink, FormsModule]
})
export class HomePage {

  correo = '';
  contrasena = '';
  error = '';

  private router = inject(Router);
  private http = inject(HttpClient);

  // Iniciar sesión con el backend
  iniciarSesion() {

    this.error = '';

    if (!this.correo.trim() || !this.contrasena.trim()) {
      this.error = 'Introduce tu correo y contraseña';
      return;
    }

    const datos = {
      email: this.correo.trim(),
      contrasena: this.contrasena
    };

    this.http.post<{
      token: string;
      tipo: string;
      duracionSegundos: number;
      idPerfil: number;
      idUsuario: number;
    }>('/api/v1/auth/login', datos).subscribe({

      next: (respuesta) => {

        // Guardar el token
        sessionStorage.setItem('token', respuesta.token);

        // Guardar el perfil del usuario
        sessionStorage.setItem('idPerfil', String(respuesta.idPerfil));


        // Guardar el ID del usuario
        sessionStorage.setItem('idUsuario', String(respuesta.idUsuario));

        // Entrar en Principal
        this.router.navigateByUrl('/principal');
      },

      error: () => {
        this.error = 'Correo o contraseña incorrectos, o no se ha podido conectar';
      }

    });
  }
}
