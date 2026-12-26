import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { IonContent, IonIcon } from '@ionic/angular';
import { RouterLink } from '@angular/router';
import { PrendaService } from '../servicios/prenda-service';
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


interface PrendaTarjeta {
  id: number;
  nombre: string;
  tipo: string;
  talla: string;
  categoria: string;
  ciudad: string;
  imagen: string;
}


@Component({
  selector: 'app-principal',
  templateUrl: './principal.page.html',
  styleUrls: ['./principal.page.scss'],
  standalone: true,
  imports: [IonContent, IonIcon, RouterLink]
})
export class PrincipalPage {
  private prendaService = inject(PrendaService);
  private cd = inject(ChangeDetectorRef);

  // Consultar las prendas del backend

  cargarPrendas() {

    this.prendaService.consultarPrendas().subscribe({

      next: (datos) => {


        this.prendas = datos.content
          .filter(prenda => prenda.idFoto !== null)
          .map(prenda => ({


            id: prenda.idPrenda,
          nombre: prenda.titulo,
          talla: prenda.talla,
          categoria: prenda.categoria,
          ciudad: prenda.ciudad || '',

          tipo: prenda.permitePrestamo && prenda.permiteIntercambio
            ? 'Préstamo e intercambio'
            : prenda.permitePrestamo
              ? 'Préstamo'
              : 'Intercambio',

          imagen: prenda.idFoto
            ? '/api/v1/fotos/' + prenda.idFoto
            : ''

        }));

        this.cd.detectChanges();
      },

      error: () => {
        console.log('No se han podido cargar las prendas');
      }

    });
  }


  ocultarPrenda(id: number) {
    this.prendas = this.prendas.filter(prenda => prenda.id !== id);
  }



  categorias = [
    'Todo',
    'Camisetas',
    'Pantalones',
    'Chaquetas',
    'Vestidos',
    'Zapatos',
    'Accesorios',
    'Sudaderas'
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


  prendas: PrendaTarjeta[] = [];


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
    this.cargarPrendas();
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
