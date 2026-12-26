
import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';
import { HttpClient } from '@angular/common/http';
import { PrendaService } from '../servicios/prenda-service';

@Component({
  selector: 'app-solicitud',
  templateUrl: './solicitud.page.html',
  styleUrls: ['./solicitud.page.scss'],
  standalone: true,
  imports: [IonContent, RouterLink]
})
export class SolicitudPage {

  private ruta = inject(ActivatedRoute);
  private prendaService = inject(PrendaService);
  private http = inject(HttpClient);
  private cd = inject(ChangeDetectorRef);

  tipo = this.ruta.snapshot.paramMap.get('tipo');
  id = this.ruta.snapshot.paramMap.get('id');

  prendaSeleccionada = 0;
  enviado = false;
  enviando = false;

  fechaInicio = '';
  fechaFin = '';

  prendas: {
    id: number;
    nombre: string;
    talla: string;
    imagen: string;
  }[] = [];

  ionViewWillEnter() {

    if (this.tipo !== 'intercambio') {
      return;
    }

    const idPerfil = Number(sessionStorage.getItem('idPerfil'));

    if (!idPerfil) {
      return;
    }

    this.prendaService.consultarMisPrendas(idPerfil).subscribe({

      next: (datos) => {

        this.prendas = datos
          .filter(prenda => prenda.idFoto !== null)
          .map(prenda => ({
            id: prenda.idPrenda,
            nombre: prenda.titulo,
            talla: prenda.talla,
            imagen: '/api/v1/fotos/' + prenda.idFoto
          }));

        this.cd.detectChanges();
      },

      error: (error) => {
        console.log('Error al cargar mis prendas:', error);
      }

    });
  }

  elegirPrenda(id: number) {
    this.prendaSeleccionada = id;
  }

  confirmar() {

    if (this.enviando || this.enviado) {
      return;
    }

    const idUsuario = Number(sessionStorage.getItem('idUsuario'));
    const token = sessionStorage.getItem('token');
    const idPrenda = Number(this.id);

    if (!idUsuario || !token) {
      alert('Debes iniciar sesión para solicitar una prenda.');
      return;
    }

    if (!idPrenda) {
      alert('No se ha encontrado la prenda.');
      return;
    }

    if (this.tipo === 'prestamo') {

      if (!this.fechaInicio || !this.fechaFin) {
        alert('Debes seleccionar las fechas del préstamo.');
        return;
      }

      if (this.fechaFin <= this.fechaInicio) {
        alert('La fecha de fin debe ser posterior a la de inicio.');
        return;
      }

    } else if (this.tipo === 'intercambio') {

      if (!this.prendaSeleccionada) {
        alert('Debes seleccionar una prenda para ofrecer.');
        return;
      }

    } else {
      alert('El tipo de solicitud no es válido.');
      return;
    }

    const datos = {
      idPrendaSolicitada: idPrenda,
      tipoSolicitud: this.tipo === 'prestamo'
        ? 'Prestamo'
        : 'Intercambio',
      idPrendaOfrecida: this.tipo === 'intercambio'
        ? this.prendaSeleccionada
        : null,
      fechaInicio: this.tipo === 'prestamo'
        ? this.fechaInicio
        : null,
      fechaFin: this.tipo === 'prestamo'
        ? this.fechaFin
        : null
    };

    this.enviando = true;

    this.http.post(
      '/api/v1/solicitudes',
      datos,
      {
        params: {
          idUsuario: String(idUsuario)
        },
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    ).subscribe({

      next: (respuesta) => {

        console.log('Solicitud guardada en PostgreSQL:', respuesta);

        this.enviando = false;
        this.enviado = true;

        this.cd.detectChanges();
      },

      error: (respuesta) => {

        console.error('Error al crear solicitud:', respuesta);

        this.enviando = false;

        alert(
          respuesta.error?.detail ||
          respuesta.error?.message ||
          'No se ha podido enviar la solicitud.'
        );

        this.cd.detectChanges();
      }
    });
  }
}
