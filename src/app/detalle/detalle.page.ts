import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular';

import { addIcons } from 'ionicons';

import {
  personOutline,
  searchOutline,
  chatbubbleOutline,
  addOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-detalle',
  templateUrl: './detalle.page.html',
  styleUrls: ['./detalle.page.scss'],
  standalone: true,
  imports: [IonContent, IonIcon, RouterLink]
})
export class DetallePage {

  tipoSeleccionado = 'intercambio';

  prendas = [
    {
      id: 1,
      idUsuario: 1,
      nombre: 'Pantalón vaquero / Jeans',
      talla: 'S',
      estado: 'Excelente',
      ciudad: 'Málaga',
      imagen: 'assets/icon/pantalon-vaquero.jpg',
      descripcion: 'Pantalón vaquero de corte recto en denim clásico. Cómodo, duradero y fácil de combinar con cualquier estilo diario.',
      propietario: 'Álvaro G.',
      fotoPerfil: 'assets/icon/Alvaro.png',
      ubicacion: 'Madrid, Madrid',
      valoracion: '5.0',
      resenas: 24
    },
    {
      id: 2,
      idUsuario: 2,
      nombre: 'Gabardina clásica',
      talla: 'L',
      estado: 'Nuevo',
      ciudad: 'Sevilla',
      imagen: 'assets/icon/gabardina.jpg',
      descripcion: 'Gabardina clásica cruzada en tono beige con abotonadura frontal doble. Ideal para los días lluviosos o un look elegante.',
      propietario: 'Paula T.',
      fotoPerfil: 'assets/icon/Paula.png',
      ubicacion: 'Sevilla',
      valoracion: '5.0',
      resenas: 3
    },
    {
      id: 3,
      idUsuario: 3,
      nombre: 'Chaqueta Vaquera',
      talla: 'M',
      estado: 'Excelente',
      ciudad: 'Cádiz',
      imagen: 'assets/icon/chaqueta.jpg',
      descripcion: 'Chaqueta de estilo casual, cómoda y fácil de combinar con diferentes prendas.',
      propietario: 'Daniel C.',
      fotoPerfil: 'assets/icon/Daniel.png',
      ubicacion: 'Cádiz',
      valoracion: '5.0',
      resenas: 7
    },
    {
      id: 4,
      idUsuario: 4,
      nombre: 'Sudadera azul marino',
      talla: 'L',
      estado: 'Excelente',
      ciudad: 'Jaén',
      imagen: 'assets/icon/sudadera.jpg',
      descripcion: 'Sudadera azul marino de estilo deportivo. Cómoda para el uso diario.',
      propietario: 'Sergio L.',
      fotoPerfil: 'assets/icon/Sergio.png',
      ubicacion: 'Jaén',
      valoracion: '5.0',
      resenas: 4
    },
    {
      id: 5,
      idUsuario: 5,
      nombre: 'Pulsera Hombre',
      talla: 'S',
      estado: 'Excelente',
      ciudad: 'Sevilla',
      imagen: 'assets/icon/pulsera.jpg',
      descripcion: 'Pulsera trenzada para hombre con cierre metálico.',
      propietario: 'Mateo J.',
      fotoPerfil: 'assets/icon/Mateo.png',
      ubicacion: 'Sevilla',
      valoracion: '5.0',
      resenas: 9
    }
  ];

  //prenda que se muestr
  prenda = this.prendas[0];

  //recuperamos el id
  private ruta = inject(ActivatedRoute);
  constructor() {
    addIcons({
      personOutline,
      searchOutline,
      chatbubbleOutline,
      addOutline
    });

    //buscamos la prenda seleccionada
    this.ruta.paramMap.subscribe(parametros => {
      const id = Number(parametros.get('id'));
      this.prenda =
        this.prendas.find(prenda => prenda.id === id)
        || this.prendas[0];

    });
  }

  elegirTipo(tipo: string) {
    this.tipoSeleccionado = tipo;
  }

}
