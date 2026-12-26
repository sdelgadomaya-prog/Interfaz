import { RouterLink } from '@angular/router';
import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonContent } from '@ionic/angular';
import { HttpClient } from '@angular/common/http';

interface Estilo {
  idEstilo: number;
  nombre: string;
}

@Component({
  selector: 'app-registro',
  templateUrl: './registro.page.html',
  styleUrls: ['./registro.page.scss'],
  standalone: true,
  imports: [IonContent, RouterLink, FormsModule]})
export class RegistroPage {
  fechaMaxima = this.calcularFechaMaxima();
  private http = inject(HttpClient);
  private cd = inject(ChangeDetectorRef);

  // Datos del usuario
  username = '';
  nombre = '';
  apellido1 = '';
  apellido2 = '';
  email = '';
  contrasena = '';
  confirmPassword = '';
  fechaNacimiento = '';

  // Estilos de la base de datos
  estilos: Estilo[] = [];
  idsEstilos: number[] = [];

  aceptaCondiciones = false;

  cargandoEstilos = true;
  registrando = false;
  registrado = false;

  error = '';

  constructor() {
    this.cargarEstilos();
  }

  // Consultar estilos de PostgreSQL


  cargarEstilos() {

    this.cargandoEstilos = true;

    this.http.get<Estilo[]>('/api/v1/estilos')
      .subscribe({

        next: (datos) => {
          this.estilos = datos;
          this.cargandoEstilos = false;
          this.cd.detectChanges();
        },

        error: (error) => {
          console.error('Error al cargar estilos:', error);
          this.error = 'No se han podido cargar los estilos.';
          this.cargandoEstilos = false;
          this.cd.detectChanges();
        }

      });
  }



  // Seleccionar o quitar un estilo
  cambiarEstilo(id: number, evento: Event) {

    const marcado =
      (evento.target as HTMLInputElement).checked;

    if (marcado) {

      if (this.idsEstilos.length >= 5) {
        this.error = 'Puedes seleccionar como máximo 5 estilos.';
        (evento.target as HTMLInputElement).checked = false;
        return;
      }

      this.idsEstilos.push(id);

    } else {

      this.idsEstilos =
        this.idsEstilos.filter(estilo => estilo !== id);

    }

    this.error = '';
  }


  calcularFechaMaxima(): string {

    const fecha = new Date();

    fecha.setFullYear(fecha.getFullYear() - 16);

    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');

    return `${anio}-${mes}-${dia}`;
  }
  // Registrar usuario en Spring Boot
  registrar() {

    const nacimiento = new Date(this.fechaNacimiento + 'T00:00:00');

    const hoy = new Date();

    const fechaLimite = new Date(
      hoy.getFullYear() - 16,
      hoy.getMonth(),
      hoy.getDate()
    );

    if (nacimiento > fechaLimite) {
      this.error = 'Debes tener al menos 16 años para registrarte.';
      return;
    }

    this.error = '';

    if (
      !this.username.trim() ||
      !this.nombre.trim() ||
      !this.apellido1.trim() ||
      !this.email.trim() ||
      !this.contrasena ||
      !this.confirmPassword ||
      !this.fechaNacimiento
    ) {
      this.error = 'Completa todos los campos obligatorios.';
      return;
    }

    if (this.contrasena !== this.confirmPassword) {
      this.error = 'Las contraseñas no coinciden.';
      return;
    }

    if (this.idsEstilos.length === 0) {
      this.error = 'Selecciona al menos un estilo.';
      return;
    }

    if (!this.aceptaCondiciones) {
      this.error = 'Debes aceptar las condiciones.';
      return;
    }

    const datos = {
      username: this.username.trim(),
      contrasena: this.contrasena,
      confirmPassword: this.confirmPassword,
      nombre: this.nombre.trim(),
      apellido1: this.apellido1.trim(),
      apellido2: this.apellido2.trim(),
      email: this.email.trim(),
      fechaNacimiento: this.fechaNacimiento,
      idsEstilos: this.idsEstilos
    };

    this.registrando = true;


    this.http.post<number>(
      '/api/v1/auth/registro',
      datos
    ).subscribe({

      next: (idUsuario) => {

        console.log('Usuario registrado. ID:', idUsuario);

        this.registrando = false;
        this.registrado = true;

        this.cd.detectChanges();
      },

      error: (respuesta: any) => {

        console.error('Error en el registro:', respuesta);

        this.registrando = false;

        this.error =
          respuesta.error?.detail ||
          respuesta.error?.message ||
          'No se ha podido completar el registro.';

        this.cd.detectChanges();
      }

    });
  }
}
