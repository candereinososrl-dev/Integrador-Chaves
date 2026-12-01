// Validaciones del frontend (el backend vuelve a validar todo)
import { REGLAS } from './constantes';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const validar = {
  email(valor = '') {
    if (!valor.trim()) return 'El email es obligatorio';
    if (!EMAIL_REGEX.test(valor.trim()) || valor.length > REGLAS.email.max) {
      return 'Ingresá un email válido (ej: nombre@empresa.com)';
    }
    return null;
  },
  password(valor = '') {
    if (!valor) return 'La contraseña es obligatoria';
    if (valor.length < REGLAS.password.min) return `Debe tener al menos ${REGLAS.password.min} caracteres`;
    if (valor.length > REGLAS.password.max) return `No puede superar los ${REGLAS.password.max} caracteres`;
    if (!/[A-Za-z]/.test(valor) || !/\d/.test(valor)) return 'Debe incluir al menos una letra y un número';
    return null;
  },
  /** Valida largo mínimo/máximo. "nombreCampo" se usa en el mensaje (ej: "El título") */
  longitud(valor = '', { min = 0, max = Infinity }, nombreCampo) {
    const largo = valor.trim().length;
    if (min > 0 && largo === 0) return `Completá ${nombreCampo.toLowerCase()}`;
    if (largo < min) return `${nombreCampo} debe tener al menos ${min} caracteres`;
    if (largo > max) return `${nombreCampo} no puede superar los ${max} caracteres`;
    return null;
  },
  requerido(valor, mensaje) {
    return String(valor ?? '').trim() ? null : mensaje;
  },
};

/**
 * Recibe { campo: mensaje | null } y devuelve solo los campos con error.
 * Ej: soloErrores({ titulo: 'Muy corto', descripcion: null }) → { titulo: 'Muy corto' }
 */
export const soloErrores = (resultado) => Object.fromEntries(Object.entries(resultado).filter(([, mensaje]) => mensaje));
