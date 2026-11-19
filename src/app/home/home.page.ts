import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';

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

  iniciarSesion() {

    this.error = '';

    if (!this.correo.trim().includes('@')) {
      this.error = 'El correo debe contener @';
      return;
    }

    if (!this.contrasena.trim()) {
      this.error = 'Introduce tu contraseña';
      return;
    }

    this.router.navigate(['/principal']);
  }
  // Comprobamos el inicio de sesión
  /*iniciarSesion() {

    this.error = '';

    const correoIntroducido =
      this.correo.trim().toLowerCase();

    // Recuperamos el perfil de demostración
    const perfilGuardado = localStorage.getItem(
      'swapcloset-admin-perfil'
    );

    let correoAdmin = 'admin@swapcloset.demo';

    if (perfilGuardado) {
      const perfil = JSON.parse(perfilGuardado);

      correoAdmin = perfil.correo || correoAdmin;
    }

    // Contraseña de demostración del administrador
    const claveAdmin =
      localStorage.getItem('swapcloset-admin-clave-demo')
      || 'demo123';

    // ACCESO ADMINISTRADOR
    if (correoIntroducido === correoAdmin &&
      this.contrasena === claveAdmin) {

      localStorage.setItem(
        'swapcloset-rol-demo',
        'ADMIN'
      );

      this.router.navigateByUrl('/administrador', {
        replaceUrl: true
      });

    }

    // ACCESO USUARIO NORMAL
    else if (
      correoIntroducido === 'usuario@swapcloset.demo' &&
      this.contrasena === 'demo123'
    ) {

      localStorage.setItem(
        'swapcloset-rol-demo',
        'USUARIO'
      );

      this.router.navigateByUrl('/principal', {
        replaceUrl: true
      });

    }

    // ERROR
    else {
      this.error = 'Correo o contraseña incorrectos';
    }
  }*/
}

