import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';

import {
  searchOutline,
  chatbubbleOutline,
  addOutline,
  personOutline,
  chevronForwardOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-chats',
  templateUrl: './chats.page.html',
  styleUrls: ['./chats.page.scss'],
  standalone: true,
  imports: [IonContent, IonIcon, RouterLink]
})
export class ChatsPage {

  usuarios = [
    {
      id: 1,
      nombre: 'Álvaro G.',
      ciudad: 'Madrid, Madrid',
      foto: 'assets/icon/Alvaro.png',
      ultimo: 'Te he enviado una solicitud',
      estado: 'Solicitud pendiente'
    },
    {
      id: 2,
      nombre: 'Paula T.',
      ciudad: 'Bilbao, Vizcaya',
      foto: 'assets/icon/Paula.png',
      ultimo: '¡Perfecto! Te aviso para devolverlo',
      estado: 'Operación finalizada'
    },
    {
      id: 3,
      nombre: 'Daniel C.',
      ciudad: 'Valladolid, Valladolid',
      foto: 'assets/icon/Daniel.png',
      ultimo: 'Gracias de todas formas',
      estado: 'Solicitud recibida'
    },
    {
      id: 4,
      nombre: 'Sergio L.',
      ciudad: 'Zaragoza, Zaragoza',
      foto: 'assets/icon/Sergio.png',
      ultimo: '¡El intercambio ha ido genial!',
      estado: 'Operación finalizada'
    },
    {
      id: 5,
      nombre: 'Mateo J.',
      ciudad: 'Murcia, Murcia',
      foto: 'assets/icon/Mateo.png',
      ultimo: 'Voy a echarle otro vistazo',
      estado: 'Sin solicitud'
    }
  ];

  constructor() {
    addIcons({
      searchOutline,
      chatbubbleOutline,
      addOutline,
      personOutline,
      chevronForwardOutline
    });
  }

  // Actualizar conversaciones al entrar
  ionViewWillEnter() {

    this.usuarios.forEach(usuario => {

      // Recuperar estado
      const estado = localStorage.getItem(
        'swapcloset-estado-v5-' + usuario.id
      );

      if (estado === 'pendiente') {
        usuario.estado = 'Solicitud pendiente';
      } else if (estado === 'recibida') {
        usuario.estado = 'Solicitud recibida';
      } else if (estado === 'curso') {
        usuario.estado = 'Operación en curso';
      } else if (estado === 'rechazada') {
        usuario.estado = 'Solicitud rechazada';
      } else if (estado === 'cancelada') {
        usuario.estado = 'Solicitud cancelada';
      } else if (estado === 'finalizada') {
        usuario.estado = 'Operación finalizada';
      } else if (estado === 'ninguno') {
        usuario.estado = 'Sin solicitud';
      }

      // Recuperar último mensaje
      const guardados = localStorage.getItem(
        'swapcloset-chat-v4-' + usuario.id
      );

      if (guardados) {
        try {
          const mensajes = JSON.parse(guardados);

          if (Array.isArray(mensajes) && mensajes.length > 0) {
            usuario.ultimo =
              mensajes[mensajes.length - 1].texto;
          }
        } catch {
          console.log('No se han podido cargar los mensajes');
        }
      }
    });
  }
}
