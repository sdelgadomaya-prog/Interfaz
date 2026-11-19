import { Component } from '@angular/core';
import { IonContent, IonIcon } from '@ionic/angular';
import { RouterLink } from '@angular/router';
import { addIcons } from 'ionicons';

import {
  searchOutline,
  chatbubbleOutline,
  personOutline,
  addOutline,
  notificationsOutline,
  closeOutline,
  starOutline,
  timeOutline,
  heartOutline,
  heart
} from 'ionicons/icons';

interface Aviso {
  id: number;
  titulo: string;
  descripcion: string;
  ruta: string;
  icono: string;
}

@Component({
  selector: 'app-principal',
  templateUrl: './principal.page.html',
  styleUrls: ['./principal.page.scss'],
  standalone: true,
  imports: [IonContent, IonIcon, RouterLink]
})
export class PrincipalPage {

  categorias = [
    'Todo',
    'Casual',
    'Formal',
    'Vintage',
    'Sport'
  ];

  tallas = ['S', 'L', 'M'];
  ciudades = ['Sevilla', 'Jaén', 'Cádiz', 'Málaga'];
  categoriaSeleccionada = 'Todo';
  tallaSeleccionada = '';
  ciudadSeleccionada = '';
  mostrarCiudades = false;
  busqueda = '';


  usuariosAfines = [
    {
      id: 1,
      nombre: 'Álvaro G.',
      ciudad: 'Madrid',
      foto: 'assets/icon/Alvaro.png',
      estilos: ['Casual', 'Vintage']
    },
    {
      id: 2,
      nombre: 'Paula T.',
      ciudad: 'Sevilla',
      foto: 'assets/icon/Paula.png',
      estilos: ['Formal', 'Casual']
    },
    {
      id: 3,
      nombre: 'Daniel C.',
      ciudad: 'Cádiz',
      foto: 'assets/icon/Daniel.png',
      estilos: ['Sport', 'Casual']
    }
  ];

  prendas = [
    {
      id: 1,
      nombre: 'Pantalón vaquero / Jeans',
      tipo: 'Préstamo',
      talla: 'S',
      categoria: 'Casual',
      ciudad: 'Málaga',
      imagen: 'assets/icon/pantalon-vaquero.jpg'
    },
    {
      id: 2,
      nombre: 'Gabardina clásica',
      tipo: 'Préstamo',
      talla: 'L',
      categoria: 'Formal',
      ciudad: 'Sevilla',
      imagen: 'assets/icon/gabardina.jpg'
    },
    {
      id: 3,
      nombre: 'Chaqueta Vaquera',
      tipo: 'Préstamo',
      talla: 'M',
      categoria: 'Vintage',
      ciudad: 'Cádiz',
      imagen: 'assets/icon/chaqueta.jpg'
    },
    {
      id: 4,
      nombre: 'Sudadera azul marino',
      tipo: 'Préstamo',
      talla: 'L',
      categoria: 'Sport',
      ciudad: 'Jaén',
      imagen: 'assets/icon/sudadera.jpg'
    },
    {
      id: 5,
      nombre: 'Pulsera Hombre',
      tipo: 'Préstamo',
      talla: 'S',
      categoria: 'Accesorios',
      ciudad: 'Sevilla',
      imagen: 'assets/icon/pulsera.jpg'
    }
  ];

  favoritos: number[] = [];
  mostrarNotificaciones = false;
  avisos: Aviso[] = [];

  constructor() {
    addIcons({
      searchOutline,
      chatbubbleOutline,
      personOutline,
      addOutline,
      notificationsOutline,
      closeOutline,
      starOutline,
      timeOutline,
      heartOutline,
      heart
    });

    this.cargarFavoritos();
  }

  ionViewWillEnter() {
    this.cargarAvisos();
    this.cargarFavoritos();
  }

  cargarFavoritos() {
    const guardados = localStorage.getItem(
      'swapcloset-favoritos'
    );

    if (!guardados) {
      this.favoritos = [];
      return;
    }
    try {
      const datos = JSON.parse(guardados);
      this.favoritos = Array.isArray(datos)
        ? datos.filter(
          (id): id is number =>
            typeof id === 'number'
        )
        : [];
    } catch {
      this.favoritos = [];
    }
  }

  esFavorita(id: number): boolean {
    return this.favoritos.includes(id);
  }

  cambiarFavorito(id: number, evento: Event) {
    evento.preventDefault();
    evento.stopPropagation();

    if (this.esFavorita(id)) {
      this.favoritos = this.favoritos.filter(
        favorito => favorito !== id
      );
    } else {
      this.favoritos = [...this.favoritos, id];
    }

    localStorage.setItem(
      'swapcloset-favoritos',
      JSON.stringify(this.favoritos)
    );
  }

  get numeroFavoritos(): number {
    return this.favoritos.length;
  }

  abrirNotificaciones() {
    this.cargarAvisos();
    this.mostrarNotificaciones =
      !this.mostrarNotificaciones;
  }

  cerrarNotificaciones() {
    this.mostrarNotificaciones = false;
  }

  cargarAvisos() {
    this.avisos = [];
    const estadoDaniel = localStorage.getItem(
      'swapcloset-estado-v5-3'
    ) || 'recibida';

    if (estadoDaniel === 'recibida') {
      this.avisos.push({
        id: 1,
        titulo: 'Nueva solicitud de intercambio',
        descripcion: 'Daniel C. espera que aceptes o rechaces su solicitud.',
        ruta: '/conversacion/3',
        icono: 'time-outline'
      });
    }

    const estadoPaula = localStorage.getItem(
      'swapcloset-estado-v5-2'
    ) || 'finalizada';

    const resenaPaula = localStorage.getItem(
      'resena-enviada-2'
    );

    if (
      estadoPaula === 'finalizada' &&
      resenaPaula !== 'true'
    ) {
      this.avisos.push({
        id: 2,
        titulo: 'Valoración pendiente',
        descripcion: 'Tu préstamo con Paula T. ha finalizado. Ya puedes valorarla.',
        ruta: '/conversacion/2',
        icono: 'star-outline'
      });
    }

    const estadoSergio = localStorage.getItem(
      'swapcloset-estado-v5-4'
    ) || 'finalizada';

    const resenaSergio = localStorage.getItem(
      'resena-enviada-4'
    );

    if (
      estadoSergio === 'finalizada' &&
      resenaSergio !== 'true'
    ) {
      this.avisos.push({
        id: 3,
        titulo: 'Intercambio finalizado',
        descripcion: 'Comparte tu experiencia con Sergio L. dejando una reseña.',
        ruta: '/conversacion/4',
        icono: 'star-outline'
      });
    }
  }

  get numeroAvisos(): number {
    return this.avisos.length;
  }

  elegirCategoria(categoria: string) {
    this.categoriaSeleccionada = categoria;
  }

  elegirTalla(talla: string) {
    this.tallaSeleccionada =
      this.tallaSeleccionada === talla ? '' : talla;
  }

  abrirCiudades() {
    this.mostrarCiudades = !this.mostrarCiudades;
  }

  elegirCiudad(ciudad: string) {
    this.ciudadSeleccionada =
      this.ciudadSeleccionada === ciudad ? '' : ciudad;
  }

  buscar(evento: Event) {
    const campo = evento.target as HTMLInputElement;
    this.busqueda = campo.value;
  }

  get prendasFiltradas() {

    return this.prendas.filter(prenda => {
      const coincideCategoria =
        this.categoriaSeleccionada === 'Todo' ||
        prenda.categoria === this.categoriaSeleccionada;

      const coincideTalla =
        this.tallaSeleccionada === '' ||
        prenda.talla === this.tallaSeleccionada;

      const coincideCiudad =
        this.ciudadSeleccionada === '' ||
        prenda.ciudad === this.ciudadSeleccionada;

      const coincideBusqueda =
        prenda.nombre.toLowerCase()
          .includes(this.busqueda.toLowerCase());

      return coincideCategoria &&
        coincideTalla &&
        coincideCiudad &&
        coincideBusqueda;
    });
  }
}
