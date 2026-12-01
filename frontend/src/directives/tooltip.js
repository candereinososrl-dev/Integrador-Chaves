// Directiva v-tooltip="'texto'": muestra un globo con información al pasar el mouse o enfocar
let globo = null;

function obtenerGlobo() {
  if (!globo) {
    globo = document.createElement('div');
    globo.className = 'tooltip';
    globo.setAttribute('role', 'tooltip');
    globo.hidden = true;
    document.body.append(globo);
  }
  return globo;
}

function mostrar(texto, x, y) {
  const elemento = obtenerGlobo();
  elemento.textContent = texto;
  elemento.style.left = `${x}px`;
  elemento.style.top = `${y}px`;
  elemento.hidden = false;
}

const ocultar = () => {
  if (globo) globo.hidden = true;
};

export const vTooltip = {
  mounted(el, binding) {
    el._tooltipTexto = binding.value;
    el._tooltipEventos = {
      mousemove: (e) => mostrar(el._tooltipTexto, e.clientX, e.clientY),
      mouseleave: ocultar,
      focus: () => {
        const r = el.getBoundingClientRect();
        mostrar(el._tooltipTexto, r.left + r.width / 2, r.top);
      },
      blur: ocultar,
    };
    Object.entries(el._tooltipEventos).forEach(([evento, fn]) => el.addEventListener(evento, fn));
  },
  updated(el, binding) {
    el._tooltipTexto = binding.value;
  },
  beforeUnmount(el) {
    Object.entries(el._tooltipEventos || {}).forEach(([evento, fn]) => el.removeEventListener(evento, fn));
    ocultar();
  },
};
