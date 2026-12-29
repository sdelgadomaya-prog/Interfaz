import { Component, inject } from '@angular/core';

import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef } from '@angular/core';

import { FormsModule } from '@angular/forms';
import {
  ActivatedRoute,
  Router,
  RouterLink
} from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';

import {
  arrowBackOutline,
  searchOutline,
  chatbubbleOutline,
  addOutline,
  personOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-valorar',
  templateUrl: './valorar.page.html',
  styleUrls: ['./valorar.page.scss'],
  standalone: true,
  imports: [IonContent, IonIcon, RouterLink, FormsModule]
})
export class ValorarPage {

  private http = inject(HttpClient);
  private cd = inject(ChangeDetectorRef);

  enviando = false;

  private router = inject(Router);
  private ruta = inject(ActivatedRoute);
  usuarioId = '';
  puntuacion = 0;
  recomendaria = '';
  comentario = '';
  error = '';
  estrellas = [1, 2, 3, 4, 5];

  constructor() {
    addIcons({
      arrowBackOutline,
      searchOutline,
      chatbubbleOutline,
      addOutline,
      personOutline
    });
  }

  ionViewWillEnter() {
    this.usuarioId =
      this.ruta.snapshot.queryParamMap.get('usuario') || '';
    this.puntuacion = 0;
    this.recomendaria = '';
    this.comentario = '';
    this.error = '';
  }

  get rutaVolver(): string {
    return this.usuarioId
      ? '/conversacion/' + this.usuarioId
      : '/chats';
  }


  puntuar(estrella: number) {
    this.puntuacion = estrella;
    this.error = '';
  }

  cambiarPuntuacion(valor: string | number) {
    const numero = Number(valor);

    this.puntuacion = Number.isFinite(numero)
      ? Math.max(0, Math.min(5, numero))
      : 0;

    this.error = '';
  }

  estrellaActiva(estrella: number): boolean {
    return this.puntuacion >= estrella;
  }



  enviarResena() {

    if (this.enviando) {
      return;
    }

    // Este identificador corresponde a la solicitud
    const idSolicitud = Number(this.usuarioId);
    const idUsuario = sessionStorage.getItem('idUsuario');
    const token = sessionStorage.getItem('token');

    if (!idSolicitud || !idUsuario || !token) {
      this.error = 'Debes iniciar sesión para valorar.';
      return;
    }

    if (this.puntuacion < 1 || this.puntuacion > 5) {
      this.error = 'Selecciona una puntuación del 1 al 5.';
      return;
    }

    if (!this.recomendaria) {
      this.error = 'Indica si recomendarías al usuario.';
      return;
    }

    if (!this.comentario.trim()) {
      this.error = 'Cuéntanos cómo fue tu experiencia.';
      return;
    }

    // El backend guarda puntuación y comentario
    const datos = {
      puntuacion: this.puntuacion,
      comentario:
        this.comentario.trim() +
        '\nRecomendación: ' + this.recomendaria
    };

    this.error = '';
    this.enviando = true;

    this.http.post(
      `/api/v1/solicitudes/${idSolicitud}/valoraciones`,
      datos,
      {
        params: { idUsuario },
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    ).subscribe({

      next: (respuesta) => {

        console.log('Valoración guardada:', respuesta);

        this.enviando = false;

        // Recordar que este usuario ha valorado la solicitud
        localStorage.setItem(
          'resena-enviada-' + idUsuario + '-' + idSolicitud,
          'true'
        );

        this.router.navigate(['/resena-correcta'], {
          queryParams: { usuario: idSolicitud }
        });
      },

      error: (error) => {

        console.error('Error al guardar valoración:', error);

        this.enviando = false;

        this.error =
          error.error?.detail ||
          error.error?.message ||
          'No se ha podido guardar la valoración.';

        this.cd.detectChanges();
      }

    });
  }

}
