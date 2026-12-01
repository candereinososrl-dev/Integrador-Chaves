<script setup>
import { useConfirmacion } from '@/composables/useConfirmacion';
import DialogoModal from '@/components/DialogoModal.vue';

const { estado, responder } = useConfirmacion();
</script>

<template>
  <DialogoModal :abierto="estado.abierto" tamanio="chico" etiquetado-por="confirmacion-titulo" @cerrar="responder(false)">
    <div class="dialogo-cabecera">
      <h2 id="confirmacion-titulo">{{ estado.titulo }}</h2>
    </div>
    <div class="dialogo-cuerpo">
      <p class="muted">{{ estado.mensaje }}</p>
    </div>
    <div class="dialogo-pie">
      <button type="button" class="btn btn-secundario" @click="responder(false)">Cancelar</button>
      <button type="button" class="btn" :class="estado.peligro ? 'btn-peligro' : 'btn-primario'" autofocus @click="responder(true)">
        {{ estado.textoBoton }}
      </button>
    </div>
  </DialogoModal>
</template>
