import { forkJoin } from 'rxjs';
import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';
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
  sendOutline,
  searchOutline,
  chatbubbleOutline,
  addOutline,
  personOutline,
  checkmarkCircleOutline,
  timeOutline,
  starOutline
} from 'ionicons/icons';

interface Mensaje {
  texto: string;
  mio: boolean;
}

type Estado =
  | 'pendiente'
  | 'recibida'
  | 'curso'
  | 'rechazada'
  | 'cancelada'
  | 'finalizada'
  | 'ninguno';

interface DatosChat {
  nombre: string;
  foto: string;
  tipo: 'prestamo' | 'intercambio';
  estado: Estado;
  mensajes: Mensaje[];
}

@Component({
  selector: 'app-conversacion',
  templateUrl: './conversacion.page.html',
  styleUrls: ['./conversacion.page.scss'],
  standalone: true,
  imports: [IonContent, IonIcon, RouterLink, FormsModule]
})
export class ConversacionPage {
  esPropietario = false;
  esSolicitante = false;
  private ruta = inject(ActivatedRoute);
  private router = inject(Router);

  private http = inject(HttpClient);
  private cd = inject(ChangeDetectorRef);


  id = '1';
  nombre = 'Álvaro G.';
  imagen = 'assets/icon/Alvaro.png';
  mensaje = '';
  mensajes: Mensaje[] = [];
  tipoOperacion: 'prestamo' | 'intercambio' = 'prestamo';
  estado: Estado = 'pendiente';
  confirmarFinalizacion = false;
  confirmarCancelacion = false;
  resenaEnviada = false;

  private readonly claveEstado = 'swapcloset-estado-v5-';

  // Usuarios y conversaciones
  usuarios: Record<string, DatosChat> = {

    '1': {
      nombre: 'Álvaro G.',
      foto: 'assets/icon/Alvaro.png',
      tipo: 'prestamo',
      estado: 'pendiente',
      mensajes: [
        { texto: '¡Hola Álvaro! ¿Sigue disponible la chaqueta?', mio: true },
        { texto: '¡Hola! Sí, todavía está disponible 😊', mio: false },
        { texto: '¿Podrías prestármela este fin de semana?', mio: true },
        { texto: 'Claro, mándame una solicitud.', mio: false },
        { texto: 'Perfecto, ya te he enviado la solicitud.', mio: true }
      ]
    },

    '2': {
      nombre: 'Paula T.',
      foto: 'assets/icon/Paula.png',
      tipo: 'prestamo',
      estado: 'finalizada',
      mensajes: [
        { texto: '¡Hola Paula! Me interesa tu vestido.', mio: true },
        { texto: '¡Hola! ¿Para qué día lo necesitas?', mio: false },
        { texto: 'Para este sábado.', mio: true },
        { texto: 'Genial, acabo de aceptar tu solicitud.', mio: false },
        { texto: 'Muchas gracias, lo cuidaré mucho.', mio: true },
        { texto: '¡Perfecto! 😊', mio: false },
        { texto: '¡Ya te he devuelto el vestido! Gracias.', mio: true },
        { texto: '¡Todo perfecto! Me alegro de que te gustara.', mio: false }
      ]
    },

    '3': {
      nombre: 'Daniel C.',
      foto: 'assets/icon/Daniel.png',
      tipo: 'intercambio',
      estado: 'recibida',
      mensajes: [
        { texto: '¡Hola! He visto tu sudadera azul.', mio: false },
        { texto: '¡Buenas Daniel! ¿Te interesa?', mio: true },
        { texto: 'Sí, me gustaría hacer un intercambio.', mio: false },
        { texto: '¿Qué prenda me ofrecerías?', mio: true },
        { texto: 'Una chaqueta que tengo en muy buen estado.', mio: false },
        { texto: 'Perfecto, envíame la solicitud y la reviso.', mio: true },
        { texto: '¡Listo! Ya te he enviado la solicitud.', mio: false }
      ]
    },

    '4': {
      nombre: 'Sergio L.',
      foto: 'assets/icon/Sergio.png',
      tipo: 'intercambio',
      estado: 'finalizada',
      mensajes: [
        { texto: '¡Hola Sergio! ¿Seguimos con el intercambio?', mio: true },
        { texto: 'Sí, tengo preparada la chaqueta.', mio: false },
        { texto: 'Perfecto, mañana nos vemos.', mio: true },
        { texto: '¡Nos vemos!', mio: false },
        { texto: 'Muchas gracias, todo ha ido genial.', mio: true },
        { texto: '¡Igualmente! Un placer 😊', mio: false }
      ]
    },

    '5': {
      nombre: 'Mateo J.',
      foto: 'assets/icon/Mateo.png',
      tipo: 'intercambio',
      estado: 'ninguno',
      mensajes: [
        { texto: 'Hola, he visto tu perfil.', mio: false },
        { texto: '¡Buenas! ¿Te interesa alguna prenda?', mio: true },
        { texto: 'Sí, la chaqueta deportiva gris.', mio: false },
        { texto: 'Está disponible, sin problema.', mio: true },
        { texto: '¡Genial! Voy a echarle otro vistazo.', mio: false }
      ]
    }

  };


  constructor() {
    addIcons({
      arrowBackOutline,
      sendOutline,
      searchOutline,
      chatbubbleOutline,
      addOutline,
      personOutline,
      checkmarkCircleOutline,
      timeOutline,
      starOutline
    });

    // Detectar el usuario de la URL
    this.ruta.paramMap.subscribe(parametros => {
      const id = parametros.get('id') || '1';
      this.cargarConversacion(id);
    });
  }

// Al entrar en el chat


  ionViewWillEnter() {

    const idSolicitud =
      this.ruta.snapshot.paramMap.get('id');

    if (!idSolicitud) {
      this.router.navigateByUrl('/mis-solicitudes');
      return;
    }

    this.cargarConversacion(idSolicitud);
    this.cargarMensajes();

    this.cargarEstado();

    const idUsuario = sessionStorage.getItem('idUsuario');

    this.resenaEnviada =
      localStorage.getItem(
        'resena-enviada-' + idUsuario + '-' + this.id
      ) === 'true';

  }



// Cargar los datos del usuario

  cargarConversacion(id: string) {

    // El ID ahora es el número de la solicitud
    this.id = id;

    // Datos provisionales hasta consultar Spring Boot
    this.nombre =
      this.ruta.snapshot.queryParamMap.get('nombre')
      || 'Usuario de SwapCloset';

    this.imagen = 'assets/icon/logo.png';

    // No mostramos los estados antiguos de prueba
    this.estado = 'ninguno';
    this.mensajes = [];

    this.confirmarFinalizacion = false;
    this.confirmarCancelacion = false;
    this.resenaEnviada = false;
  }





  //cambiar la foto si no se encuentra
  fotoNoEncontrada() {
    const fotos: Record<string, string> = {
      '1': 'assets/icon/Alvaro.png',
      '2': 'assets/icon/Paula.png',
      '3': 'assets/icon/Daniel.png',
      '4': 'assets/icon/Sergio.png',
      '5': 'assets/icon/Mateo.png'
    };
    this.imagen = fotos[this.id];
  }

  //cargar mensajes guardados

  cargarMensajes() {

    const idUsuario = sessionStorage.getItem('idUsuario');
    const idPerfil = Number(sessionStorage.getItem('idPerfil'));
    const token = sessionStorage.getItem('token');

    if (!idUsuario || !idPerfil || !token) {
      return;
    }

    this.http.get<any>(
      `/api/v1/solicitudes/${this.id}/mensajes`,
      {
        params: {
          idUsuario: idUsuario,
          page: '0',
          size: '100'
        },
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    ).subscribe({

      next: (respuesta) => {


        this.mensajes = respuesta.content
          .sort((a: any, b: any) => a.idMensaje - b.idMensaje)
          .map((m: any) => ({
            texto: m.contenido,
            mio: Number(m.idPerfilRemitente) === idPerfil
          }));


        this.cd.detectChanges();
      },

      error: (error) => {
        console.error('Error al cargar mensajes:', error);
      }

    });
  }


  //enviar un mensaje

  enviarMensaje() {

    const texto = this.mensaje.trim();
    const idUsuario = sessionStorage.getItem('idUsuario');
    const token = sessionStorage.getItem('token');

    if (!texto || !idUsuario || !token) {
      return;
    }

    this.http.post(
      `/api/v1/solicitudes/${this.id}/mensajes`,
      {
        contenido: texto
      },
      {
        params: {
          idUsuario: idUsuario
        },
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    ).subscribe({

      next: () => {

        // Vaciar el cuadro de texto
        this.mensaje = '';

        // Volver a consultar los mensajes reales
        this.cargarMensajes();
      },

      error: (error) => {
        console.error('Error al enviar mensaje:', error);
        alert('No se ha podido enviar el mensaje.');
      }

    });
  }


  // Cargar estado guardado

  cargarEstado() {

    const idUsuario = sessionStorage.getItem('idUsuario');
    const token = sessionStorage.getItem('token');

    if (!idUsuario || !token) {
      return;
    }

    this.estado = 'ninguno';
    this.esPropietario = false;
    this.esSolicitante = false;

    const headers = {
      Authorization: `Bearer ${token}`
    };

    forkJoin({
      recibidas: this.http.get<any[]>('/api/v1/solicitudes', {
        params: { idUsuario, bandeja: 'recibidas' },
        headers
      }),

      enviadas: this.http.get<any[]>('/api/v1/solicitudes', {
        params: { idUsuario, bandeja: 'enviadas' },
        headers
      })
    }).subscribe({

      next: ({ recibidas, enviadas }) => {

        const recibida = recibidas.find(
          s => Number(s.idSolicitud) === Number(this.id)
        );

        const enviada = enviadas.find(
          s => Number(s.idSolicitud) === Number(this.id)
        );

        const solicitud = recibida || enviada;

        if (!solicitud) {
          this.cd.detectChanges();
          return;
        }

        this.esPropietario = !!recibida;
        this.esSolicitante = !!enviada;

        this.tipoOperacion =
          solicitud.tipoSolicitud === 'Intercambio'
            ? 'intercambio'
            : 'prestamo';

        switch (solicitud.estado) {

          case 'Pendiente':
            this.estado = this.esPropietario
              ? 'recibida'
              : 'pendiente';
            break;

          case 'Aceptada':
          case 'Retrasada':
            this.estado = 'curso';
            break;

          case 'Rechazada':
            this.estado = 'rechazada';
            break;

          case 'Cancelada':
            this.estado = 'cancelada';
            break;

          case 'Finalizada':
            this.estado = 'finalizada';
            break;

          default:
            this.estado = 'ninguno';
        }

        this.cd.detectChanges();
      },

      error: (error) => {
        console.error('Error al consultar el estado:', error);
      }
    });
  }


  //guardar el estado
  guardarEstado() {
    localStorage.setItem(
      this.claveEstado + this.id,
      this.estado
    );
  }

  //nombre de la operación
  get nombreOperacion(): string {
    return this.tipoOperacion === 'prestamo'
      ? 'préstamo'
      : 'intercambio';
  }

  //comprobar estados
  get solicitudPendiente(): boolean {
    return this.estado === 'pendiente';
  }

  get solicitudRecibida(): boolean {
    return this.estado === 'recibida';
  }

  get solicitudRechazada(): boolean {
    return this.estado === 'rechazada';
  }

  get solicitudAceptada(): boolean {
    return this.estado === 'curso';
  }

  get operacionFinalizada(): boolean {
    return this.estado === 'finalizada';
  }

  get solicitudCancelada(): boolean {
    return this.estado === 'cancelada';
  }

  //aceptar solicitud


  cambiarEstadoSolicitud(
    nuevoEstado: 'Aceptada' | 'Rechazada' | 'Cancelada' | 'Finalizada'
  ) {

    // Comprobar si el usuario puede hacer esta acción
    if (nuevoEstado === 'Aceptada' || nuevoEstado === 'Rechazada') {
      if (!this.esPropietario || this.estado !== 'recibida') {
        return;
      }
    }

    if (nuevoEstado === 'Cancelada') {
      if (!this.esSolicitante || this.estado !== 'pendiente') {
        return;
      }
    }

    if (nuevoEstado === 'Finalizada') {
      if (!this.esPropietario || this.estado !== 'curso') {
        return;
      }
    }

    const idUsuario = sessionStorage.getItem('idUsuario');
    const token = sessionStorage.getItem('token');

    if (!idUsuario || !token) {
      alert('Debes iniciar sesión');
      return;
    }

    this.http.patch(
      `/api/v1/solicitudes/${this.id}/estado`,
      { estado: nuevoEstado },
      {
        params: { idUsuario },
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    ).subscribe({

      next: () => {
        this.confirmarFinalizacion = false;
        this.confirmarCancelacion = false;

        // Recuperar el estado actualizado de PostgreSQL
        this.cargarEstado();
      },

      error: (error) => {
        console.error('Error al cambiar estado:', error);
        alert('No se ha podido actualizar la solicitud');
      }
    });
  }


  aceptarSolicitud() {
    this.cambiarEstadoSolicitud('Aceptada');
  }

  rechazarSolicitud() {
    this.cambiarEstadoSolicitud('Rechazada');
  }


  //preparar finalización
  prepararFinalizacion() {
    this.confirmarFinalizacion = true;
  }

  //cancelar confirmación de finalización
  cancelarFinalizacion() {
    this.confirmarFinalizacion = false;
  }

  //finalizar operación

  finalizarOperacion() {
    this.cambiarEstadoSolicitud('Finalizada');
  }


  //abrir formulario de reseña
  valorarExperiencia() {
    if (!this.operacionFinalizada || this.resenaEnviada) {
      return;
    }

    this.router.navigate(['/valorar'], {
      queryParams: { usuario: this.id }
    });
  }

  //preparar cancelación

  prepararCancelacion() {
    if (!this.esSolicitante || this.estado !== 'pendiente') {
      return;
    }

    this.confirmarCancelacion = true;
  }


  //cerrar confirmación de cancelación
  cerrarCancelacion() {
    this.confirmarCancelacion = false;
  }

  //confirmar cancelación

  cancelarSolicitud() {
    this.cambiarEstadoSolicitud('Cancelada');
  }

}
