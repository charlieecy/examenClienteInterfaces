import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Validaciones } from './validaciones';
import { HttpClient, HttpClientModule } from '@angular/common/http';

interface Ciudad {
  ciudad: string;
  km: number;
}

interface RegistroViaje {
  fecha: string;
  ciudad: string;
  km: number;
}

@Component({
  selector: 'app-root',
  imports: [CommonModule, ReactiveFormsModule, HttpClientModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  kilometrajeForm!: FormGroup;
  registrosViajes: RegistroViaje[] = [];
  mostrarModal: boolean = false;

  constructor(private fb: FormBuilder, private http: HttpClient) { }

  ngOnInit(): void {
    const saved = localStorage.getItem('kilometraje-viajes');
    if (saved) {
      try {
        const loadedTrips = JSON.parse(saved);
        this.registrosViajes = loadedTrips.filter((v: any) => v.fecha && v.ciudad && v.km !== undefined);

        if (this.registrosViajes.length !== loadedTrips.length) {
          this.saveToLocalStorage();
        }
      } catch (e) {
        this.registrosViajes = [];
        localStorage.removeItem('kilometraje-viajes');
      }
    }

    this.kilometrajeForm = this.fb.group({
      nombre: ['', [Validators.required, Validaciones.validarString(2, 100)]],
      dni: ['', [Validators.required, Validaciones.validarDNIoNIE]],
      horaInicio: ['', [Validators.required, Validaciones.validarHora]],
      horaFinal: ['', [Validators.required, Validaciones.validarHora]],
      numeroHoras: [{ value: '', disabled: true }],
      fecha: ['', [Validators.required, Validaciones.validarFecha]],
      ciudad: ['', Validators.required],
      km: [{ value: '', disabled: true }]
    });

    const horaInicioControl = this.kilometrajeForm.get('horaInicio');
    if (horaInicioControl) {
      horaInicioControl.valueChanges.subscribe(() => {
        this.calcularHoras();
      });
    }

    const horaFinalControl = this.kilometrajeForm.get('horaFinal');
    if (horaFinalControl) {
      horaFinalControl.valueChanges.subscribe(() => {
        this.calcularHoras();
      });
    }

    const ciudadControl = this.kilometrajeForm.get('ciudad');
    if (ciudadControl) {
      ciudadControl.valueChanges.subscribe(ciudad => {
        const kmControl = this.kilometrajeForm.get('km');
        if (!kmControl) {
          return;
        }

        if (ciudad) {
          this.http.get<Ciudad[]>('ciudades.json').subscribe(data => {
            const ciudadSeleccionada = data.find(c => c.ciudad === ciudad);
            if (ciudadSeleccionada) {
              kmControl.setValue(ciudadSeleccionada.km);
            } else {
              kmControl.setValue('');
            }
          });
        } else {
          kmControl.setValue('');
        }
      });
    }
  }

  calcularHoras(): void {
    const horaInicioControl = this.kilometrajeForm.get('horaInicio');
    const horaFinalControl = this.kilometrajeForm.get('horaFinal');
    const numeroHorasControl = this.kilometrajeForm.get('numeroHoras');

    if (!horaInicioControl || !horaFinalControl || !numeroHorasControl) {
      return;
    }

    const horaInicio = horaInicioControl.value;
    const horaFinal = horaFinalControl.value;

    if (!horaInicio || !horaFinal) {
      numeroHorasControl.setValue('');
      return;
    }

    if (horaInicioControl.errors || horaFinalControl.errors) {
      numeroHorasControl.setValue('');
      return;
    }

    const [horaI, minI] = horaInicio.split(':').map(Number);
    const [horaF, minF] = horaFinal.split(':').map(Number);

    const inicio = horaI * 60 + minI;
    const final = horaF * 60 + minF;

    if (final > inicio) {
      const diferencia = final - inicio;
      const horas = Math.floor(diferencia / 60);
      const minutos = diferencia % 60;
      numeroHorasControl.setValue(`${horas}:${minutos.toString().padStart(2, '0')}`);
    } else {
      numeroHorasControl.setValue('');
    }
  }

  get puedeAnadir(): boolean {
    const fechaControl = this.kilometrajeForm.get('fecha');
    const ciudadControl = this.kilometrajeForm.get('ciudad');
    const kmControl = this.kilometrajeForm.get('km');

    if (!fechaControl || !ciudadControl || !kmControl) {
      return false;
    }

    if (!fechaControl.valid || !fechaControl.value) {
      return false;
    }

    if (!ciudadControl.valid || !ciudadControl.value) {
      return false;
    }

    if (!kmControl.value) {
      return false;
    }

    return true;
  }

  anadirViaje(): void {
    if (!this.puedeAnadir) {
      return;
    }

    const fechaControl = this.kilometrajeForm.get('fecha');
    const ciudadControl = this.kilometrajeForm.get('ciudad');
    const kmControl = this.kilometrajeForm.get('km');

    if (!fechaControl || !ciudadControl || !kmControl) {
      return;
    }

    const nuevoRegistro: RegistroViaje = {
      fecha: fechaControl.value,
      ciudad: ciudadControl.value,
      km: kmControl.value
    };

    this.registrosViajes.push(nuevoRegistro);

    this.kilometrajeForm.patchValue({
      fecha: '',
      ciudad: '',
      km: ''
    });

    fechaControl.markAsUntouched();
    ciudadControl.markAsUntouched();
    kmControl.markAsUntouched();

    this.saveToLocalStorage();
  }

  borrarViaje(index: number): void {
    this.registrosViajes.splice(index, 1);
    this.saveToLocalStorage();
  }

  get kmTotales(): number {
    let total = 0;
    for (let i = 0; i < this.registrosViajes.length; i++) {
      total = total + this.registrosViajes[i].km;
    }
    return total;
  }

  get importeTotal(): number {
    const total = this.kmTotales * 0.23;
    return total;
  }

  get puedeGrabar(): boolean {
    const nombreControl = this.kilometrajeForm.get('nombre');
    const dniControl = this.kilometrajeForm.get('dni');
    const horaInicioControl = this.kilometrajeForm.get('horaInicio');
    const horaFinalControl = this.kilometrajeForm.get('horaFinal');
    const numeroHorasControl = this.kilometrajeForm.get('numeroHoras');

    if (!nombreControl || !dniControl || !horaInicioControl || !horaFinalControl || !numeroHorasControl) {
      return false;
    }

    if (!nombreControl.valid || !nombreControl.value) {
      return false;
    }

    if (!dniControl.valid || !dniControl.value) {
      return false;
    }

    if (!horaInicioControl.valid || !horaInicioControl.value) {
      return false;
    }

    if (!horaFinalControl.valid || !horaFinalControl.value) {
      return false;
    }

    if (!numeroHorasControl.value) {
      return false;
    }

    return true;
  }

  grabar(): void {
    if (this.puedeGrabar) {
      this.mostrarModal = true;
    }
  }

  cerrarModal(): void {
    this.mostrarModal = false;
  }

  get datosFormulario() {
    return this.kilometrajeForm.getRawValue();
  }

  tieneError(campo: string): boolean {
    const control = this.kilometrajeForm.get(campo);
    if (!control) {
      return false;
    }
    if (!control.invalid) {
      return false;
    }
    if (!control.touched) {
      return false;
    }
    return true;
  }

  saveToLocalStorage(): void {
    localStorage.setItem('kilometraje-viajes', JSON.stringify(this.registrosViajes));
  }
}
