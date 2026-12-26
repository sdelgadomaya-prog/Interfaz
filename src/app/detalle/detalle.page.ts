
import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular';
import { PrendaService } from '../servicios/prenda-service';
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

  private ruta = inject(ActivatedRoute);
  private prendaService = inject(PrendaService);
  private cd = inject(ChangeDetectorRef);

  tipoSeleccionado = 'intercambio';

  // Datos de la prenda seleccionada
  prenda = {
    id: 0,
    idUsuario: 0,
    nombre: '',
    talla: '',
    estado: '',
    ciudad: '',
    imagen: '',
    descripcion: '',
    propietario: '',
    fotoPerfil: '',
    ubicacion: '',
    valoracion: '',
    resenas: 0,
    permiteIntercambio: false,
    permitePrestamo: false
  };

  constructor() {

    addIcons({
      personOutline,
      searchOutline,
      chatbubbleOutline,
      addOutline
    });

    // Obtener el ID de la URL
    this.ruta.paramMap.subscribe(parametros => {

      const id = Number(parametros.get('id'));

      if (!id) {
        return;
      }

      // Consultar la prenda en Spring Boot
      this.prendaService.consultarDetallePrenda(id).subscribe({

        next: (datos) => {

          this.prenda = {
            id: datos.idPrenda,
            idUsuario: datos.idPropietario,
            nombre: datos.titulo,
            talla: datos.talla,
            estado: datos.estado,
            ciudad: '',
            imagen: datos.idFoto ? '/api/v1/fotos/' + datos.idFoto : '',
            descripcion: datos.descripcion,
            propietario: datos.propietario,
            fotoPerfil: '',
            ubicacion: '',
            valoracion: datos.mediaPuntuacion === null
              ? 'Sin valorar'
              : datos.mediaPuntuacion.toFixed(1),
            resenas: datos.numValoraciones,
            permiteIntercambio: datos.permiteIntercambio,
            permitePrestamo: datos.permitePrestamo
          };

          // Seleccionar una modalidad permitida
          this.tipoSeleccionado = datos.permiteIntercambio
            ? 'intercambio'
            : 'prestamo';

          this.cd.detectChanges();
        },

        error: (error) => {
          console.log('Error al cargar la prenda:', error);
        }

      });

    });

  }

  elegirTipo(tipo: string) {
    this.tipoSeleccionado = tipo;
  }

}
