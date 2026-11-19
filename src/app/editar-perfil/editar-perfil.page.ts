import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { IonContent } from '@ionic/angular';

@Component({
  selector: 'app-editar-perfil',
  templateUrl: './editar-perfil.page.html',
  styleUrls: ['./editar-perfil.page.scss'],
  standalone: true,
  imports: [IonContent, RouterLink, FormsModule]
})
export class EditarPerfilPage {

  private router = inject(Router);

  nombre = 'Saul';
  apellidos = 'Delgado';
  ciudad = 'Sevilla, Andalucía';
  biografia = 'Me gusta la ropa deportiva y formal';
  talla = 'S';
  foto = 'assets/icon/perfil.jpg';
  errorFoto = '';
  modoOscuro = false;

  cargarTema() {
    this.modoOscuro =
      localStorage.getItem('modoOscuro') === 'true';
    this.aplicarTema();
  }

  //cambiar entre claro y oscuro
  cambiarTema() {
    this.modoOscuro = !this.modoOscuro;

    localStorage.setItem(
      'modoOscuro',
      String(this.modoOscuro)
    );

    this.aplicarTema();
  }

  //aplicar el tema a toda la aplicación
  aplicarTema() {
    document.documentElement.classList.toggle(
      'ion-palette-dark',
      this.modoOscuro
    );
  }

  fotoNoEncontrada() {
    // Utilizar la fotografía original si falla la guardada
    if (this.foto !== 'assets/icon/perfil.jpg') {
      this.foto = 'assets/icon/perfil.jpg';
    }
  }

  constructor() {
    this.cargarPerfil();
    this.cargarTema();
  }

  cargarPerfil() {
    const datos = localStorage.getItem('miPerfil');

    if (!datos) {
      return;
    }

    try {
      const perfil = JSON.parse(datos);

      this.nombre = perfil.nombre ?? this.nombre;
      this.apellidos = perfil.apellidos ?? this.apellidos;
      this.ciudad = perfil.ciudad ?? this.ciudad;
      this.biografia = perfil.biografia ?? this.biografia;
      this.talla = perfil.talla ?? this.talla;
      this.foto = perfil.foto || 'assets/icon/saul-perfil.jpg';


    } catch (error) {
      console.error('Error al cargar el perfil:', error);
    }
  }

  cambiarFoto(evento: Event) {
    const input = evento.target as HTMLInputElement;
    const archivo = input.files?.[0];
    if (!archivo) {
      return;
    }
    this.errorFoto = '';

    if (!archivo.type.startsWith('image/')) {
      this.errorFoto = 'Selecciona una imagen válida.';
      input.value = '';
      return;
    }

    if (archivo.size > 2 * 1024 * 1024) {
      this.errorFoto = 'La foto no puede superar los 2 MB.';
      input.value = '';
      return;
    }
    const lector = new FileReader();
    lector.onload = () => {
      if (typeof lector.result === 'string') {
        this.foto = lector.result;
      }
    };

    lector.onerror = () => {
      this.errorFoto = 'No se pudo cargar la fotografía.';
    };
    lector.readAsDataURL(archivo);
    input.value = '';
  }

  guardar() {
    const perfil = {
      nombre: this.nombre,
      apellidos: this.apellidos,
      ciudad: this.ciudad,
      biografia: this.biografia,
      talla: this.talla,
      foto: this.foto
    };
    try {
      localStorage.setItem(
        'miPerfil',
        JSON.stringify(perfil)
      );
      this.router.navigate(['/perfil']);
    } catch (error) {
      console.error('Error al guardar el perfil:', error);
      this.errorFoto =
        'No se pudieron guardar los cambios. Prueba con una imagen más pequeña.';
    }
  }
}

