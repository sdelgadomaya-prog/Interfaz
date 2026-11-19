import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';

import {
  arrowBackOutline,
  heart,
  heartOutline
} from 'ionicons/icons';

interface Prenda {
  id: number;
  nombre: string;
  tipo: string;
  talla: string;
  imagen: string;
}

@Component({
  selector: 'app-favoritos',
  templateUrl: './favoritos.page.html',
  styleUrls: ['./favoritos.page.scss'],
  standalone: true,
  imports: [IonContent, IonIcon, RouterLink]
})
export class FavoritosPage {

  prendas: Prenda[] = [
    {
      id: 1,
      nombre: 'Pantalón vaquero / Jeans',
      tipo: 'Préstamo',
      talla: 'S',
      imagen: 'assets/icon/pantalon-vaquero.jpg'
    },
    {
      id: 2,
      nombre: 'Gabardina clásica',
      tipo: 'Préstamo',
      talla: 'L',
      imagen: 'assets/icon/gabardina.jpg'
    },
    {
      id: 3,
      nombre: 'Chaqueta Vaquera',
      tipo: 'Préstamo',
      talla: 'M',
      imagen: 'assets/icon/chaqueta.jpg'
    },
    {
      id: 4,
      nombre: 'Sudadera azul marino',
      tipo: 'Préstamo',
      talla: 'L',
      imagen: 'assets/icon/sudadera.jpg'
    },
    {
      id: 5,
      nombre: 'Pulsera Hombre',
      tipo: 'Préstamo',
      talla: 'S',
      imagen: 'assets/icon/pulsera.jpg'
    }
  ];

  //identificadores de prendas favoritas
  favoritos: number[] = [];
  constructor() {
    addIcons({
      arrowBackOutline,
      heart,
      heartOutline
    });
  }

  //cargar favoritos al entrar en la página
  ionViewWillEnter() {
    this.cargarFavoritos();
  }

  //recuperamos favoritos
  cargarFavoritos() {
    const guardados = localStorage.getItem(
      'swapcloset-favoritos'
    );

    if (guardados) {
      this.favoritos = JSON.parse(guardados);
    } else {
      this.favoritos = [];
    }
  }

  //mostramos solamente las prendas favoritas
  get prendasFavoritas(): Prenda[] {
    return this.prendas.filter(prenda =>
      this.favoritos.includes(prenda.id)
    );
  }

  //quitar una prenda de favoritos
  quitarFavorito(id: number, evento: Event) {
    evento.preventDefault();
    evento.stopPropagation();
    this.favoritos = this.favoritos.filter(
      favorito => favorito !== id
    );
    localStorage.setItem(
      'swapcloset-favoritos',
      JSON.stringify(this.favoritos)
    );
  }
}
