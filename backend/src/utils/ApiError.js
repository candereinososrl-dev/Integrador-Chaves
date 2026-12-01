// Error controlado de la API: incluye el código de estado HTTP a devolver
class ApiError extends Error {
  /**
   * @param {number} estado   Código HTTP (400, 401, 403, 404, 409...)
   * @param {string} mensaje  Mensaje legible para el usuario
   * @param {Array<{campo: string, mensaje: string}>} [detalles] Errores de validación
   */
  constructor(estado, mensaje, detalles) {
    super(mensaje);
    this.name = 'ApiError';
    this.estado = estado;
    this.detalles = detalles;
  }

  static solicitudInvalida(mensaje = 'Solicitud inválida', detalles) {
    return new ApiError(400, mensaje, detalles);
  }

  static noAutenticado(mensaje = 'Debés iniciar sesión') {
    return new ApiError(401, mensaje);
  }

  static prohibido(mensaje = 'No tenés permisos para realizar esta acción') {
    return new ApiError(403, mensaje);
  }

  static noEncontrado(mensaje = 'Recurso no encontrado') {
    return new ApiError(404, mensaje);
  }

  static conflicto(mensaje) {
    return new ApiError(409, mensaje);
  }
}

module.exports = ApiError;
