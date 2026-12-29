
import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { forkJoin } from 'rxjs';
import { RouterLink } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';

import {
  searchOutline,
  chatbubbleOutline,
  addOutline,
  personOutline,
  arrowBackOutline,
  clipboardOutline//lo importamos para el simbolo //
} from 'ionicons/icons';

type EstadoPrenda =
  | 'pendiente'
  | 'aceptada'
  | 'rechazada'
  | 'curso'
  | 'disponible';

interface Prenda {
  id: number;
  nombre: string;
  talla: string;
  imagen: string;
  operacion: 'prestamo' | 'intercambio';
  estado: EstadoPrenda;
  fecha: string;
  solicitante: string;
}


interface MiPrendaDTO {
  idPrenda: number;
  titulo: string;
  marca: string | null;
  talla: string | null;
  estado: string;
  categoria: string;
  propietaria: string;
  ciudad: string;
  permitePrestamo: boolean;
  permiteIntercambio: boolean;
  fechaPublicacion: string | null;
  idFoto: number | null;
}


interface SolicitudResumenDTO {
  idSolicitud: number;
  tipoSolicitud: string;
  estado: string;
  fechaCreacion: string;
  fechaRespuesta: string | null;
  fechaInicio: string | null;
  fechaFin: string | null;
  idPerfilOrigen: number;
  idPerfilDestino: number;
  nombrePersona: string;
}


@Component({
  selector: 'app-perfil',
  templateUrl: './perfil.page.html',
  styleUrls: ['./perfil.page.scss'],
  standalone: true,
  imports: [IonContent, IonIcon, RouterLink]
})
export class PerfilPage {

  private http = inject(HttpClient);
  private cd = inject(ChangeDetectorRef);
  foto = 'assets/icon/logo.png';
  apartado = 'closet';
  avisoDeposito = false;
  modoOscuro = false;
  estilosSeleccionados: string[] = [];
  misPrendas: MiPrendaDTO[] = [];
  cargandoMisPrendas = false;
  errorMisPrendas = '';
  fotosPrendas: Record<number, string> = {};
  solicitudesIntercambio = 0;
  solicitudesPrestamo = 0;
  cargandoEstadisticas = false;
  errorEstadisticas = false;
  solicitudesRecibidasReales: SolicitudResumenDTO[] = [];
  cargandoSolicitudes = false;
  procesandoSolicitud: number | null = null;
  errorSolicitudes = '';
  solicitudPorFinalizar: number | null = null;



  abrirConfirmacionFinalizar(idSolicitud: number) {
    this.solicitudPorFinalizar = idSolicitud;
  }

  confirmarFinalizacion() {
    const idSolicitud = this.solicitudPorFinalizar;

    if (idSolicitud === null) {
      return;
    }

    this.solicitudPorFinalizar = null;
    this.responderSolicitudReal(idSolicitud, 'Finalizada');
  }


  get solicitudesPendientesReales(): SolicitudResumenDTO[] {
    return this.solicitudesRecibidasReales.filter(
      solicitud =>
        solicitud.estado?.trim().toLowerCase() === 'pendiente'
    );
  }


  get prestamosActivosRecibidos(): SolicitudResumenDTO[] {
    return this.solicitudesRecibidasReales.filter(solicitud => {
      const tipo = (solicitud.tipoSolicitud || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim()
        .toLowerCase();

      const estado = (solicitud.estado || '')
        .trim()
        .toLowerCase();

      return tipo === 'prestamo' &&
        (estado === 'aceptada' || estado === 'retrasada');
    });
  }



  cargarTema() {
    this.modoOscuro =
      localStorage.getItem('modoOscuro') === 'true';
    this.aplicarTema();
  }

  fotoNoEncontrada() {
    this.foto = 'assets/icon/logo.png';
  }

  cambiarTema() {
    this.modoOscuro = !this.modoOscuro;
    localStorage.setItem(
      'modoOscuro',
      String(this.modoOscuro)
    );
    this.aplicarTema();
  }


  cargarFotoPrenda(
    idPrenda: number,
    idFoto: number,
    token: string
  ) {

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

        const urlAnterior = this.fotosPrendas[idPrenda];

        if (urlAnterior?.startsWith('blob:')) {
          URL.revokeObjectURL(urlAnterior);
        }

        this.fotosPrendas[idPrenda] =
          URL.createObjectURL(imagen);

        this.cd.detectChanges();
      },

      error: (error) => {

        console.error(
          'Error al cargar fotografía de prenda:',
          idPrenda,
          error
        );

        this.fotosPrendas[idPrenda] =
          'assets/icon/logo.png';

        this.cd.detectChanges();
      }

    });
  }

  liberarFotosPrendas() {
    Object.values(this.fotosPrendas).forEach(url => {
      if (url.startsWith('blob:')) {
        URL.revokeObjectURL(url);
      }
    });

    this.fotosPrendas = {};
  }


  aplicarTema() {
    document.documentElement.classList.toggle(
      'ion-palette-dark',
      this.modoOscuro
    );
  }
  nombre = '';
  apellidos = '';
  ciudad = '';
  biografia = '';
  tallaCamiseta = '';
  tallaPantalon = '';
  tallaZapatos = '';
  private readonly claveEstados = 'swapcloset_estados_v2';

  prendas: Prenda[] = [
    {
      id: 1,
      nombre: 'Chaleco de vestir gris',
      talla: 'M',
      imagen: 'assets/icon/chaleco.jpg',
      operacion: 'prestamo',
      estado: 'pendiente',
      fecha: '',
      solicitante: 'Álvaro G.'
    },
    {
      id: 2,
      nombre: 'Sudadera azul marino',
      talla: 'L',
      imagen: 'assets/icon/sudadera.jpg',
      operacion: 'intercambio',
      estado: 'curso',
      fecha: '18/11/2026',
      solicitante: ''
    },
    {
      id: 3,
      nombre: 'Chaqueta Vaquera',
      talla: 'S',
      imagen: 'assets/icon/chaqueta.jpg',
      operacion: 'prestamo',
      estado: 'curso',
      fecha: '30/11/2026',
      solicitante: ''
    },
    {
      id: 4,
      nombre: 'Chaqueta deportiva gris',
      talla: 'M',
      imagen: 'assets/icon/chaqueta-gris.jpg',
      operacion: 'intercambio',
      estado: 'disponible',
      fecha: '',
      solicitante: ''
    }
  ];


  resenas: {
    nombre: string;
    comentario: string;
    puntuacion: number;
  }[] = [];


  constructor() {
    addIcons({
      searchOutline,
      chatbubbleOutline,
      addOutline,
      personOutline,
      arrowBackOutline,
      clipboardOutline//para el icono de la solicitud//
    });

    this.cargarEstados();
  }



  ionViewWillEnter() {
    this.cargarPerfil();
    this.cargarEstados();
    this.cargarTema();
    this.cargarResenas();
    this.cargarEstilosSeleccionados();
    this.cargarMisPrendas();
    this.cargarEstadisticas();
    this.cargarSolicitudesRecibidas();
  }



  cargarMisPrendas() {

    const idPerfil =
      sessionStorage.getItem('idPerfil') ||
      localStorage.getItem('idPerfil');

    const token =
      sessionStorage.getItem('token') ||
      localStorage.getItem('token');

    this.cargandoMisPrendas = true;
    this.errorMisPrendas = '';

    if (!idPerfil || !token) {
      this.cargandoMisPrendas = false;
      this.errorMisPrendas = 'No se ha encontrado tu sesión.';
      this.cd.detectChanges();
      return;
    }

    this.http.get<MiPrendaDTO[]>(
      `/api/v1/prendas/mias/${idPerfil}`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    ).subscribe({

      next: (prendas) => {

        this.liberarFotosPrendas();

        // Mostrar TODAS las prendas que devuelve Spring Boot:
        // DISPONIBLE, PRESTADA y RESERVADA.
        this.misPrendas = prendas;

        this.cargandoMisPrendas = false;

        // Volver a cargar sus fotografías
        for (const prenda of this.misPrendas) {
          if (prenda.idFoto != null) {
            this.cargarFotoPrenda(
              prenda.idPrenda,
              prenda.idFoto,
              token
            );
          }
        }

        this.cd.detectChanges();
      },

      error: (error) => {

        console.error('Error al cargar mis prendas:', error);

        this.errorMisPrendas =
          'No se pudieron cargar tus prendas.';

        this.cargandoMisPrendas = false;
        this.cd.detectChanges();
      }
    });
  }




  cargarEstadisticas() {

    const idUsuario =
      sessionStorage.getItem('idUsuario') ||
      localStorage.getItem('idUsuario');

    const token =
      localStorage.getItem('token') ||
      sessionStorage.getItem('token');

    this.solicitudesIntercambio = 0;
    this.solicitudesPrestamo = 0;
    this.errorEstadisticas = false;

    if (!idUsuario || !token) {
      this.errorEstadisticas = true;
      return;
    }

    this.cargandoEstadisticas = true;

    const opciones = {
      headers: {
        Authorization: `Bearer ${token}`
      }
    };

    forkJoin({

      enviadas: this.http.get<SolicitudResumenDTO[]>(
        '/api/v1/solicitudes',
        {
          ...opciones,
          params: {
            idUsuario,
            bandeja: 'enviadas'
          }
        }
      ),

      recibidas: this.http.get<SolicitudResumenDTO[]>(
        '/api/v1/solicitudes',
        {
          ...opciones,
          params: {
            idUsuario,
            bandeja: 'recibidas'
          }
        }
      )

    }).subscribe({

      next: ({ enviadas, recibidas }) => {

        // Unir solicitudes sin contar dos veces el mismo ID
        const solicitudes = Array.from(
          new Map(
            [...enviadas, ...recibidas].map(s => [
              s.idSolicitud,
              s
            ])
          ).values()
        );

        // Normalizar los nombres de los tipos
        const normalizar = (tipo: string) =>
          (tipo || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase();

        this.solicitudesIntercambio =
          solicitudes.filter(s =>
            normalizar(s.tipoSolicitud) === 'intercambio'
          ).length;

        this.solicitudesPrestamo =
          solicitudes.filter(s =>
            normalizar(s.tipoSolicitud) === 'prestamo'
          ).length;

        this.cargandoEstadisticas = false;

        this.cd.detectChanges();
      },

      error: (error) => {

        console.error(
          'Error al cargar estadísticas:',
          error
        );

        this.errorEstadisticas = true;
        this.cargandoEstadisticas = false;

        this.cd.detectChanges();
      }

    });
  }


  cargarSolicitudesRecibidas() {

    const idUsuario =
      sessionStorage.getItem('idUsuario') ||
      localStorage.getItem('idUsuario');

    const token =
      localStorage.getItem('token') ||
      sessionStorage.getItem('token');

    this.solicitudesRecibidasReales = [];
    this.errorSolicitudes = '';

    if (!idUsuario || !token) {
      this.errorSolicitudes = 'Debes iniciar sesión.';
      return;
    }

    this.cargandoSolicitudes = true;

    this.http.get<SolicitudResumenDTO[]>(
      '/api/v1/solicitudes',
      {
        params: {
          idUsuario,
          bandeja: 'recibidas'
        },
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    ).subscribe({

      next: (datos) => {
        this.solicitudesRecibidasReales = datos;
        this.cargandoSolicitudes = false;
        this.cd.detectChanges();
      },

      error: (error) => {
        console.error('Error al cargar solicitudes:', error);
        this.errorSolicitudes =
          'No se pudieron cargar las solicitudes.';
        this.cargandoSolicitudes = false;
        this.cd.detectChanges();
      }

    });
  }



  responderSolicitudReal(
    idSolicitud: number,
    estado: 'Aceptada' | 'Rechazada' | 'Finalizada'
  ) {





    const idUsuario =
      sessionStorage.getItem('idUsuario') ||
      localStorage.getItem('idUsuario');

    const token =
      sessionStorage.getItem('token') ||
      localStorage.getItem('token');

    if (!idUsuario || !token || this.procesandoSolicitud !== null) {
      return;
    }

    this.procesandoSolicitud = idSolicitud;
    this.errorSolicitudes = '';

    this.http.patch(
      `/api/v1/solicitudes/${idSolicitud}/estado`,
      { estado },
      {
        params: { idUsuario },
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    ).subscribe({

      next: () => {
        this.procesandoSolicitud = null;

        // Actualizamos los datos después de responder.
        this.cargarSolicitudesRecibidas();
        this.cargarEstadisticas();
        this.cargarMisPrendas();

        this.cd.detectChanges();
      },

      error: (error) => {
        console.error('Error al responder solicitud:', error);

        this.errorSolicitudes =
          'No se pudo responder a la solicitud. Comprueba su estado y disponibilidad.';

        this.procesandoSolicitud = null;
        this.cd.detectChanges();
      }

    });
  }

  cargarPerfil() {

    const idUsuario =
      sessionStorage.getItem('idUsuario') ||
      localStorage.getItem('idUsuario');

    const token =
      localStorage.getItem('token') ||
      sessionStorage.getItem('token');

    console.log('ID del usuario:', idUsuario);
    console.log('¿Existe token?', !!token);

    if (!idUsuario || !token) {
      console.error('Falta el ID del usuario o el token');
      this.nombre = '';
      this.apellidos = '';
      this.ciudad = '';
      this.biografia = '';
      this.foto = 'assets/icon/logo.png';
      return;
    }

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

        console.log('Datos recibidos:', datos);

        this.nombre = [
          datos.nombre,
          datos.apellido1,
          datos.apellido2
        ].filter(Boolean).join(' ');

        this.apellidos = '';
        this.ciudad = datos.ciudad || '';
        this.biografia = datos.biografia || '';
        this.tallaCamiseta = datos.tallaCamiseta || '';
        this.tallaPantalon = datos.tallaPantalon || '';
        this.tallaZapatos = datos.tallaZapatos || '';

        this.cargarFotoPerfil(idUsuario, token);

        this.cd.detectChanges();
      },

      error: (error) => {

        console.error('Error al cargar perfil:', error);

        this.nombre = '';
        this.apellidos = '';
        this.ciudad = '';
        this.biografia = '';
        this.foto = 'assets/icon/logo.png';

        this.cd.detectChanges();
      }
    });
  }

  cargarEstilosSeleccionados() {

    const idUsuario =
      sessionStorage.getItem('idUsuario') ||
      localStorage.getItem('idUsuario');

    const token =
      localStorage.getItem('token') ||
      sessionStorage.getItem('token');

    if (!idUsuario || !token) {
      this.estilosSeleccionados = [];
      return;
    }

    this.http.get<{ estilos: string | null }>(
      `/api/v1/usuarios/${idUsuario}`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    ).subscribe({

      next: (datos) => {

        this.estilosSeleccionados = datos.estilos
          ? datos.estilos.split(',').map(e => e.trim()).filter(Boolean)
          : [];

        this.cd.detectChanges();
      },

      error: (error) => {

        console.error('Error al cargar estilos:', error);

        this.estilosSeleccionados = [];
        this.cd.detectChanges();
      }
    });
  }




  cargarEstados() {
    try {
      const datos = localStorage.getItem(this.claveEstados);

      if (!datos) {
        return;
      }

      const estados: Record<string, EstadoPrenda> =
        JSON.parse(datos);

      const validos: EstadoPrenda[] = [
        'pendiente',
        'aceptada',
        'rechazada',
        'curso',
        'disponible'
      ];

      this.prendas.forEach(prenda => {
        const estado = estados[String(prenda.id)];
        if (validos.includes(estado)) {
          prenda.estado = estado;
        }
      });
    } catch (error) {
      console.error('Error al cargar los estados:', error);
    }
  }

  guardarEstados() {
    const estados: Record<string, EstadoPrenda> = {};
    this.prendas.forEach(prenda => {
      estados[String(prenda.id)] = prenda.estado;
    });

    localStorage.setItem(
      this.claveEstados,
      JSON.stringify(estados)
    );
  }

  cambiarApartado(apartado: string) {
    this.apartado = apartado;
  }
  get solicitudesPendientes(): Prenda[] {
    return this.prendas.filter(
      prenda => prenda.estado === 'pendiente'
    );
  }

  aceptarSolicitud(id: number) {
    const prenda = this.prendas.find(p => p.id === id);
    if (!prenda || prenda.estado !== 'pendiente') {
      return;
    }
    prenda.estado = 'aceptada';
    this.guardarEstados();

    console.log(
      'Solicitud ACEPTADA:',
      prenda.nombre,
      prenda.estado
    );
  }

  rechazarSolicitud(id: number) {
    const prenda = this.prendas.find(p => p.id === id);
    if (!prenda || prenda.estado !== 'pendiente') {
      return;
    }
    prenda.estado = 'rechazada';
    this.guardarEstados();

    console.log(
      'Solicitud RECHAZADA:',
      prenda.nombre,
      prenda.estado
    );
  }

  nombreOperacion(tipo: string): string {
    return tipo === 'prestamo'
      ? 'Préstamo'
      : 'Intercambio';
  }

  textoEstado(prenda: Prenda): string {
    if (prenda.estado === 'pendiente') {
      return 'Solicitud pendiente';
    }

    if (prenda.estado === 'rechazada') {
      return 'Solicitud rechazada';
    }

    if (prenda.estado === 'aceptada') {
      return 'Solicitud aceptada';
    }

    if (prenda.estado === 'curso') {
      return this.nombreOperacion(prenda.operacion)
        + ' en curso';
    }

    return 'Disponible';
  }

  colorEstado(prenda: Prenda): string {
    if (prenda.estado === 'rechazada') {
      return 'rechazada';
    }

    if (prenda.estado === 'pendiente') {
      return 'pendiente';
    }

    if (
      prenda.estado === 'aceptada' ||
      prenda.estado === 'curso'
    ) {
      return 'curso';
    }
    return 'disponible';
  }

  cargarResenas() {

    const idPerfil = sessionStorage.getItem('idPerfil');
    const token = sessionStorage.getItem('token');

    if (!idPerfil || !token) {
      this.resenas = [];
      return;
    }

    this.http.get<any[]>(
      `/api/v1/solicitudes/valoraciones/perfil/${idPerfil}`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    ).subscribe({

      next: (datos) => {

        this.resenas = datos.map(valoracion => ({
          nombre: valoracion.nombreAutor,
          comentario: valoracion.comentario,
          puntuacion: valoracion.puntuacion
        }));

        this.cd.detectChanges();
      },

      error: (error) => {
        console.error('Error al cargar reseñas:', error);
        this.resenas = [];
        this.cd.detectChanges();
      }
    });
  }


  get mediaResenas(): string {

    if (this.resenas.length === 0) {
      return '0';
    }

    let total = 0;

    for (const resena of this.resenas) {
      total += resena.puntuacion;
    }

    const media = total / this.resenas.length;

    return media.toFixed(1).replace('.', ',');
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

        console.log('Foto descargada correctamente');

        this.foto = URL.createObjectURL(imagen);

        this.cd.detectChanges();
      },

      error: (error) => {

        console.error('Error al descargar foto:', error);

        this.foto = 'assets/icon/logo.png';

        this.cd.detectChanges();
      }
    });
  }

}
