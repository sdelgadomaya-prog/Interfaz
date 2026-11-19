import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';

@Component({
  selector: 'app-solicitud',
  templateUrl: './solicitud.page.html',
  styleUrls: ['./solicitud.page.scss'],
  standalone: true,
  imports: [IonContent, RouterLink]
})
export class SolicitudPage {

  private ruta = inject(ActivatedRoute);
  tipo = this.ruta.snapshot.paramMap.get('tipo');
  id = this.ruta.snapshot.paramMap.get('id');
  prendaSeleccionada = 0;
  enviado = false;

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
      imagen: 'assets/icon/chaqueta-gris.jpg'
    },
    {
      id: 3,
      nombre: 'Chaqueta Vaquera',
      talla: 'S',
      imagen: 'assets/icon/chaqueta.jpg'
    }
  ];

  elegirPrenda(id: number) {
    this.prendaSeleccionada = id;
  }

  confirmar() {
    this.enviado = true;
    localStorage.setItem('solicitud-' + this.id,
      JSON.stringify({
        tipo: this.tipo,
        estado: 'pendiente'
      })
    );
  }
}
