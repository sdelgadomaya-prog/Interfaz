
import { Component } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  standalone: true,
  imports: [IonApp, IonRouterOutlet]
})
export class AppComponent {

  constructor() {
    this.cargarTema();
  }

  // CARGAR EL MODO GUARDADO AL INICIAR LA APP
  cargarTema() {

    const modoOscuro =
      localStorage.getItem('modoOscuro') === 'true';

    document.documentElement.classList.toggle(
      'ion-palette-dark',
      modoOscuro
    );

  }

}
