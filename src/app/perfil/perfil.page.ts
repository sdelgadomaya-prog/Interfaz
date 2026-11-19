import { Component } from '@angular/core';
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

@Component({
  selector: 'app-perfil',
  templateUrl: './perfil.page.html',
  styleUrls: ['./perfil.page.scss'],
  standalone: true,
  imports: [IonContent, IonIcon, RouterLink]
})
export class PerfilPage {

  apartado = 'closet';
  avisoDeposito = false;
  modoOscuro = false;

  cargarTema() {
    this.modoOscuro =
      localStorage.getItem('modoOscuro') === 'true';
    this.aplicarTema();
  }

  cambiarTema() {
    this.modoOscuro = !this.modoOscuro;
    localStorage.setItem(
      'modoOscuro',
      String(this.modoOscuro)
    );
    this.aplicarTema();
  }

  aplicarTema() {
    document.documentElement.classList.toggle(
      'ion-palette-dark',
      this.modoOscuro
    );
  }
  nombre = 'Saúl Delgado';
  apellidos = 'L.';
  ciudad = 'Sevilla, Andalucía';
  biografia = 'Me gusta la moda deportiva y formal. Disfruto descubriendo nuevos estilos e intercambiando prendas para darles una segunda vida.';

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

  resenas = [
    {
      nombre: 'Álvaro G.',
      comentario: 'Todo perfecto, muy buena experiencia.'
    },
    {
      nombre: 'Paula T.',
      comentario: 'La prenda estaba en muy buen estado.'
    },
    {
      nombre: 'Daniel C.',
      comentario: 'El intercambio fue rápido y sencillo.'
    }
  ];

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
  }


  cargarPerfil() {
    try {
      const datos = localStorage.getItem('miPerfil');
      if (!datos) {
        return;
      }

      const perfil = JSON.parse(datos);

      this.nombre = perfil.nombre || 'Mariana';
      this.apellidos = perfil.apellidos || 'L.';
      this.ciudad = perfil.ciudad || 'Sevilla, Andalucía';
      this.biografia = perfil.biografia || '';
    } catch (error) {
      console.error('Error al cargar el perfil:', error);
    }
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
}
