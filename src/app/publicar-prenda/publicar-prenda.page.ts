import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { IonContent, IonIcon } from '@ionic/angular';

import { addIcons } from 'ionicons';
import {
  cameraOutline,
  cloudUploadOutline,
  searchOutline,
  chatbubbleOutline,
  addOutline,
  personOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-publicar-prenda',
  templateUrl: './publicar-prenda.page.html',
  styleUrls: ['./publicar-prenda.page.scss'],
  standalone: true,
  imports: [IonContent, IonIcon, RouterLink, FormsModule]
})
export class PublicarPrendaPage {

  paso = 'hacer';
  accion = 'publicar';
  prendaElegida = 0;
  foto = '';
  nombre = '';
  talla = '';
  categoria = '';
  estado = '';
  tipo = '';
  descripcion = '';
  resultado = '';

  prendas = [
    {
      id: 1,
      nombre: 'Sudadera azul marino',
      talla: 'L',
      imagen: 'assets/icon/sudadera.jpg'
    },
    {
      id: 2,
      nombre: 'Chaqueta deportiva gris',
      talla: 'M',
      imagen: 'assets/icon/chaqueta.jpg'
    },
    {
      id: 3,
      nombre: 'Chaqueta Vaquera',
      talla: 'S',
      imagen: 'assets/icon/chaqueta.jpg'
    }
  ];

  constructor() {
    addIcons({
      cameraOutline,
      cloudUploadOutline,
      searchOutline,
      chatbubbleOutline,
      addOutline,
      personOutline
    });
  }

  elegirAccion(opcion: string) {
    this.accion = opcion;
    this.prendaElegida = 0;

    if (opcion === 'publicar') {
      this.paso = 'foto';
    } else {
      this.paso = 'lista';
    }
  }

  elegirPrenda(id: number) {
    this.prendaElegida = id;
  }

  continuarLista() {
    const prenda = this.prendas.find(
      p => p.id === this.prendaElegida
    );

    if (!prenda) return;

    if (this.accion === 'modificar') {
      this.nombre = prenda.nombre;
      this.talla = prenda.talla;
      this.foto = prenda.imagen;
      this.paso = 'foto';
    } else {
      this.resultado = 'Operación de borrado simulada.';
      this.paso = 'correcto';
    }
  }

  seleccionarFoto(evento: Event) {
    const campo = evento.target as HTMLInputElement;
    const archivo = campo.files?.[0];
    if (!archivo) return;
    const lector = new FileReader();
    lector.onload = () => {
      this.foto = lector.result as string;
    };
    lector.readAsDataURL(archivo);
  }

  confirmar() {
    this.resultado = this.accion === 'modificar'
      ? 'Modificación simulada correctamente.'
      : '¡Prenda publicada correctamente!';
    this.paso = 'correcto';
  }

  volver() {
    if (this.paso === 'correcto') {
      this.paso = 'hacer';
    } else if (this.paso === 'datos') {
      this.paso = 'foto';
    } else {
      this.paso = 'hacer';
    }
  }
}

