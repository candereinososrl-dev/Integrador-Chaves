// Formateo de fechas, números y textos
const formatoFechaHora = new Intl.DateTimeFormat('es-AR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});
const formatoFecha = new Intl.DateTimeFormat('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });
const formatoNumero = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 1 });
const relativo = new Intl.RelativeTimeFormat('es', { numeric: 'auto' });

export const formatearFechaHora = (iso) => (iso ? formatoFechaHora.format(new Date(iso)) : '—');
export const formatearFecha = (iso) => (iso ? formatoFecha.format(new Date(iso)) : '—');
export const formatearNumero = (n) => formatoNumero.format(n);

export function fechaRelativa(iso) {
  const segundos = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (segundos < 60) return 'recién';
  if (segundos < 3600) return relativo.format(-Math.floor(segundos / 60), 'minute');
  if (segundos < 86400) return relativo.format(-Math.floor(segundos / 3600), 'hour');
  if (segundos < 86400 * 30) return relativo.format(-Math.floor(segundos / 86400), 'day');
  return formatearFecha(iso);
}

/** "1 incidencia" / "3 incidencias" */
export const plural = (n, singular, pluralTexto) => `${formatearNumero(n)} ${n === 1 ? singular : pluralTexto}`;

export const porcentaje = (parte, total) => (total ? Math.round((parte / total) * 1000) / 10 : 0);

export function iniciales(nombre = '') {
  return nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0].toUpperCase())
    .join('');
}

export function debounce(fn, ms = 350) {
  let temporizador;
  return (...args) => {
    clearTimeout(temporizador);
    temporizador = setTimeout(() => fn(...args), ms);
  };
}
