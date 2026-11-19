import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonContent,
  IonIcon,
  ToastController
} from '@ionic/angular';

import { addIcons } from 'ionicons';

import {
  arrowBackOutline,
  shirtOutline,
  bagHandleOutline,
  prismOutline,
  heartOutline,
  trashOutline,
  checkmarkCircleOutline,
  alertCircleOutline,
  closeOutline
} from 'ionicons/icons';

interface PrendaOutfit {
  id: number;
  nombre: string;
  categoria: 'superior' | 'inferior' | 'complemento';
  talla: string;
  imagen: string;
}

interface OutfitGuardado {
  id: number;
  superior: PrendaOutfit | null;
  inferior: PrendaOutfit | null;
  complemento: PrendaOutfit | null;
}

@Component({
  selector: 'app-outfit',
  templateUrl: './outfit.page.html',
  styleUrls: ['./outfit.page.scss'],
  standalone: true,
  imports: [IonContent, IonIcon, RouterLink]
})
export class OutfitPage {

  prendas: PrendaOutfit[] = [
    {
      id: 1,
      nombre: 'Gabardina clásica',
      categoria: 'superior',
      talla: 'L',
      imagen: 'assets/icon/gabardina.jpg'
    },
    {
      id: 2,
      nombre: 'Sudadera azul marino',
      categoria: 'superior',
      talla: 'L',
      imagen: 'assets/icon/sudadera.jpg'
    },
    {
      id: 3,
      nombre: 'Chaqueta vaquera',
      categoria: 'superior',
      talla: 'M',
      imagen: 'assets/icon/chaqueta.jpg'
    },
    {
      id: 4,
      nombre: 'Pantalón vaquero / Jeans',
      categoria: 'inferior',
      talla: 'S',
      imagen: 'assets/icon/pantalon-vaquero.jpg'
    },
    {
      id: 5,
      nombre: 'Pulsera Hombre',
      categoria: 'complemento',
      talla: 'Única',
      imagen: 'assets/icon/pulsera.jpg'
    }
  ];

  superiorSeleccionada: PrendaOutfit | null = null;
  inferiorSeleccionada: PrendaOutfit | null = null;
  complementoSeleccionado: PrendaOutfit | null = null;

  // OUTFITS GUARDADOS
  outfitsGuardados: OutfitGuardado[] = [];

  private toastController = inject(ToastController);

  constructor() {
    addIcons({
      arrowBackOutline,
      shirtOutline,
      bagHandleOutline,
      prismOutline,
      heartOutline,
      trashOutline,
      checkmarkCircleOutline,
      alertCircleOutline,
      closeOutline
    });


    this.cargarOutfitsGuardados();
  }

  ionViewWillEnter() {
    this.cargarOutfitsGuardados();
  }

  get prendasSuperiores(): PrendaOutfit[] {
    return this.prendas.filter(
      prenda => prenda.categoria === 'superior'
    );
  }

  get prendasInferiores(): PrendaOutfit[] {
    return this.prendas.filter(
      prenda => prenda.categoria === 'inferior'
    );
  }

  get prendasComplemento(): PrendaOutfit[] {
    return this.prendas.filter(
      prenda => prenda.categoria === 'complemento'
    );
  }

  seleccionarPrenda(prenda: PrendaOutfit) {

    if (prenda.categoria === 'superior') {
      this.superiorSeleccionada = prenda;
    }

    if (prenda.categoria === 'inferior') {
      this.inferiorSeleccionada = prenda;
    }

    if (prenda.categoria === 'complemento') {
      this.complementoSeleccionado = prenda;
    }
  }

  quitarSeleccion(
    categoria: 'superior' | 'inferior' | 'complemento'
  ) {

    if (categoria === 'superior') {
      this.superiorSeleccionada = null;
    }

    if (categoria === 'inferior') {
      this.inferiorSeleccionada = null;
    }

    if (categoria === 'complemento') {
      this.complementoSeleccionado = null;
    }
  }

  async mostrarMensaje(
    mensaje: string,
    tipo: 'exito' | 'error' = 'exito'
  ) {

    const toast = await this.toastController.create({
      message: mensaje,
      duration: 2500,
      position: 'top',
      icon: tipo === 'exito'
        ? 'checkmark-circle-outline'
        : 'alert-circle-outline',
      buttons: [
        {
          icon: 'close-outline',
          role: 'cancel'
        }
      ],
      cssClass: tipo === 'exito'
        ? 'toast-swapcloset-exito'
        : 'toast-swapcloset-error'
    });
    await toast.present();
  }

  async guardarOutfit() {

    // COMPROBAMOS QUE HAYA PRENDAS SELECCIONADAS
    if (
      !this.superiorSeleccionada &&
      !this.inferiorSeleccionada &&
      !this.complementoSeleccionado
    ) {

      await this.mostrarMensaje(
        'Selecciona al menos una prenda para crear tu outfit.',
        'error'
      );

      return;
    }

    const nuevoOutfit: OutfitGuardado = {
      id: Date.now(),
      superior: this.superiorSeleccionada,
      inferior: this.inferiorSeleccionada,
      complemento: this.complementoSeleccionado
    };

    const nuevaLista = [
      nuevoOutfit,
      ...this.outfitsGuardados
    ];

    try {

      localStorage.setItem(
        'swapcloset_outfits',
        JSON.stringify(nuevaLista)
      );
      this.outfitsGuardados = nuevaLista;
      await this.mostrarMensaje(
        '¡Outfit guardado correctamente!'
      );
    } catch {
      await this.mostrarMensaje(
        'No se ha podido guardar el outfit.',
        'error'
      );
    }
  }

  cargarOutfitsGuardados() {
    try {
      const datos = localStorage.getItem(
        'swapcloset_outfits'
      );

      if (!datos) {
        this.outfitsGuardados = [];
        return;
      }

      const lista = JSON.parse(datos);
      this.outfitsGuardados = Array.isArray(lista)
        ? lista
        : [];
    } catch {
      this.outfitsGuardados = [];
    }
  }

  async eliminarOutfit(id: number) {
    const nuevaLista = this.outfitsGuardados.filter(
      outfit => outfit.id !== id
    );
    try {
      localStorage.setItem(
        'swapcloset_outfits',
        JSON.stringify(nuevaLista)
      );
      this.outfitsGuardados = nuevaLista;
      await this.mostrarMensaje(
        'Outfit eliminado correctamente.'
      );
    } catch {
      await this.mostrarMensaje(
        'No se ha podido eliminar el outfit.',
        'error'
      );
    }
  }

  estaSeleccionada(prenda: PrendaOutfit): boolean {
    return (
      this.superiorSeleccionada?.id === prenda.id ||
      this.inferiorSeleccionada?.id === prenda.id ||
      this.complementoSeleccionado?.id === prenda.id
    );
  }

}

