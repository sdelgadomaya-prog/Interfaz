import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { IonContent, IonIcon, AlertController } from '@ionic/angular';
import { PrendaService } from '../servicios/prenda-service';
import { AvisoService } from '../servicios/aviso-service';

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

  private prendaService = inject(PrendaService);
  private avisoService = inject(AvisoService);
  private alertCtrl = inject(AlertController);
  private cd = inject(ChangeDetectorRef);


  paso = 'hacer';
  accion = 'publicar';
  prendaElegida = 0;
  idPerfil = 0; // Perfil del usuario que ha iniciado sesión
  foto = '';
  archivoFoto: File | null = null;
  idPrendaCreada = 0;
  nombre = '';
  marca = '';
  talla = '';
  categoria = '';
  estado = '';
  tipo = '';
  descripcion = '';
  resultado = '';
  errorFormulario = '';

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
    console.log('Prendas para mostrar:', this.prendas);

    // Si queremos publicar, vamos al formulario
    if (opcion === 'publicar') {
      this.paso = 'foto';
      return;
    }

    // Obtener el perfil del usuario conectado
    const idPerfil = Number(sessionStorage.getItem('idPerfil'));

    if (!idPerfil) {
      this.avisoService.error('Debes iniciar sesión');
      return;
    }

    // Mostrar la lista de nuestras prendas
    this.paso = 'lista';
    this.prendas = [];

    this.prendaService.consultarMisPrendas(idPerfil).subscribe({


      next: (respuesta) => {

        console.log('Respuesta del backend:', respuesta);



        this.prendas = respuesta.map(prenda => ({
          id: prenda.idPrenda,
          nombre: prenda.titulo,
          talla: prenda.talla,
          imagen: prenda.idFoto
            ? '/api/v1/fotos/' + prenda.idFoto
            : ''
        }));


        this.cd.detectChanges();
        console.log('Prendas para mostrar:', this.prendas);

      },


      error: () => {
        this.avisoService.error('No se han podido cargar tus prendas');
      }

    });
  }


  elegirPrenda(id: number) {
    this.prendaElegida = id;
  }


  continuarLista() {

    if (this.prendaElegida === 0) return;

    if (this.accion === 'modificar') {

      this.prendaService.consultarDetalle(this.prendaElegida)
        .subscribe({

          next: (respuesta) => {

            this.nombre = respuesta.titulo;
            this.descripcion = respuesta.descripcion || '';
            this.marca = respuesta.marca || '';
            this.talla = respuesta.talla;
            this.estado = respuesta.estado;

            this.categoria = '';

            switch (respuesta.categoria) {
              case 'Accesorios':
                this.categoria = '6';
                break;
              case 'Camisetas':
                this.categoria = '1';
                break;
              case 'Chaquetas':
                this.categoria = '3';
                break;
              case 'Pantalones':
                this.categoria = '2';
                break;
              case 'Sudaderas':
                this.categoria = '7';
                break;
              case 'Vestidos':
                this.categoria = '4';
                break;
              case 'Zapatos':
                this.categoria = '5';
                break;
            }

            if (respuesta.permitePrestamo && respuesta.permiteIntercambio) {
              this.tipo = 'Ambos';
            } else if (respuesta.permitePrestamo) {
              this.tipo = 'Préstamo';
            } else if (respuesta.permiteIntercambio) {
              this.tipo = 'Intercambio';
            }

            this.paso = 'datos';
            this.cd.detectChanges();

          },

          error: () => {
            this.avisoService.error('No se han podido cargar los datos');
          }

        });

    } else {
      this.confirmarBorrado();
    }
  }


  // Pedir confirmación antes de borrar

  async confirmarBorrado() {

    const prenda = this.prendas.find(
      p => p.id === this.prendaElegida
    );

    if (!prenda) return;

    const alerta = await this.alertCtrl.create({
      header: '¿Retirar ' + prenda.nombre + '?',
      message: '¿Seguro que quieres retirar esta prenda?',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Retirar',
          role: 'destructive',
          handler: () => this.borrar(prenda.id)
        }
      ]
    });

    await alerta.present();
  }



  borrar(id: number) {

    this.prendaService.borrar(id).subscribe({

      next: () => {
        this.resultado = 'Prenda retirada correctamente.';
        this.paso = 'correcto';
        this.avisoService.exito(this.resultado);
      },

      error: (error) => {
        this.avisoService.error(
          error.error?.detail ?? 'No se ha podido retirar la prenda'
        );
      }

    });
  }


  seleccionarFoto(evento: Event) {

    const campo = evento.target as HTMLInputElement;
    const archivo = campo.files?.[0];

    if (!archivo) return;

    // Guardar el archivo original
    this.archivoFoto = archivo;

    // Mostrar la vista previa
    const lector = new FileReader();

    lector.onload = () => {
      this.foto = lector.result as string;
    };

    lector.readAsDataURL(archivo);
  }



  confirmar() {

    // Publicar la prenda en el backend
    if (this.accion === 'publicar') {
      this.guardar();
      return;
    }

    // Mantener la modificación simulada
    this.resultado = 'Modificación simulada correctamente.';
    this.paso = 'correcto';

    this.avisoService.exito(this.resultado);
  }




  // Guardar una prenda en el backend



  guardar() {

    this.errorFormulario = '';

    const idPerfil = Number(sessionStorage.getItem('idPerfil'));

    if (!idPerfil) {
      this.avisoService.error('Debes iniciar sesión');
      return;
    }

    const datos = {
      titulo: this.nombre,
      descripcion: this.descripcion,
      marca: this.marca,
      talla: this.talla,
      estado: this.estado,
      permitePrestamo: this.tipo === 'Préstamo' || this.tipo === 'Ambos',
      permiteIntercambio: this.tipo === 'Intercambio' || this.tipo === 'Ambos',
      idCategoria: Number(this.categoria)
    };

    // Modificar una prenda
    if (this.accion === 'modificar') {

      this.prendaService.actualizar(this.prendaElegida, datos)
        .subscribe({

          next: () => {
            this.resultado = 'Prenda modificada correctamente.';
            this.paso = 'correcto';
            this.avisoService.exito(this.resultado);
          },

          error: () => {
            this.avisoService.error('No se ha podido modificar la prenda');
          }

        });

      return;
    }

    // Si la prenda ya se creó, volver a intentar subir la foto
    if (this.idPrendaCreada !== 0) {
      this.subirFoto(this.idPrendaCreada);
      return;
    }

    // Comprobar que hay una fotografía
    if (!this.archivoFoto) {
      this.avisoService.error('Selecciona una fotografía');
      return;
    }

    // Crear la prenda
    this.prendaService.crear({ ...datos, idPerfil })
      .subscribe({

        next: (respuesta) => {

          this.idPrendaCreada = respuesta.idPrenda;

          // Subir la fotografía de la prenda creada
          this.subirFoto(respuesta.idPrenda);

        },

        error: (error) => {
          this.errorFormulario = error.error?.detail
            ?? 'No se ha podido crear la prenda';

          this.avisoService.error(this.errorFormulario);
        }

      });
  }


// Subir la fotografía
  subirFoto(id: number) {

    const archivo = this.archivoFoto;

    if (!archivo) return;

    this.prendaService.subirFoto(id, archivo).subscribe({

      next: () => {

        this.idPrendaCreada = 0;

        this.resultado = '¡Prenda creada correctamente!';
        this.paso = 'correcto';

        this.avisoService.exito(this.resultado);

      },

      error: (error) => {

        this.errorFormulario = error.error?.detail
          ?? 'La prenda se ha creado, pero no se ha podido subir la fotografía. Puedes volver a intentarlo.';

        this.avisoService.error(this.errorFormulario);

      }

    });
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
