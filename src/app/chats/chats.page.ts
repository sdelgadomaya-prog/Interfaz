
import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular';
import { HttpClient } from '@angular/common/http';
import { addIcons } from 'ionicons';

import {
  searchOutline,
  chatbubbleOutline,
  addOutline,
  personOutline,
  chevronForwardOutline
} from 'ionicons/icons';

interface Chat {
  id: number;
  nombre: string;
  ciudad: string;
  foto: string;
  ultimo: string;
  estado: string;
}

@Component({
  selector: 'app-chats',
  templateUrl: './chats.page.html',
  styleUrls: ['./chats.page.scss'],
  standalone: true,
  imports: [IonContent, IonIcon, RouterLink]
})
export class ChatsPage {

  private http = inject(HttpClient);
  private cd = inject(ChangeDetectorRef);

  // Ahora las conversaciones vienen de PostgreSQL
  usuarios: Chat[] = [];

  constructor() {
    addIcons({
      searchOutline,
      chatbubbleOutline,
      addOutline,
      personOutline,
      chevronForwardOutline
    });
  }

  // Cada vez que entramos en Chats
  ionViewWillEnter() {

    this.usuarios = [];

    this.cargarSolicitudes('recibidas');
    this.cargarSolicitudes('enviadas');
  }

  // Consultar las solicitudes del usuario
  cargarSolicitudes(bandeja: 'recibidas' | 'enviadas') {

    const idUsuario = sessionStorage.getItem('idUsuario');
    const token = sessionStorage.getItem('token');

    if (!idUsuario || !token) {
      return;
    }

    this.http.get<any[]>(
      '/api/v1/solicitudes',
      {
        params: {
          idUsuario: idUsuario,
          bandeja: bandeja
        },
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    ).subscribe({

      next: (solicitudes) => {

        for (const solicitud of solicitudes) {

          const idSolicitud = Number(solicitud.idSolicitud);

          // Evitar conversaciones duplicadas
          if (this.usuarios.some(u => u.id === idSolicitud)) {
            continue;
          }

          const tipo = solicitud.tipoSolicitud === 'Prestamo'
            ? 'Préstamo'
            : 'Intercambio';

          const chat: Chat = {
            id: idSolicitud,
            nombre: solicitud.nombrePersona || 'Usuario de SwapCloset',
            ciudad: tipo,
            foto: 'assets/icon/logo.png',
            ultimo: 'Sin mensajes todavía',
            estado: this.obtenerEstado(solicitud.estado, bandeja)
          };

          this.usuarios.push(chat);

          // Consultar el último mensaje real
          this.cargarUltimoMensaje(idSolicitud);
        }

        // Las solicitudes más recientes primero
        this.usuarios.sort((a, b) => b.id - a.id);

        this.cd.detectChanges();
      },

      error: (error) => {
        console.error('Error al cargar conversaciones:', error);
      }
    });
  }

  // Mostrar el estado de cada solicitud
  obtenerEstado(estado: string, bandeja: string): string {

    if (estado === 'Pendiente') {
      return bandeja === 'recibidas'
        ? 'Solicitud recibida'
        : 'Solicitud pendiente';
    }

    if (estado === 'Aceptada' || estado === 'Retrasada') {
      return 'Operación en curso';
    }

    if (estado === 'Finalizada') {
      return 'Operación finalizada';
    }

    if (estado === 'Rechazada') {
      return 'Solicitud rechazada';
    }

    if (estado === 'Cancelada') {
      return 'Solicitud cancelada';
    }

    return estado;
  }

  // Recuperar el último mensaje desde PostgreSQL
  cargarUltimoMensaje(idSolicitud: number) {

    const idUsuario = sessionStorage.getItem('idUsuario');
    const token = sessionStorage.getItem('token');

    if (!idUsuario || !token) {
      return;
    }

    this.http.get<any>(
      `/api/v1/solicitudes/${idSolicitud}/mensajes`,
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

        const mensajes = respuesta.content || [];

        if (mensajes.length === 0) {
          return;
        }

        mensajes.sort(
          (a: any, b: any) => a.idMensaje - b.idMensaje
        );

        const ultimo = mensajes[mensajes.length - 1];

        const chat = this.usuarios.find(
          usuario => usuario.id === idSolicitud
        );

        if (chat) {
          chat.ultimo = ultimo.contenido;
          this.cd.detectChanges();
        }
      },

      error: (error) => {
        console.error('Error al cargar último mensaje:', error);
      }
    });
  }

  get chatsConMensajes(): Chat[] {
    return this.usuarios.filter(
      usuario => usuario.ultimo !== 'Sin mensajes todavía'
    );
  }

}
