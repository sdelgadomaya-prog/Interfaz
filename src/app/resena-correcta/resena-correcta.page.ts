import { Component, inject } from '@angular/core';
import {
  ActivatedRoute,
  RouterLink
} from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';

import {
  checkmarkOutline,
  searchOutline,
  chatbubbleOutline,
  addOutline,
  personOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-resena-correcta',
  templateUrl: './resena-correcta.page.html',
  styleUrls: ['./resena-correcta.page.scss'],
  standalone: true,
  imports: [IonContent, IonIcon, RouterLink]
})
export class ResenaCorrectaPage {
  private ruta = inject(ActivatedRoute);
  usuarioId = '';

  constructor() {
    addIcons({
      checkmarkOutline,
      searchOutline,
      chatbubbleOutline,
      addOutline,
      personOutline
    });
  }

  ionViewWillEnter() {
    this.usuarioId =
      this.ruta.snapshot.queryParamMap.get('usuario') || '';
  }

  get rutaContinuar(): string {
    return this.usuarioId
      ? '/conversacion/' + this.usuarioId
      : '/chats';
  }
}
