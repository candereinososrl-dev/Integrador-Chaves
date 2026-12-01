<template>
  <main class="pagina-error">
    <div>
      <h1>404</h1>
      <p class="muted" style="margin: 8px 0 20px">La página que buscás no existe.</p>
      <RouterLink class="btn btn-primario" :to="{ name: 'incidencias' }">Volver al inicio</RouterLink>
    </div>
  </main>
</template>
