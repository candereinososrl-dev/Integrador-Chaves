<script setup>
// Panel de estadísticas: global para administradores, propio para empleados
import { ref, computed, onMounted } from 'vue';
import { estadisticasApi } from '@/services/api';
import { useAuthStore } from '@/stores/auth';
import { PRIORIDADES, ETIQUETA_PRIORIDAD } from '@/utils/constantes';
import { formatearNumero, plural } from '@/utils/formato';
import Icono from '@/components/Icono.vue';
import EstadoVacio from '@/components/EstadoVacio.vue';
import IndicadorCarga from '@/components/IndicadorCarga.vue';
import TarjetaKpi from '@/components/estadisticas/TarjetaKpi.vue';
import BarraSegmentada from '@/components/estadisticas/BarraSegmentada.vue';
import BarrasHorizontales from '@/components/estadisticas/BarrasHorizontales.vue';
import MapaCalor from '@/components/estadisticas/MapaCalor.vue';

const auth = useAuthStore();
const estadisticas = ref(null);
const cargando = ref(false);
const error = ref('');

async function cargar() {
  cargando.value = true;
  error.value = '';
  try {
    estadisticas.value = await estadisticasApi.obtener();
  } catch (e) {
    error.value = e.message;
  } finally {
    cargando.value = false;
  }
}

const porPrioridad = computed(() =>
  PRIORIDADES.map((p) => ({ nombre: ETIQUETA_PRIORIDAD[p], cantidad: estadisticas.value.porPrioridad[p] })),
);

const duracion = computed(() => {
  const horas = estadisticas.value?.tiempoPromedioResolucionHoras;
  if (horas === null || horas === undefined) return { valor: '—', unidad: '' };
  if (horas < 1) return { valor: formatearNumero(Math.round(horas * 60)), unidad: 'min' };
  if (horas < 48) return { valor: formatearNumero(horas), unidad: horas === 1 ? 'hora' : 'horas' };
  return { valor: formatearNumero(Math.round((horas / 24) * 10) / 10), unidad: 'días' };
});

onMounted(cargar);
</script>

<template>
  <section>
    <div class="encabezado-vista">
      <div>
        <h1>Estadísticas</h1>
        <p>{{ auth.esAdmin ? 'Resumen de todas las incidencias del sistema.' : 'Resumen de las incidencias que reportaste.' }}</p>
      </div>
      <button class="btn btn-secundario btn-sm" :class="{ cargando: cargando && estadisticas }" type="button" :disabled="cargando" @click="cargar">
        <Icono nombre="actualizar" /> Actualizar
      </button>
    </div>

    <IndicadorCarga v-if="cargando && !estadisticas" texto="Calculando estadísticas…" />

    <div v-else-if="error" class="tarjeta">
      <EstadoVacio titulo="No se pudieron cargar las estadísticas" :texto="error">
        <button class="btn btn-secundario" type="button" @click="cargar">Reintentar</button>
      </EstadoVacio>
    </div>

    <div v-else-if="estadisticas && estadisticas.total === 0" class="tarjeta">
      <EstadoVacio titulo="Todavía no hay datos" texto="Las estadísticas aparecerán cuando se registren incidencias." />
    </div>

    <div v-else-if="estadisticas" class="estadisticas-grilla">
      <div class="fila-kpi">
        <div class="tarjeta kpi-principal">
          <div>
            <div class="etiqueta-kpi">Incidencias resueltas</div>
            <div class="valor-hero">{{ formatearNumero(estadisticas.porcentajeResueltas) }}<small>%</small></div>
          </div>
          <div>
            <div
              class="medidor"
              role="meter"
              aria-label="Porcentaje de incidencias resueltas"
              aria-valuemin="0"
              aria-valuemax="100"
              :aria-valuenow="estadisticas.porcentajeResueltas"
            >
              <span :style="{ width: `${estadisticas.porcentajeResueltas}%` }"></span>
            </div>
            <p class="muted small" style="margin-top: 8px">
              {{ formatearNumero(estadisticas.porEstado.resuelta) }} de {{ plural(estadisticas.total, 'incidencia', 'incidencias') }}
            </p>
          </div>
        </div>

        <div class="kpis">
          <TarjetaKpi etiqueta="Total de incidencias" :valor="estadisticas.total" />
          <TarjetaKpi etiqueta="Pendientes" :valor="estadisticas.porEstado.pendiente" estado="pendiente" />
          <TarjetaKpi etiqueta="En proceso" :valor="estadisticas.porEstado.en_proceso" estado="en_proceso" />
          <TarjetaKpi etiqueta="Resueltas" :valor="estadisticas.porEstado.resuelta" estado="resuelta" />
          <TarjetaKpi etiqueta="Abiertas sin asignar" :valor="estadisticas.abiertasSinAsignar" />
          <TarjetaKpi etiqueta="Tiempo promedio de resolución" :valor="duracion.valor" :unidad="duracion.unidad" />
        </div>
      </div>

      <section class="tarjeta" aria-labelledby="titulo-por-estado">
        <div class="tarjeta-cabecera">
          <div>
            <h2 id="titulo-por-estado">Cantidad por estado</h2>
            <p class="grafico-subtitulo">Proporción sobre el total de {{ plural(estadisticas.total, 'incidencia', 'incidencias') }}</p>
          </div>
        </div>
        <div class="tarjeta-cuerpo">
          <BarraSegmentada :por-estado="estadisticas.porEstado" :total="estadisticas.total" />
        </div>
      </section>

      <div class="graficos-dos">
        <section class="tarjeta" aria-labelledby="titulo-por-prioridad">
          <div class="tarjeta-cabecera">
            <div>
              <h2 id="titulo-por-prioridad">Cantidad por prioridad</h2>
              <p class="grafico-subtitulo">Incidencias según su prioridad actual</p>
            </div>
          </div>
          <div class="tarjeta-cuerpo">
            <BarrasHorizontales :items="porPrioridad" :total="estadisticas.total" />
          </div>
        </section>

        <section class="tarjeta" aria-labelledby="titulo-por-categoria">
          <div class="tarjeta-cabecera">
            <div>
              <h2 id="titulo-por-categoria">Cantidad por categoría</h2>
              <p class="grafico-subtitulo">De mayor a menor cantidad</p>
            </div>
          </div>
          <div class="tarjeta-cuerpo">
            <BarrasHorizontales :items="estadisticas.porCategoria" :total="estadisticas.total" />
          </div>
        </section>
      </div>

      <section class="tarjeta" aria-labelledby="titulo-matriz">
        <div class="tarjeta-cabecera">
          <div>
            <h2 id="titulo-matriz">Estado × prioridad</h2>
            <p class="grafico-subtitulo">Cantidad de incidencias en cada combinación (más intenso = más incidencias)</p>
          </div>
        </div>
        <div class="tarjeta-cuerpo tabla-contenedor">
          <MapaCalor :estadisticas="estadisticas" />
        </div>
      </section>
    </div>
  </section>
</template>
