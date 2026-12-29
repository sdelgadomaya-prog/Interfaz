import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { IonContent } from '@ionic/angular';
import { HttpClient } from '@angular/common/http';
import { of, switchMap } from 'rxjs';

@Component({
  selector: 'app-editar-perfil',
  templateUrl: './editar-perfil.page.html',
  styleUrls: ['./editar-perfil.page.scss'],
  standalone: true,
  imports: [IonContent, RouterLink, FormsModule]
})
export class EditarPerfilPage implements OnInit {

  private router = inject(Router);
  private http = inject(HttpClient);
  private cd = inject(ChangeDetectorRef);
  archivoSeleccionado: File | null = null;
  guardando = false;

  nombre = '';
  apellidos = '';
  ciudad = '';
  biografia = '';
  talla = 'S';
  foto = 'assets/icon/logo.png';
  errorFoto = '';
  tallaPantalon: string | null = null;
  tallaZapatos: string | null = null;
  modoOscuro = false;


  tallasPantalon = Array.from(
    { length: 17 },
    (_, i) => String(34 + i)
  );

  tallasZapatos = Array.from(
    { length: 12 },
    (_, i) => String(35 + i)
  );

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
    this.foto = 'assets/icon/logo.png';

  }


  constructor() {
    this.cargarTema();
  }

  ngOnInit() {
    console.log('Se ha abierto Editar Perfil');
    this.cargarPerfil();
  }




  cargarPerfil() {

    const idUsuario =
      sessionStorage.getItem('idUsuario') ||
      localStorage.getItem('idUsuario');

    const token =
      localStorage.getItem('token') ||
      sessionStorage.getItem('token');

    if (!idUsuario || !token) {
      this.errorFoto = 'No se ha encontrado la sesión del usuario.';
      console.error('Falta el ID o el token');
      return;
    }

    this.nombre = '';
    this.apellidos = '';
    this.ciudad = '';
    this.biografia = '';
    this.archivoSeleccionado = null;
    this.errorFoto = '';

    this.http.get<any>(
      '/api/v1/usuarios/me/datos',
      {
        params: { idUsuario },
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    ).subscribe({

      next: (datos) => {

        console.log('Datos cargados para editar:', datos);

        this.nombre = datos.nombre || '';

        this.apellidos = [
          datos.apellido1,
          datos.apellido2
        ].filter(Boolean).join(' ');

        this.ciudad = datos.ciudad || '';
        this.biografia = datos.biografia || '';

        this.talla = datos.tallaCamiseta || 'S';
        this.tallaPantalon = datos.tallaPantalon || null;
        this.tallaZapatos = datos.tallaZapatos || null;

        this.cargarFotoPerfil(idUsuario, token);
        // Actualizar los campos de la pantalla
        this.cd.detectChanges();
      },

      error: (error) => {
        console.error('Error al cargar los datos:', error);

        this.errorFoto =
          `No se pudieron cargar los datos. Error HTTP: ${error.status}`;
      }
    });
  }



  cargarFotoPerfil(idUsuario: string, token: string) {

    this.http.get(
      `/api/v1/usuarios/${idUsuario}/foto`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        },
        responseType: 'blob'
      }
    ).subscribe({

      next: (imagen) => {

        const lector = new FileReader();

        lector.onload = () => {

          if (typeof lector.result === 'string'
            && !this.archivoSeleccionado) {

            this.foto = lector.result;
            this.cd.detectChanges();
          }
        };

        lector.readAsDataURL(imagen);
      },

      error: (error) => {

        console.error('Error al cargar foto:', error);

        this.foto = 'assets/icon/logo.png';
        this.cd.detectChanges();
      }

    });
  }



  cambiarFoto(evento: Event) {

    const input = evento.target as HTMLInputElement;
    const archivo = input.files?.[0];

    if (!archivo) {
      return;
    }

    this.errorFoto = '';

    // Solo permitir JPG, PNG y WEBP
    if (
      archivo.type !== 'image/jpeg' &&
      archivo.type !== 'image/png' &&
      archivo.type !== 'image/webp'
    ) {
      this.errorFoto = 'Selecciona una imagen JPG, PNG o WEBP.';
      input.value = '';
      return;
    }

    // Tamaño máximo de 5 MB
    if (archivo.size > 5 * 1024 * 1024) {
      this.errorFoto = 'La fotografía no puede superar 5 MB.';
      input.value = '';
      return;
    }

    // Guardar el archivo para enviarlo a Spring Boot
    this.archivoSeleccionado = archivo;

    // Mostrar una vista previa
    const lector = new FileReader();

    lector.onload = () => {
      if (typeof lector.result === 'string') {
        this.foto = lector.result;
        this.cd.detectChanges();
      }
    };

    lector.readAsDataURL(archivo);

    input.value = '';
  }



  guardar() {

    if (this.guardando) {
      return;
    }

    const idUsuario =
      sessionStorage.getItem('idUsuario') ||
      localStorage.getItem('idUsuario');
    const token = sessionStorage.getItem('token');

    if (!idUsuario || !token) {
      this.errorFoto = 'Debes iniciar sesión.';
      return;
    }

    const apellidos = this.apellidos.trim().split(/\s+/);

    const apellido1 = apellidos.shift() || '';
    const apellido2 = apellidos.join(' ');

    if (
      !this.nombre.trim() ||
      !apellido1 ||
      !this.ciudad.trim() ||
      !this.biografia.trim()
    ) {
      this.errorFoto = 'Completa todos los campos obligatorios.';
      return;
    }


    const datos = {
      nombre: this.nombre.trim(),
      apellido1,
      apellido2,
      ciudad: this.ciudad.trim(),
      biografia: this.biografia.trim(),
      tallaCamiseta: this.talla,
      tallaPantalon: this.tallaPantalon,
      tallaZapatos: this.tallaZapatos
    };


    const headers = {
      Authorization: `Bearer ${token}`
    };

    this.guardando = true;
    this.errorFoto = '';

    // Primero guardar los datos del perfil
    this.http.put('/api/v1/usuarios/me', datos, {
      params: { idUsuario },
      headers
    }).pipe(

      // Después subir la fotografía si se ha cambiado
      switchMap(() => {

        if (!this.archivoSeleccionado) {
          return of(null);
        }

        const formulario = new FormData();

        formulario.append(
          'archivo',
          this.archivoSeleccionado
        );

        return this.http.post(
          '/api/v1/usuarios/me/foto',
          formulario,
          {
            params: { idUsuario },
            headers
          }
        );
      })

    ).subscribe({

      next: () => {
        this.guardando = false;
        this.router.navigate(['/perfil']);
      },

      error: (error) => {
        this.guardando = false;

        console.error('Error al guardar perfil:', error);

        this.errorFoto =
          error.error?.detail ||
          'No se pudieron guardar todos los cambios.';
      }
    });
  }

}

