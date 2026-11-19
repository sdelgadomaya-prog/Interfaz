
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular';

import { addIcons } from 'ionicons';
import {
  arrowBackOutline,
  chatbubbleOutline,
  clipboardOutline
} from 'ionicons/icons';

// Estados posibles
type EstadoSolicitud =
  | 'pendiente'
  | 'recibida'
  | 'curso'
  | 'rechazada'
  | 'finalizada'
  | 'cancelada';

// Datos de cada solicitud
interface Solicitud {
  idSolicitud: number;
  idUsuario: number;
  nombre: string;
  foto: string;
  tipo: 'Préstamo' | 'Intercambio';
  bandeja: 'enviadas' | 'recibidas';
  estado: EstadoSolicitud;
  descripcion: string;
}

@Component({
  selector: 'app-mis-solicitudes',
  templateUrl: './mis-solicitudes.page.html',
  styleUrls: ['./mis-solicitudes.page.scss'],
  standalone: true,
  imports: [IonContent, IonIcon, RouterLink]
})
export class MisSolicitudesPage {

  // Pestaña y filtro seleccionados
  bandeja = 'recibidas';
  filtro = 'todas';

  private claveEstado = 'swapcloset-estado-v5-';

  // Solicitudes de demostración
  solicitudes: Solicitud[] = [

    {
      idSolicitud: 101,
      idUsuario: 1,
      nombre: 'Álvaro G.',
      foto: 'assets/icon/Alvaro.png',
      tipo: 'Préstamo',
      bandeja: 'enviadas',
      estado: 'pendiente',
      descripcion: 'Estás esperando la respuesta de Álvaro.'
    },

    {
      idSolicitud: 102,
      idUsuario: 2,
      nombre: 'Paula T.',
      foto: 'assets/icon/Paula.png',
      tipo: 'Préstamo',
      bandeja: 'enviadas',
      estado: 'finalizada',
      descripcion: 'Tu préstamo con Paula ha finalizado.'
    },

    {
      idSolicitud: 103,
      idUsuario: 3,
      nombre: 'Daniel C.',
      foto: 'assets/icon/Daniel.png',
      tipo: 'Intercambio',
      bandeja: 'recibidas',
      estado: 'recibida',
      descripcion: 'Daniel quiere realizar un intercambio contigo.'
    },

    {
      idSolicitud: 104,
      idUsuario: 4,
      nombre: 'Sergio L.',
      foto: 'assets/icon/Sergio.png',
      tipo: 'Intercambio',
      bandeja: 'enviadas',
      estado: 'finalizada',
      descripcion: 'Tu intercambio con Sergio ha finalizado.'
    }

  ];

  constructor() {
    addIcons({
      arrowBackOutline,
      chatbubbleOutline,
      clipboardOutline
    });
  }

  // Cargar estados al entrar
  ionViewWillEnter() {
    this.cargarSolicitudes();
  }

  // Cambiar entre enviadas y recibidas
  cambiarBandeja(bandeja: string) {
    this.bandeja = bandeja;
    this.filtro = 'todas';
  }

  // Cambiar filtro
  cambiarFiltro(filtro: string) {
    this.filtro = filtro;
  }

  // Recuperar estados guardados

  cargarSolicitudes() {

    const estadosValidos: EstadoSolicitud[] = [
      'pendiente',
      'recibida',
      'curso',
      'rechazada',
      'finalizada',
      'cancelada'
    ];

    this.solicitudes.forEach(solicitud => {

      const estado = localStorage.getItem(
        this.claveEstado + solicitud.idUsuario
      );

      if (estado && estadosValidos.includes(estado as EstadoSolicitud)) {
        solicitud.estado = estado as EstadoSolicitud;
      }

    });
  }


  // Filtrar solicitudes
  get solicitudesFiltradas(): Solicitud[] {

    return this.solicitudes.filter(solicitud => {

      const coincideBandeja =
        solicitud.bandeja === this.bandeja;

      const coincideEstado =
        this.filtro === 'todas' ||
        (
          this.filtro === 'pendientes' &&
          (
            solicitud.estado === 'pendiente' ||
            solicitud.estado === 'recibida'
          )
        ) ||
        (
          this.filtro === 'curso' &&
          solicitud.estado === 'curso'
        ) ||
        (
          this.filtro === 'finalizadas' &&
          solicitud.estado === 'finalizada'
        ) ||
        (
          this.filtro === 'otras' &&
          (
            solicitud.estado === 'rechazada' ||
            solicitud.estado === 'cancelada'
          )
        );

      return coincideBandeja && coincideEstado;
    });
  }

  // Texto del estado
  textoEstado(estado: EstadoSolicitud): string {

    switch (estado) {

      case 'pendiente':
      case 'recibida':
        return 'Pendiente';

      case 'curso':
        return 'En curso';

      case 'rechazada':
        return 'Rechazada';

      case 'cancelada':
        return 'Cancelada';

      case 'finalizada':
        return 'Finalizada';
    }
  }

  // Guardar estado
  guardarEstado(solicitud: Solicitud) {

    localStorage.setItem(
      this.claveEstado + solicitud.idSolicitud,
      solicitud.estado
    );
  }

  // Aceptar solicitud
  aceptarSolicitud(solicitud: Solicitud) {

    if (
      solicitud.bandeja !== 'recibidas' ||
      solicitud.estado !== 'recibida'
    ) {
      return;
    }

    solicitud.estado = 'curso';
    this.guardarEstado(solicitud);
  }

  // Rechazar solicitud
  rechazarSolicitud(solicitud: Solicitud) {

    if (
      solicitud.bandeja !== 'recibidas' ||
      solicitud.estado !== 'recibida'
    ) {
      return;
    }

    solicitud.estado = 'rechazada';
    this.guardarEstado(solicitud);
  }

  // Contar solicitudes recibidas pendientes
  get recibidasPendientes(): number {

    return this.solicitudes.filter(solicitud =>
      solicitud.bandeja === 'recibidas' &&
      solicitud.estado === 'recibida'
    ).length;
  }

}
