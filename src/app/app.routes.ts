
import { inject } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';

// Comprobamos el rol antes de entrar al panel
const soloAdministrador: CanActivateFn = () => {

  const router = inject(Router);
  const rol = localStorage.getItem('swapcloset-rol-demo');

  if (rol === 'ADMIN') {
    return true;
  }

  // Si no es administrador, volvemos al inicio
  return router.createUrlTree(['/home']);
};

export const routes: Routes = [

  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full'
  },

  {
    path: 'home',
    loadComponent: () =>
      import('./home/home.page')
        .then(m => m.HomePage)
  },

  {
    path: 'principal',
    loadComponent: () =>
      import('./principal/principal.page')
        .then(m => m.PrincipalPage)
  },

  /*// PANEL DE ADMINISTRACION
  {
    path: 'administrador',
    canActivate: [soloAdministrador],
    loadComponent: () =>
      import('./administrador/administrador.page')
        .then(m => m.AdministradorPage)
  },
*/
  {
    path: 'registro',
    loadComponent: () =>
      import('./registro/registro.page')
        .then(m => m.RegistroPage)
  },

  {
    path: 'politica',
    loadComponent: () =>
      import('./politica/politica.page')
        .then(m => m.PoliticaPage)
  },

  {
    path: 'recuperar',
    loadComponent: () =>
      import('./recuperar/recuperar.page')
        .then(m => m.RecuperarPage)
  },

  {
    path: 'detalle/:id',
    loadComponent: () =>
      import('./detalle/detalle.page')
        .then(m => m.DetallePage)
  },

  {
    path: 'chats',
    loadComponent: () =>
      import('./chats/chats.page')
        .then(m => m.ChatsPage)
  },

  {
    path: 'favoritos',
    loadComponent: () =>
      import('./favoritos/favoritos.page')
        .then(m => m.FavoritosPage)
  },

  {
    path: 'conversacion/:id',
    loadComponent: () =>
      import('./conversacion/conversacion.page')
        .then(m => m.ConversacionPage)
  },

  {
    path: 'solicitud/:tipo/:id',
    loadComponent: () =>
      import('./solicitud/solicitud.page')
        .then(m => m.SolicitudPage)
  },

  {
    path: 'responder-solicitud/:tipo/:id',
    loadComponent: () =>
      import('./responder-solicitud/responder-solicitud.page')
        .then(m => m.ResponderSolicitudPage)
  },

  {
    path: 'publicar-prenda',
    loadComponent: () =>
      import('./publicar-prenda/publicar-prenda.page')
        .then(m => m.PublicarPrendaPage)
  },

  {
    path: 'perfil',
    loadComponent: () =>
      import('./perfil/perfil.page')
        .then(m => m.PerfilPage)
  },

  {
    path: 'editar-perfil',
    loadComponent: () =>
      import('./editar-perfil/editar-perfil.page')
        .then(m => m.EditarPerfilPage)
  },

  {
    path: 'valorar',
    loadComponent: () =>
      import('./valorar/valorar.page')
        .then(m => m.ValorarPage)
  },

  {
    path: 'resena-correcta',
    loadComponent: () =>
      import('./resena-correcta/resena-correcta.page')
        .then(m => m.ResenaCorrectaPage)
  },

  {
    path: 'outfit',
    loadComponent: () =>
      import('./outfit/outfit.page').then(m => m.OutfitPage),
  },


  {
    path: 'usuario/:id',
    loadComponent: () =>
      import('./usuario-publico/usuario-publico.page')
        .then(m => m.UsuarioPublicoPage)
  },


  {
    path: 'mis-solicitudes',
    loadComponent: () =>
      import('./mis-solicitudes/mis-solicitudes.page')
        .then(m => m.MisSolicitudesPage)
  },


  {
    path: 'editar-estilos',
    loadComponent: () =>
      import('./editar-estilos/editar-estilos.page')
        .then(m => m.EditarEstilosPage)
  },



  /*
    {
      path: 'informes',
      loadComponent: () =>
        import('./informes/informes.page')
          .then(m => m.InformesPage),
      canActivate: [soloAdministrador]
    },
  */
];
