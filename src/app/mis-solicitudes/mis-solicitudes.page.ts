import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular';
import { HttpClient } from '@angular/common/http';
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

  idPrenda: number | null;
  tituloPrenda: string;
  idFoto: number | null;

}

@Component({
  selector: 'app-mis-solicitudes',
  templateUrl: './mis-solicitudes.page.html',
  styleUrls: ['./mis-solicitudes.page.scss'],
  standalone: true,
  imports: [IonContent, IonIcon, RouterLink]
})
export class MisSolicitudesPage {
  private http = inject(HttpClient);
  private cd = inject(ChangeDetectorRef);
  private fotosCache = new Map<number, string>();
  private fotosEnCarga = new Set<number>();

  // Pestaña y filtro seleccionados
  bandeja = 'enviadas';
  filtro = 'todas';

  private claveEstado = 'swapcloset-estado-v5-';

  // Solicitudes de demostración
  // Solicitudes cargadas desde Spring Boot
  solicitudes: Solicitud[] = [];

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
    this.cargarSolicitudes();

  }

  // Cambiar filtro
  cambiarFiltro(filtro: string) {
    this.filtro = filtro;
  }

  // Recuperar estados guardados


  cargarSolicitudes() {

    const idUsuario = sessionStorage.getItem('idUsuario');
    const token = sessionStorage.getItem('token');

    if (!idUsuario || !token) {
      console.error('No hay una sesión iniciada');
      this.solicitudes = [];
      return;
    }

    const bandejaActual = this.bandeja as 'recibidas' | 'enviadas';

    this.http.get<any[]>('/api/v1/solicitudes', {
      params: {
        idUsuario: idUsuario,
        bandeja: bandejaActual
      },
      headers: {
        Authorization: `Bearer ${token}`
      }
    }).subscribe({

      next: (datos) => {

        console.log('SOLICITUDES REALES:', datos);

        const solicitudesNuevas: Solicitud[] = datos.map(s => {

          const estadoOriginal = String(s.estado ?? '').toLowerCase();

          let estado: EstadoSolicitud = 'pendiente';

          if (estadoOriginal === 'pendiente' ||
            estadoOriginal === 'recibida') {
            estado = bandejaActual === 'recibidas'
              ? 'recibida'
              : 'pendiente';


          } else if (
            estadoOriginal === 'aceptada' ||
            estadoOriginal === 'retrasada' ||
            estadoOriginal === 'curso'
          ) {
            estado = 'curso';

          } else if (estadoOriginal === 'rechazada') {
            estado = 'rechazada';

          } else if (estadoOriginal === 'finalizada') {
            estado = 'finalizada';

          } else if (estadoOriginal === 'cancelada') {
            estado = 'cancelada';
          }

          const tipo: 'Préstamo' | 'Intercambio' =
            String(s.tipoSolicitud ?? s.tipo ?? '')
              .toLowerCase()
              .includes('prest')
              ? 'Préstamo'
              : 'Intercambio';

          return {
            idSolicitud: Number(s.idSolicitud),

            idPrenda: s.idPrenda == null ? null : Number(s.idPrenda),
            tituloPrenda: s.tituloPrenda ?? '',
            idFoto: s.idFoto == null ? null : Number(s.idFoto),

            idUsuario: Number(
              s.idUsuarioOrigen ?? s.idUsuarioSolicitante ?? 0
            ),

            nombre: s.nombrePersona ?? 'Usuario de SwapCloset',

            foto: 'assets/icon/logo.png',
            tipo: tipo,
            bandeja: bandejaActual,
            estado: estado,

            descripcion: s.tituloPrenda
              ? `Solicitud de ${tipo.toLowerCase()} de «${s.tituloPrenda}».`
              : tipo === 'Préstamo'
                ? 'Solicitud de préstamo de una prenda.'
                : 'Solicitud de intercambio de prendas.'

          };

        });

        // Actualizar únicamente la bandeja consultada

        this.solicitudes = [
          ...this.solicitudes.filter(
            s => s.bandeja !== bandejaActual
          ),
          ...solicitudesNuevas
        ];

// Cargar fotografías reales
        this.cargarFotosSolicitudes(token);

        this.cd.detectChanges();

      },

      error: (error) => {
        console.error('Error al cargar solicitudes:', error);
        alert('No se han podido cargar las solicitudes.');
        this.cd.detectChanges();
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

  // Cambiar el estado de una solicitud en Spring Boot

  cambiarEstadoSolicitud(
    solicitud: Solicitud,
    nuevoEstado: 'Aceptada' | 'Rechazada' | 'Finalizada'
  ) {

    // Solo se pueden modificar las solicitudes recibidas
    if (solicitud.bandeja !== 'recibidas') {
      return;
    }

    // Finalizar solo cuando está en curso
    if (nuevoEstado === 'Finalizada' &&
      solicitud.estado !== 'curso') {
      return;
    }

    // Aceptar y rechazar solo cuando está pendiente
    if (nuevoEstado !== 'Finalizada' &&
      solicitud.estado !== 'recibida') {
      return;
    }

    const idUsuario = sessionStorage.getItem('idUsuario');
    const token = sessionStorage.getItem('token');

    if (!idUsuario || !token) {
      alert('Debes iniciar sesión');
      return;
    }

    this.http.patch(
      `/api/v1/solicitudes/${solicitud.idSolicitud}/estado`,
      { estado: nuevoEstado },
      {
        params: { idUsuario },
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    ).subscribe({

      next: () => {

        if (nuevoEstado === 'Aceptada') {
          solicitud.estado = 'curso';
        }

        if (nuevoEstado === 'Rechazada') {
          solicitud.estado = 'rechazada';
        }

        if (nuevoEstado === 'Finalizada') {
          solicitud.estado = 'finalizada';
        }

        this.cd.detectChanges();
      },

      error: (error) => {
        console.error('Error al cambiar estado:', error);
        alert('No se ha podido actualizar la solicitud');
        this.cd.detectChanges();
      }

    });
  }


  // Aceptar solicitud
  aceptarSolicitud(solicitud: Solicitud) {
    this.cambiarEstadoSolicitud(solicitud, 'Aceptada');
  }

  // Rechazar solicitud
  rechazarSolicitud(solicitud: Solicitud) {
    this.cambiarEstadoSolicitud(solicitud, 'Rechazada');
  }

  finalizarSolicitud(solicitud: Solicitud) {
    this.cambiarEstadoSolicitud(solicitud, 'Finalizada');
  }



  // Contar solicitudes recibidas pendientes
  get recibidasPendientes(): number {

    return this.solicitudes.filter(solicitud =>
      solicitud.bandeja === 'recibidas' &&
      solicitud.estado === 'recibida'
    ).length;
  }


  cancelarSolicitud(solicitud: Solicitud) {

    // Solo podemos cancelar nuestras solicitudes pendientes
    if (solicitud.bandeja !== 'enviadas' ||
      solicitud.estado !== 'pendiente') {
      return;
    }

    const idUsuario = sessionStorage.getItem('idUsuario');
    const token = sessionStorage.getItem('token');

    if (!idUsuario || !token) {
      alert('Debes iniciar sesión');
      return;
    }

    this.http.patch(
      `/api/v1/solicitudes/${solicitud.idSolicitud}/estado`,
      { estado: 'Cancelada' },
      {
        params: { idUsuario },
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    ).subscribe({
      next: () => {
        solicitud.estado = 'cancelada';
        this.cd.detectChanges();
      },
      error: (error) => {
        console.error('Error al cancelar:', error);
        alert('No se ha podido cancelar la solicitud');
      }
    });
  }


  private cargarFotosSolicitudes(token: string) {

    for (const solicitud of this.solicitudes) {

      const idFoto = solicitud.idFoto;

      if (idFoto == null) {
        continue;
      }

      // Si la imagen ya está cargada, reutilizarla
      const fotoGuardada = this.fotosCache.get(idFoto);

      if (fotoGuardada) {
        solicitud.foto = fotoGuardada;
        continue;
      }

      // Evitar descargar la misma foto varias veces
      if (this.fotosEnCarga.has(idFoto)) {
        continue;
      }

      this.fotosEnCarga.add(idFoto);

      this.http.get(
        `/api/v1/fotos/${idFoto}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          },
          responseType: 'blob'
        }
      ).subscribe({

        next: (imagen) => {

          const url = URL.createObjectURL(imagen);

          this.fotosCache.set(idFoto, url);
          this.fotosEnCarga.delete(idFoto);

          // Actualizar las tarjetas correspondientes
          for (const s of this.solicitudes) {
            if (s.idFoto === idFoto) {
              s.foto = url;
            }
          }

          this.cd.detectChanges();
        },

        error: (error) => {
          console.error('Error al cargar fotografía:', error);
          this.fotosEnCarga.delete(idFoto);
        }

      });
    }
  }

  ngOnDestroy() {
    for (const url of this.fotosCache.values()) {
      URL.revokeObjectURL(url);
    }

    this.fotosCache.clear();
  }

}
