<script setup>
import TablaUsuarios from '@/components/administracion/TablaUsuarios.vue';
import GestionCategorias from '@/components/administracion/GestionCategorias.vue';
</script>

<template>
  <section>
    <div class="encabezado-vista">
      <div>
        <h1>Administración</h1>
        <p>Gestión de usuarios, roles y categorías.</p>
      </div>
    </div>

    <div class="admin-grilla">
      <div class="tarjeta">
        <div class="tarjeta-cabecera">
          <div>
            <h2>Usuarios</h2>
            <p class="grafico-subtitulo">Los administradores forman el personal técnico y pueden recibir incidencias asignadas.</p>
          </div>
        </div>
        <TablaUsuarios />
      </div>
      <GestionCategorias />
    </div>
  </section>
</template>
