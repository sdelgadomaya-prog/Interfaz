import { Component, inject } from '@angular/core';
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
    this.puntuacion = estrella * 2;
    this.error = '';
  }

  cambiarPuntuacion(valor: string | number) {
    const numero = Number(valor);
    this.puntuacion = Number.isFinite(numero)
      ? Math.max(0, Math.min(10, numero))
      : 0;
    this.error = '';
  }

  estrellaActiva(estrella: number): boolean {
    return this.puntuacion > (estrella - 1) * 2;
  }

  enviarResena() {
    if (!this.usuarioId) {
      this.error = 'No se ha identificado al usuario.';
      return;
    }

    const operacion = localStorage.getItem(
      'operacion-finalizada-' + this.usuarioId
    );

    if (operacion !== 'true') {
      this.error = 'Primero debes finalizar la operación.';
      return;
    }

    const clave =
      'resena-enviada-' + this.usuarioId;

    if (localStorage.getItem(clave) === 'true') {
      this.error = 'Ya has valorado esta experiencia.';
      return;
    }

    if (!Number.isInteger(this.puntuacion) ||
      this.puntuacion < 1 ||
      this.puntuacion > 10) {
      this.error = 'Selecciona una puntuación del 1 al 10.';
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

    const resena = {
      id: Date.now(),
      usuarioId: this.usuarioId,
      puntuacion: this.puntuacion,
      recomendaria: this.recomendaria,
      comentario: this.comentario.trim(),
      fecha: new Date().toISOString()
    };
    let resenas: any[] = [];
    try {
      const anteriores = localStorage.getItem(
        'valoracionesEnviadas'
      );

      if (anteriores) {
        const datos = JSON.parse(anteriores);
        if (Array.isArray(datos)) {
          resenas = datos;
        }
      }
    } catch (error) {
      console.error('Error al cargar las reseñas:', error);
    }
    resenas.push(resena);
    localStorage.setItem(
      'valoracionesEnviadas',
      JSON.stringify(resenas)
    );
    localStorage.setItem(clave, 'true');
    this.router.navigate(['/resena-correcta'], {
      queryParams: { usuario: this.usuarioId }
    });
  }
}
