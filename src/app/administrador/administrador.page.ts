import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';

//datos de los usuarios
interface Usuario {
  id: number;
  nombre: string;
  correo: string;
  foto: string;
  estado: 'Activo' | 'Bloqueado';
}

//datos de las prendas
interface Prenda {
  id: number;
  nombre: string;
  propietario: string;
  estado: 'Publicada' | 'Oculta';
}

//datos de las incidencias
interface Incidencia {
  id: number;
  asunto: string;
  usuario: string;
  resuelta: boolean;
}

@Component({
  selector: 'app-administrador',
  templateUrl: './administrador.page.html',
  styleUrls: ['./administrador.page.scss'],
  standalone: true,
  imports: [IonContent, FormsModule, RouterLink]
})
export class AdministradorPage {

  //pestañas
  pestana = 'usuarios';
  busqueda = '';

  //datos del perfil del administrador
  nombreAdmin = 'Administrador';
  correoAdmin = 'admin@swapcloset.demo';
  editarPerfil = false;
  cambiarClave = false;
  nuevaNombre = '';
  nuevoCorreo = '';
  claveActual = '';
  claveNueva = '';
  claveConfirmacion = '';
  mensajePerfil = '';
  errorPerfil = '';
  modoOscuro = false;

  //usuarios de demostración
  usuarios: Usuario[] = [
    {
      id: 1,
      nombre: 'Mariana L.',
      correo: 'mariana@ejemplo.com',
      foto: '',
      estado: 'Activo'
    },
    {
      id: 2,
      nombre: 'Álvaro G.',
      correo: 'alvaro@ejemplo.com',
      foto: 'assets/icon/Alvaro.png',
      estado: 'Activo'
    },
    {
      id: 3,
      nombre: 'Daniel C.',
      correo: 'daniel@ejemplo.com',
      foto: 'assets/icon/Daniel.png',
      estado: 'Activo'
    }
  ];

  //prendas de demostración
  prendas: Prenda[] = [
    {
      id: 1,
      nombre: 'Pantalón vaquero',
      propietario: 'Mariana L.',
      estado: 'Publicada'
    },
    {
      id: 2,
      nombre: 'Gabardina beige',
      propietario: 'Álvaro G.',
      estado: 'Publicada'
    },
    {
      id: 3,
      nombre: 'Chaqueta negra',
      propietario: 'Daniel C.',
      estado: 'Publicada'
    }
  ];

  //incidencias de demostración
  incidencias: Incidencia[] = [
    {
      id: 1,
      asunto: 'Problema con una devolución',
      usuario: 'Mariana L.',
      resuelta: false
    },
    {
      id: 2,
      asunto: 'Publicación duplicada',
      usuario: 'Álvaro G.',
      resuelta: false
    }
  ];

  //no se puede quitar
  // eslint-disable-next-line @angular-eslint/prefer-inject
  constructor(private router: Router) {
    this.cargarDatos();
    this.cargarPerfil();
    this.cargarTema();
  }

  //cambiar de pestaña
  cambiarPestana(nombre: string) {
    this.pestana = nombre;
    this.busqueda = '';
    this.mensajePerfil = '';
    this.errorPerfil = '';
    this.editarPerfil = false;
    this.cambiarClave = false;
  }

  //los buscadores
  get usuariosFiltrados(): Usuario[] {
    const texto = this.busqueda.trim().toLowerCase();

    return this.usuarios.filter(usuario =>
      usuario.nombre.toLowerCase().includes(texto) ||
      usuario.correo.toLowerCase().includes(texto)
    );
  }

  get prendasFiltradas(): Prenda[] {
    const texto = this.busqueda.trim().toLowerCase();

    return this.prendas.filter(prenda =>
      prenda.nombre.toLowerCase().includes(texto) ||
      prenda.propietario.toLowerCase().includes(texto)
    );
  }

  get incidenciasFiltradas(): Incidencia[] {
    const texto = this.busqueda.trim().toLowerCase();

    return this.incidencias.filter(incidencia =>
      incidencia.asunto.toLowerCase().includes(texto) ||
      incidencia.usuario.toLowerCase().includes(texto)
    );
  }

  //gestion de usuarios

  cambiarEstadoUsuario(usuario: Usuario) {
    usuario.estado =
      usuario.estado === 'Activo' ? 'Bloqueado' : 'Activo';

    this.guardarDatos();
  }

  //gestion de prendas

  cambiarEstadoPrenda(prenda: Prenda) {
    prenda.estado =
      prenda.estado === 'Publicada' ? 'Oculta' : 'Publicada';

    this.guardarDatos();
  }

  //gestion de incidencias

  cambiarEstadoIncidencia(incidencia: Incidencia) {
    incidencia.resuelta = !incidencia.resuelta;
    this.guardarDatos();
  }

  //las estadisticas

  get totalUsuarios(): number {
    return this.usuarios.length;
  }

  get totalPrendas(): number {
    return this.prendas.filter(
      prenda => prenda.estado === 'Publicada'
    ).length;
  }

  get incidenciasPendientes(): number {
    return this.incidencias.filter(
      incidencia => !incidencia.resuelta
    ).length;
  }

  //guardar los datos

  guardarDatos() {
    localStorage.setItem(
      'swapcloset-admin-usuarios',
      JSON.stringify(this.usuarios)
    );

    localStorage.setItem(
      'swapcloset-admin-prendas',
      JSON.stringify(this.prendas)
    );

    localStorage.setItem(
      'swapcloset-admin-incidencias',
      JSON.stringify(this.incidencias)
    );
  }

  //crgar los datos

  cargarDatos() {
    const usuarios = localStorage.getItem(
      'swapcloset-admin-usuarios'
    );

    const prendas = localStorage.getItem(
      'swapcloset-admin-prendas'
    );

    const incidencias = localStorage.getItem(
      'swapcloset-admin-incidencias'
    );

    if (usuarios) {
      this.usuarios = JSON.parse(usuarios);

      this.usuarios.forEach(usuario => {
        if (usuario.id === 2) {
          usuario.foto = 'assets/icon/Alvaro.png';
        } else if (usuario.id === 3) {
          usuario.foto = 'assets/icon/Daniel.png';
        } else {
          usuario.foto = usuario.foto || '';
        }
      });
    }

    if (prendas) {
      this.prendas = JSON.parse(prendas);
    }

    if (incidencias) {
      this.incidencias = JSON.parse(incidencias);
    }
  }

  //cargar los datos de mi perfil
  cargarPerfil() {
    const guardado = localStorage.getItem(
      'swapcloset-admin-perfil'
    );

    if (guardado) {
      const perfil = JSON.parse(guardado);
      this.nombreAdmin = perfil.nombre || 'Administrador';
      this.correoAdmin =
        perfil.correo || 'admin@swapcloset.demo';
    }
  }

  //formulario para editar formulario de mi perfil
  abrirEditarPerfil() {
    this.editarPerfil = !this.editarPerfil;
    this.cambiarClave = false;
    this.mensajePerfil = '';
    this.errorPerfil = '';

    this.nuevaNombre = this.nombreAdmin;
    this.nuevoCorreo = this.correoAdmin;
  }

  //guardar nombre y correo
  guardarPerfil() {
    const nombre = this.nuevaNombre.trim();
    const correo = this.nuevoCorreo.trim().toLowerCase();

    if (!nombre || !correo) {
      this.errorPerfil = 'Completa todos los campos.';
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
      this.errorPerfil = 'Introduce un correo válido.';
      return;
    }
    this.nombreAdmin = nombre;
    this.correoAdmin = correo;

    localStorage.setItem(
      'swapcloset-admin-perfil',
      JSON.stringify({
        nombre: this.nombreAdmin,
        correo: this.correoAdmin
      })
    );
    this.editarPerfil = false;
    this.errorPerfil = '';
    this.mensajePerfil = 'Perfil actualizado correctamente.';
  }

  //abrir formulario de contraseña
  abrirCambiarClave() {
    this.cambiarClave = !this.cambiarClave;
    this.editarPerfil = false;
    this.claveActual = '';
    this.claveNueva = '';
    this.claveConfirmacion = '';
    this.mensajePerfil = '';
    this.errorPerfil = '';
  }

  //cambiar contraseña de demo
  guardarClave() {
    const claveGuardada =
      localStorage.getItem('swapcloset-admin-clave-demo')
      || 'demo123';

    if (this.claveActual !== claveGuardada) {
      this.errorPerfil = 'La contraseña actual es incorrecta.';
      return;
    }

    if (this.claveNueva.length < 6) {
      this.errorPerfil =
        'La nueva contraseña debe tener al menos 6 caracteres.';
      return;
    }

    if (this.claveNueva !== this.claveConfirmacion) {
      this.errorPerfil = 'Las contraseñas no coinciden.';
      return;
    }

    // Solo demostración local, no seguridad real
    localStorage.setItem(
      'swapcloset-admin-clave-demo',
      this.claveNueva
    );

    this.cambiarClave = false;
    this.claveActual = '';
    this.claveNueva = '';
    this.claveConfirmacion = '';
    this.errorPerfil = '';
    this.mensajePerfil = 'Contraseña actualizada correctamente.';
  }

  //modo claro y oscuro
  cargarTema() {
    this.modoOscuro =
      localStorage.getItem('modoOscuro') === 'true';
    this.aplicarTema();
  }

  cambiarTema() {
    this.modoOscuro = !this.modoOscuro;

    localStorage.setItem(
      'modoOscuro',
      String(this.modoOscuro)
    );
    this.aplicarTema();
  }

  aplicarTema() {
    document.documentElement.classList.toggle(
      'ion-palette-dark',
      this.modoOscuro
    );
  }

  //cerrar sesion
  cerrarSesion() {
    localStorage.removeItem('swapcloset-rol-demo');

    this.router.navigateByUrl('/home', {
      replaceUrl: true
    });
  }
}

