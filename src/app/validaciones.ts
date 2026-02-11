import { AbstractControl, ValidationErrors } from '@angular/forms';

export class Validaciones {

    static validarString(min: number, max: number | null) {
        return (control: AbstractControl): ValidationErrors | null => {
            const cadena = control.value;

            if (cadena == "" && min == 0) {
                return null;
            }

            if (min == 0 && max != null) {
                if ((isNaN(cadena) && cadena.length <= max) || cadena == "") {
                    return null;
                }
            }

            if (min > 0 && max == null) {
                if (isNaN(cadena) && cadena.length >= min) {
                    return null;
                }
            }

            if (min > 0 && max != null) {
                if (isNaN(cadena) && cadena.length >= min && cadena.length <= max) {
                    return null;
                }
            }

            return { validarString: true };
        };
    }

    static validarDNI(control: AbstractControl): ValidationErrors | null {
        var regex = /^[0-9]{8}[A-Z]$/;
        var letrasArray = "TRWAGMYFPDXBNJZSQVHLCKE";
        const dni = control.value;

        if (dni == "") {
            return null;
        }

        if (!regex.test(dni)) {
            return { validarDNI: true };
        }

        var numeroDni = parseInt(dni.substring(0, 8), 10);
        var letraDni = letrasArray[numeroDni % 23];

        if (letraDni != dni.substring(8)) {
            return { validarDNI: true };
        }

        return null;
    }

    static validarNIE(control: AbstractControl): ValidationErrors | null {
        var regex = /^[XYZ][0-9]{7}[A-Z]$/;
        var letrasArray = "TRWAGMYFPDXBNJZSQVHLCKE";
        const nie = control.value;

        if (nie == "") {
            return null;
        }

        if (!regex.test(nie)) {
            return { validarNIE: true };
        }

        var primerLetra = nie.substring(0, 1);
        var numeroNie = nie.substring(1, 8);

        if (primerLetra == "X") {
            numeroNie = "0" + numeroNie;
        } else if (primerLetra == "Y") {
            numeroNie = "1" + numeroNie;
        } else if (primerLetra == "Z") {
            numeroNie = "2" + numeroNie;
        }

        var numeroNieInt = parseInt(numeroNie, 10);
        var letraNie = letrasArray[numeroNieInt % 23];

        if (letraNie != nie.substring(8)) {
            return { validarNIE: true };
        }

        return null;
    }

    static validarDNIoNIE(control: AbstractControl): ValidationErrors | null {
        const valor = control.value;

        if (valor == "") {
            return null;
        }

        const errorDNI = Validaciones.validarDNI(control);
        const errorNIE = Validaciones.validarNIE(control);

        if (errorDNI == null || errorNIE == null) {
            return null;
        }

        return { validarDNIoNIE: true };
    }


    static validarHora(control: AbstractControl): ValidationErrors | null {
        const hora = control.value;

        if (hora == "") {
            return null;
        }

        var regex = /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/;
        if (!regex.test(hora)) {
            return { validarHora: true };
        }

        return null;
    }

    static validarFecha(control: AbstractControl): ValidationErrors | null {
        const fecha = control.value;

        if (fecha == "") {
            return null;
        }

        var regex = /^[0-9]{2}\/[0-9]{2}\/[0-9]{4}$/;
        if (!regex.test(fecha)) {
            return { validarFecha: true };
        }

        var dia = parseInt(fecha.substring(0, 2), 10);
        var mes = parseInt(fecha.substring(3, 5), 10);
        var year = parseInt(fecha.substring(6, 10), 10);

        if (mes < 1 || mes > 12) {
            return { validarFecha: true };
        }

        var esBisiesto = (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);

        if (mes === 2) {
            if (esBisiesto) {
                if (dia < 1 || dia > 29) {
                    return { validarFecha: true };
                }
            } else {
                if (dia < 1 || dia > 28) {
                    return { validarFecha: true };
                }
            }
        } else if ([4, 6, 9, 11].includes(mes)) {
            if (dia < 1 || dia > 30) {
                return { validarFecha: true };
            }
        } else {
            if (dia < 1 || dia > 31) {
                return { validarFecha: true };
            }
        }

        var miFecha = new Date(year, mes - 1, dia);
        var fechaActual = new Date();

        if (miFecha >= fechaActual) {
            return { validarFecha: true };
        }

        return null;
    }
}
