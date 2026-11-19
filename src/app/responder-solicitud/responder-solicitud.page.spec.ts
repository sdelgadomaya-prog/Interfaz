import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ResponderSolicitudPage } from './responder-solicitud.page';

describe('ResponderSolicitudPage', () => {
  let component: ResponderSolicitudPage;
  let fixture: ComponentFixture<ResponderSolicitudPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ResponderSolicitudPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
