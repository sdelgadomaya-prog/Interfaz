import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';

@Component({
  selector: 'app-responder-solicitud',
  templateUrl: './responder-solicitud.page.html',
  styleUrls: ['./responder-solicitud.page.scss'],
  standalone: true,
  imports: [IonContent, RouterLink]
})
export class ResponderSolicitudPage {

  private ruta = inject(ActivatedRoute);
  private router = inject(Router);

  id = this.ruta.snapshot.paramMap.get('id');
  tipo = this.ruta.snapshot.paramMap.get('tipo');

  responder(estado: string) {
    localStorage.setItem('solicitud-' + this.id,
      JSON.stringify({
        tipo: this.tipo,
        estado: estado
      })
    );
    this.router.navigate(['/conversacion', this.id]);
  }
}
