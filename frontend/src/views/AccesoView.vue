<script setup>
// Pantalla de acceso: inicio de sesión (/login) y creación de cuenta (/registro)
import { ref, reactive, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { REGLAS } from '@/utils/constantes';
import { validar, soloErrores } from '@/utils/validaciones';
import { asignarErrores, aplicarErrorApi, limpiarErrores, enfocarPrimerError } from '@/utils/formularios';
import Icono from '@/components/Icono.vue';
import CampoFormulario from '@/components/CampoFormulario.vue';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();

const esRegistro = computed(() => route.name === 'registro');
const sesionExpirada = computed(() => route.query.sesion === 'expirada');

const formulario = ref(null);
const enviando = ref(false);
const errorGeneral = ref('');
const errores = reactive({});
const verPassword = ref(false);

const login = reactive({ email: '', password: '' });
const registro = reactive({ nombre: '', email: '', password: '', confirmacion: '' });

const USUARIOS_DEMO = [
  { email: 'admin@empresa.com', password: 'Admin123', rol: 'Administrador' },
  { email: 'soporte@empresa.com', password: 'Soporte123', rol: 'Administrador' },
  { email: 'juan.perez@empresa.com', password: 'Empleado123', rol: 'Empleado' },
  { email: 'maria.lopez@empresa.com', password: 'Empleado123', rol: 'Empleado' },
];

// Al cambiar de pestaña se limpian los mensajes
watch(esRegistro, () => {
  limpiarErrores(errores);
  errorGeneral.value = '';
  verPassword.value = false;
});

function irA(nombre) {
  router.replace({ name: nombre, query: route.query.volver ? { volver: route.query.volver } : {} });
}

function usarDemo(usuario) {
  if (esRegistro.value) irA('login');
  login.email = usuario.email;
  login.password = usuario.password;
}

function entrar() {
  const volver = typeof route.query.volver === 'string' && route.query.volver.startsWith('/') ? route.query.volver : null;
  router.replace(volver || { name: 'incidencias' });
}

async function enviarLogin() {
  errorGeneral.value = '';
  const encontrados = soloErrores({
    email: validar.email(login.email),
    password: validar.requerido(login.password, 'La contraseña es obligatoria'),
  });
  asignarErrores(errores, encontrados);
  if (Object.keys(encontrados).length) return enfocarPrimerError(formulario.value);

  enviando.value = true;
  try {
    await auth.iniciarSesion({ email: login.email.trim(), password: login.password });
    entrar();
  } catch (error) {
    errorGeneral.value = aplicarErrorApi(error, errores, ['email', 'password']);
    enfocarPrimerError(formulario.value);
  } finally {
    enviando.value = false;
  }
}

async function enviarRegistro() {
  errorGeneral.value = '';
  const encontrados = soloErrores({
    nombre: validar.longitud(registro.nombre, REGLAS.nombre, 'El nombre'),
    email: validar.email(registro.email),
    password: validar.password(registro.password),
    confirmacion: registro.confirmacion !== registro.password ? 'Las contraseñas no coinciden' : null,
  });
  asignarErrores(errores, encontrados);
  if (Object.keys(encontrados).length) return enfocarPrimerError(formulario.value);

  enviando.value = true;
  try {
    await auth.registrarse({
      nombre: registro.nombre.trim(),
      email: registro.email.trim(),
      password: registro.password,
    });
    entrar();
  } catch (error) {
    errorGeneral.value = aplicarErrorApi(error, errores, ['nombre', 'email', 'password']);
    enfocarPrimerError(formulario.value);
  } finally {
    enviando.value = false;
  }
}
</script>

<template>
  <main class="acceso">
    <section class="acceso-lateral">
      <div>
        <span class="logo">
          <span class="logo-icono"><Icono nombre="monitor" /></span>
          Mesa de Ayuda IT
        </span>
        <h1>Reportá y seguí tus problemas informáticos</h1>
        <p>Registrá incidencias, consultá su estado en todo momento y dejá que el equipo técnico se encargue de resolverlas.</p>
        <ul>
          <li><Icono nombre="check" />Reportes con categoría y prioridad</li>
          <li><Icono nombre="check" />Seguimiento del estado con historial completo</li>
          <li><Icono nombre="check" />Panel de estadísticas para el equipo técnico</li>
        </ul>
      </div>
      <p class="acceso-pie">Trabajo Práctico Integrador · Sistema de Gestión de Incidencias</p>
    </section>

    <section class="acceso-principal">
      <div class="acceso-caja">
        <div class="pestanias" role="tablist" aria-label="Acceso">
          <button type="button" role="tab" :aria-selected="!esRegistro" @click="irA('login')">Iniciar sesión</button>
          <button type="button" role="tab" :aria-selected="esRegistro" @click="irA('registro')">Crear cuenta</button>
        </div>

        <div v-if="sesionExpirada && !esRegistro" class="alerta alerta-aviso">Tu sesión expiró. Volvé a iniciar sesión.</div>

        <!-- ============ Inicio de sesión ============ -->
        <form v-if="!esRegistro" ref="formulario" class="form-acceso" novalidate @submit.prevent="enviarLogin">
          <h2>Bienvenido/a</h2>
          <p class="muted" style="margin-bottom: 22px">Ingresá con tu cuenta de la empresa.</p>
          <div v-if="errorGeneral" class="alerta alerta-error" role="alert">{{ errorGeneral }}</div>

          <CampoFormulario id="login-email" etiqueta="Email" :error="errores.email">
            <input
              id="login-email"
              v-model="login.email"
              class="input"
              type="email"
              autocomplete="email"
              maxlength="150"
              placeholder="nombre@empresa.com"
              :aria-invalid="!!errores.email"
              aria-describedby="login-email-error"
            />
          </CampoFormulario>

          <CampoFormulario id="login-password" etiqueta="Contraseña" :error="errores.password">
            <div class="input-con-boton">
              <input
                id="login-password"
                v-model="login.password"
                class="input"
                :type="verPassword ? 'text' : 'password'"
                autocomplete="current-password"
                maxlength="72"
                :aria-invalid="!!errores.password"
                aria-describedby="login-password-error"
              />
              <button type="button" :aria-label="verPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'" @click="verPassword = !verPassword">
                <Icono :nombre="verPassword ? 'ojoTachado' : 'ojo'" />
              </button>
            </div>
          </CampoFormulario>

          <button class="btn btn-primario" :class="{ cargando: enviando }" type="submit" :disabled="enviando">Ingresar</button>
        </form>

        <!-- ============ Registro ============ -->
        <form v-else ref="formulario" class="form-acceso" novalidate @submit.prevent="enviarRegistro">
          <h2>Crear una cuenta</h2>
          <p class="muted" style="margin-bottom: 22px">Las cuentas nuevas se crean con rol <strong>empleado</strong>.</p>
          <div v-if="errorGeneral" class="alerta alerta-error" role="alert">{{ errorGeneral }}</div>

          <CampoFormulario id="reg-nombre" etiqueta="Nombre y apellido" :error="errores.nombre">
            <input id="reg-nombre" v-model="registro.nombre" class="input" autocomplete="name" maxlength="100" :aria-invalid="!!errores.nombre" />
          </CampoFormulario>

          <CampoFormulario id="reg-email" etiqueta="Email" :error="errores.email">
            <input
              id="reg-email"
              v-model="registro.email"
              class="input"
              type="email"
              autocomplete="email"
              maxlength="150"
              placeholder="nombre@empresa.com"
              :aria-invalid="!!errores.email"
            />
          </CampoFormulario>

          <CampoFormulario id="reg-password" etiqueta="Contraseña" :error="errores.password" ayuda="Mínimo 8 caracteres, con al menos una letra y un número.">
            <div class="input-con-boton">
              <input
                id="reg-password"
                v-model="registro.password"
                class="input"
                :type="verPassword ? 'text' : 'password'"
                autocomplete="new-password"
                maxlength="72"
                :aria-invalid="!!errores.password"
                aria-describedby="reg-password-ayuda"
              />
              <button type="button" :aria-label="verPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'" @click="verPassword = !verPassword">
                <Icono :nombre="verPassword ? 'ojoTachado' : 'ojo'" />
              </button>
            </div>
          </CampoFormulario>

          <CampoFormulario id="reg-confirmacion" etiqueta="Repetir contraseña" :error="errores.confirmacion">
            <input
              id="reg-confirmacion"
              v-model="registro.confirmacion"
              class="input"
              :type="verPassword ? 'text' : 'password'"
              autocomplete="new-password"
              maxlength="72"
              :aria-invalid="!!errores.confirmacion"
            />
          </CampoFormulario>

          <button class="btn btn-primario" :class="{ cargando: enviando }" type="submit" :disabled="enviando">Crear cuenta</button>
        </form>

        <details class="usuarios-demo">
          <summary>Usuarios de prueba</summary>
          <ul>
            <li v-for="u in USUARIOS_DEMO" :key="u.email">
              <button type="button" @click="usarDemo(u)">
                <span>{{ u.email }}</span><span class="muted">{{ u.rol }}</span>
              </button>
            </li>
          </ul>
        </details>
      </div>
    </section>
  </main>
</template>
