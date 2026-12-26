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

  private ruta = inject(ActivatedRoute);
  private router = inject(Router);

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
    this.cargarMensajes();
    this.cargarEstado();

    this.resenaEnviada =
      localStorage.getItem('resena-enviada-' + this.id) === 'true';
  }

// Cargar los datos del usuario
  cargarConversacion(id: string) {

    if (!this.usuarios[id]) {
      this.router.navigateByUrl('/chats');
      return;
    }

    this.id = id;

    const usuario = this.usuarios[id];

    this.nombre = usuario.nombre;
    this.imagen = usuario.foto;
    this.tipoOperacion = usuario.tipo;

    this.cargarMensajes();
    this.cargarEstado();

    this.confirmarFinalizacion = false;
    this.confirmarCancelacion = false;

    this.resenaEnviada =
      localStorage.getItem('resena-enviada-' + this.id) === 'true';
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
    const clave = 'swapcloset-chat-v4-' + this.id;
    const datos = localStorage.getItem(clave);

    if (datos) {
      try {
        const guardados = JSON.parse(datos);

        if (Array.isArray(guardados)) {
          this.mensajes = guardados;
          return;
        }
      } catch (error) {
        console.error('Error al cargar mensajes:', error);
      }
    }
    this.mensajes = this.usuarios[this.id].mensajes.map(
      mensaje => ({ ...mensaje })
    );
  }

  //enviar un mensaje
  enviarMensaje() {
    const texto = this.mensaje.trim();
    if (!texto) {
      return;
    }
    this.mensajes.push({
      texto: texto,
      mio: true
    });

    localStorage.setItem(
      'swapcloset-chat-v4-' + this.id,
      JSON.stringify(this.mensajes)
    );
    this.mensaje = '';
  }

  // Cargar estado guardado
  cargarEstado() {

    const guardado = localStorage.getItem(
      this.claveEstado + this.id
    );

    const validos: Estado[] = [
      'pendiente',
      'recibida',
      'curso',
      'rechazada',
      'cancelada',
      'finalizada',
      'ninguno'
    ];

    if (guardado && validos.includes(guardado as Estado)) {
      this.estado = guardado as Estado;
    } else {
      this.estado = this.usuarios[this.id].estado;
    }

    if (this.estado === 'finalizada') {
      localStorage.setItem(
        'operacion-finalizada-' + this.id,
        'true'
      );
    }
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
  aceptarSolicitud() {
    if (this.estado !== 'recibida') {
      return;
    }
    this.estado = 'curso';
    this.guardarEstado();
  }

  //rechazar solicitud
  rechazarSolicitud() {
    if (this.estado !== 'recibida') {
      return;
    }
    this.estado = 'rechazada';
    this.guardarEstado();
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
    if (this.estado !== 'curso') {
      return;
    }
    this.estado = 'finalizada';
    this.confirmarFinalizacion = false;
    this.guardarEstado();

    localStorage.setItem(
      'operacion-finalizada-' + this.id,
      'true'
    );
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
    if (this.id !== '1' || this.estado !== 'pendiente') {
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
    if (this.id !== '1' || this.estado !== 'pendiente') {
      return;
    }
    this.estado = 'cancelada';
    this.guardarEstado();
    this.confirmarCancelacion = false;
  }
}
