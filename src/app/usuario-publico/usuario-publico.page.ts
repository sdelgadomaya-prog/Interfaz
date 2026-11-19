import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular';

import { addIcons } from 'ionicons';

import {
  arrowBackOutline,
  locationOutline,
  star,
  shirtOutline
} from 'ionicons/icons';

interface PrendaPublica {
  id: number;
  nombre: string;
  talla: string;
  imagen: string;
}

interface UsuarioPublico {
  id: number;
  nombre: string;
  ciudad: string;
  foto: string;
  biografia: string;
  estilos: string[];
  tallas: string[];
  valoracion: number;
  resenas: number;
  prendas: PrendaPublica[];
}

@Component({
  selector: 'app-usuario-publico',
  templateUrl: './usuario-publico.page.html',
  styleUrls: ['./usuario-publico.page.scss'],
  standalone: true,
  imports: [IonContent, IonIcon, RouterLink]
})
export class UsuarioPublicoPage implements OnInit {
  private ruta = inject(ActivatedRoute);
  idUsuario = 0;
  usuario: UsuarioPublico | null = null;
  usuarios: UsuarioPublico[] = [

    {
      id: 1,
      nombre: 'Álvaro G.',
      ciudad: 'Madrid',
      foto: 'assets/icon/Alvaro.png',
      biografia: 'Me gusta la moda casual y dar una segunda vida a la ropa.',
      estilos: ['Casual', 'Vintage'],
      tallas: ['M', 'L'],
      valoracion: 5.0,
      resenas: 24,
      prendas: [
        {
          id: 1,
          nombre: 'Pantalón vaquero / Jeans',
          talla: 'S',
          imagen: 'assets/icon/pantalon-vaquero.jpg'
        }
      ]
    },

    {
      id: 2,
      nombre: 'Paula T.',
      ciudad: 'Sevilla',
      foto: 'assets/icon/Paula.png',
      biografia: 'Me encanta descubrir prendas diferentes y compartir estilo.',
      estilos: ['Formal', 'Casual'],
      tallas: ['S', 'M'],
      valoracion: 5.0,
      resenas: 3,
      prendas: [
        {
          id: 2,
          nombre: 'Gabardina clásica',
          talla: 'L',
          imagen: 'assets/icon/gabardina.jpg'
        }
      ]
    },

    {
      id: 3,
      nombre: 'Daniel C.',
      ciudad: 'Cádiz',
      foto: 'assets/icon/Daniel.png',
      biografia: 'Prefiero la ropa cómoda y los intercambios responsables.',
      estilos: ['Sport', 'Casual'],
      tallas: ['M', 'L'],
      valoracion: 5.0,
      resenas: 7,
      prendas: [
        {
          id: 3,
          nombre: 'Chaqueta Vaquera',
          talla: 'M',
          imagen: 'assets/icon/chaqueta.jpg'
        }
      ]
    },

    {
      id: 4,
      nombre: 'Sergio L.',
      ciudad: 'Jaén',
      foto: 'assets/icon/Sergio.png',
      biografia: 'Busco prendas originales para intercambiar.',
      estilos: ['Vintage', 'Sport'],
      tallas: ['M', 'L'],
      valoracion: 5.0,
      resenas: 4,
      prendas: [
        {
          id: 4,
          nombre: 'Sudadera azul marino',
          talla: 'L',
          imagen: 'assets/icon/sudadera.jpg'
        }
      ]
    },

    {
      id: 5,
      nombre: 'Mateo J.',
      ciudad: 'Sevilla',
      foto: 'assets/icon/Mateo.png',
      biografia: 'Me gustan los complementos y la moda sostenible.',
      estilos: ['Casual', 'Sport'],
      tallas: ['S', 'M'],
      valoracion: 5.0,
      resenas: 9,
      prendas: [
        {
          id: 5,
          nombre: 'Pulsera Hombre',
          talla: 'S',
          imagen: 'assets/icon/pulsera.jpg'
        }
      ]
    }

  ];

  constructor() {
    addIcons({
      arrowBackOutline,
      locationOutline,
      star,
      shirtOutline
    });
  }

  ngOnInit() {
    this.ruta.paramMap.subscribe(parametros => {
      this.idUsuario = Number(
        parametros.get('id')
      );
      this.cargarUsuario();

    });
  }

  cargarUsuario() {
    this.usuario = this.usuarios.find(
      usuario => usuario.id === this.idUsuario
    ) || null;

  }
}
