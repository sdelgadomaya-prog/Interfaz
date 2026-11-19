import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';

import {
  arrowBackOutline,
  barChartOutline
} from 'ionicons/icons';

interface Actividad {
  id: number;
  fecha: string;
  tipo: 'publicacion' | 'intercambio' | 'prestamo';
  categoria: string;
}

@Component({
  selector: 'app-informes',
  templateUrl: './informes.page.html',
  styleUrls: ['./informes.page.scss'],
  standalone: true,
  imports: [IonContent, IonIcon, FormsModule, RouterLink]
})
export class InformesPage {

  desde = '2026-11-01';
  hasta = '2026-11-30';
  error = '';

  actividades: Actividad[] = [
    { id: 1, fecha: '2026-11-02', tipo: 'publicacion', categoria: 'Casual' },
    { id: 2, fecha: '2026-11-03', tipo: 'publicacion', categoria: 'Formal' },
    { id: 3, fecha: '2026-11-04', tipo: 'prestamo', categoria: 'Casual' },
    { id: 4, fecha: '2026-11-05', tipo: 'intercambio', categoria: 'Vintage' },
    { id: 5, fecha: '2026-11-07', tipo: 'publicacion', categoria: 'Sport' },
    { id: 6, fecha: '2026-11-09', tipo: 'publicacion', categoria: 'Casual' },
    { id: 7, fecha: '2026-11-11', tipo: 'prestamo', categoria: 'Formal' },
    { id: 8, fecha: '2026-11-12', tipo: 'intercambio', categoria: 'Casual' },
    { id: 9, fecha: '2026-11-14', tipo: 'publicacion', categoria: 'Vintage' },
    { id: 10, fecha: '2026-11-15', tipo: 'publicacion', categoria: 'Formal' },
    { id: 11, fecha: '2026-10-18', tipo: 'publicacion', categoria: 'Casual' },
    { id: 12, fecha: '2026-10-21', tipo: 'prestamo', categoria: 'Sport' },
    { id: 13, fecha: '2026-10-26', tipo: 'intercambio', categoria: 'Vintage' }
  ];

  resultados: Actividad[] = [];
  categorias = ['Casual', 'Formal', 'Vintage', 'Sport'];

  constructor() {
    addIcons({
      arrowBackOutline,
      barChartOutline
    });
    this.consultarInforme();
  }

  consultarInforme() {
    this.error = '';

    if (!this.desde || !this.hasta) {
      this.error = 'Selecciona las dos fechas.';
      return;
    }

    if (this.desde > this.hasta) {
      this.error =
        'La fecha de inicio no puede ser posterior a la final.';
      return;
    }

    this.resultados = this.actividades.filter(actividad =>
      actividad.fecha >= this.desde &&
      actividad.fecha <= this.hasta
    );
  }

  get totalPublicaciones(): number {
    return this.resultados.filter(
      actividad => actividad.tipo === 'publicacion'
    ).length;
  }

  get totalIntercambios(): number {
    return this.resultados.filter(
      actividad => actividad.tipo === 'intercambio'
    ).length;
  }

  get totalPrestamos(): number {
    return this.resultados.filter(
      actividad => actividad.tipo === 'prestamo'
    ).length;
  }

  publicacionesCategoria(categoria: string): number {
    return this.resultados.filter(actividad =>
      actividad.tipo === 'publicacion' &&
      actividad.categoria === categoria
    ).length;
  }

  porcentajeCategoria(categoria: string): number {
    if (this.totalPublicaciones === 0) {
      return 0;
    }

    return (
      this.publicacionesCategoria(categoria) /
      this.totalPublicaciones
    ) * 100;
  }
}
