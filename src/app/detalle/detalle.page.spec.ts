
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, beforeEach, it, expect } from 'vitest';
import { DetallePage } from './detalle.page';

describe('DetallePage', () => {

  let component: DetallePage;
  let fixture: ComponentFixture<DetallePage>;

  beforeEach(async () => {

    // Preparamos el componente para las pruebas
    await TestBed.configureTestingModule({
      imports: [DetallePage]
    }).compileComponents();

    // Creamos el componente
    fixture = TestBed.createComponent(DetallePage);

    component = fixture.componentInstance;

    // Detectamos los cambios
    fixture.detectChanges();

  });

  // Comprobamos que la página se crea correctamente
  it('should create', () => {

    expect(component).toBeTruthy();

  });

});
