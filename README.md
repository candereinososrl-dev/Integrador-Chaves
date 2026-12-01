# Mesa de Ayuda IT: sistema de gestión de incidencias

Aplicación web para que los empleados de una empresa **reporten problemas informáticos** y el **personal técnico (administradores)** gestione su resolución.

Arquitectura cliente-servidor: una **API REST** en Node.js + Express con base de datos **MySQL**, y un frontend **SPA en Vue.js 3** (Vite, Vue Router y Pinia) que se comunica con la API de forma asincrónica mediante **axios** y **JSON**.

![Listado de incidencias](docs/capturas/incidencias-admin.png)

---

## Índice

1. [Funcionalidades](#funcionalidades)
2. [Tecnologías](#tecnologías)
3. [Arquitectura](#arquitectura)
4. [Estructura del proyecto](#estructura-del-proyecto)
5. [Modelo de datos](#modelo-de-datos)
6. [Instalación y configuración](#instalación-y-configuración)
7. [Ejecución](#ejecución)
8. [Usuarios de prueba](#usuarios-de-prueba)
9. [API REST](#api-rest)
10. [Reglas de permisos](#reglas-de-permisos)
11. [Validaciones](#validaciones)
12. [Manejo de errores y códigos HTTP](#manejo-de-errores-y-códigos-http)
13. [Seguridad](#seguridad)
14. [Capturas de pantalla](#capturas-de-pantalla)

---

## Funcionalidades

| # | Requerimiento | Implementación |
|---|---|---|
| 1 | Registro e inicio de sesión con dos roles (empleado y administrador) | Registro público (crea cuentas con rol **empleado**) e inicio de sesión con **JWT**. Los administradores pueden cambiar el rol de otros usuarios. |
| 2 | Registro de incidencias con título, descripción, categoría, prioridad, fecha y estado | Formulario con validación. La fecha se registra automáticamente y el estado inicial es **pendiente**. |
| 3 | Visualización, búsqueda y filtrado por categoría, prioridad y estado | Listado paginado con búsqueda por texto (título, descripción o N°), filtros combinables, filtro por asignación (admin) y ordenamiento. |
| 4 | Los empleados solo consultan y modifican sus propias incidencias mientras estén pendientes | Controlado **en el servidor**: un empleado solo ve las suyas y solo puede editarlas o eliminarlas si están en estado *pendiente*. |
| 5 | Los administradores consultan todas, las asignan, modifican la prioridad y cambian el estado | Panel de gestión en el detalle de cada incidencia: estado (pendiente, en proceso, resuelta) con comentario opcional, prioridad y asignación a un técnico. |
| 6 | Historial de cambios de estado (usuario responsable, fecha, estado anterior y posterior) | Tabla `historial_estados`. Cada cambio se guarda en una **transacción** junto con la actualización de la incidencia y se muestra como línea de tiempo. |
| 7 | Panel de estadísticas por estado y prioridad, y porcentaje de resueltas | Porcentaje de resueltas, cantidades por estado, prioridad y categoría, tabla cruzada estado × prioridad, tiempo promedio de resolución e incidencias sin asignar. |

**Extras:** CRUD de categorías y gestión de roles para administradores, diseño adaptable a celulares, modo oscuro automático, cabeceras de seguridad (Helmet) y página 404.

## Tecnologías

| Capa | Tecnología |
|---|---|
| Frontend | **Vue.js 3** (Composition API con `<script setup>`), **Vue Router 4**, **Pinia** (estado global), **axios** (peticiones HTTP), **Vite** (servidor de desarrollo y compilación), CSS propio |
| Backend | Node.js (20.19 o superior) + Express 5 |
| Base de datos | MySQL 8 / MariaDB 10.3 o superior (funciona con XAMPP) con el driver `mysql2` |
| Autenticación | JSON Web Tokens (`jsonwebtoken`) y contraseñas hasheadas con `bcryptjs` |
| Configuración | Variables de entorno con `dotenv` |
| Seguridad | `helmet` (cabeceras HTTP) y `cors` |

## Arquitectura

```mermaid
flowchart LR
    A["Cliente: SPA Vue.js<br/>Vue Router + Pinia"] -- "axios (JSON)<br/>Authorization: Bearer JWT" --> B["API REST<br/>Node.js + Express"]
    B -- "JSON + código HTTP" --> A
    B -- "consultas parametrizadas (mysql2)" --> C[("MySQL<br/>gestion_incidencias")]
```

**Frontend (Vue.js):**

- **views**: una vista por pantalla (acceso, incidencias, estadísticas, administración, 404).
- **components**: componentes reutilizables (tabla, filtros, formulario, detalle, historial, gráficos, diálogos, insignias).
- **router**: rutas con *guardias de navegación* que exigen sesión iniciada y restringen la administración al rol administrador.
- **stores** (Pinia): sesión del usuario (`auth`), categorías y técnicos (`catalogos`) y notificaciones.
- **services**: cliente **axios** con *interceptores* que agregan el token JWT y convierten los errores HTTP en mensajes legibles.
- **composables** y **directives**: diálogo de confirmación reutilizable (`useConfirmacion`) y directiva `v-tooltip` para los gráficos.

**Backend (Express)**, organizado en capas:

- **routes**: definen los endpoints y qué middlewares se aplican (autenticación y rol).
- **middlewares**: `autenticar` verifica el JWT, `autorizar(rol)` restringe por rol y `manejadorErrores` centraliza las respuestas de error.
- **controllers**: reglas de negocio y permisos (por ejemplo, "solo pendientes").
- **models**: acceso a datos con SQL parametrizado (previene inyección SQL).
- **utils**: validaciones, constantes y la clase `ApiError`.

En producción, el frontend se compila con Vite (`npm run build`) y el mismo servidor Express sirve esos archivos, así que con un único comando queda funcionando todo el sistema. En desarrollo, Vite levanta su propio servidor (puerto 5173) con recarga en caliente y reenvía las peticiones `/api` al backend.

## Estructura del proyecto

```
sistema-incidencias/
├── backend/                     # API REST (Node.js + Express)
│   ├── scripts/
│   │   └── init-db.js           # Crea la base, las tablas y carga datos de prueba
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js            # Pool de conexiones MySQL y helper de transacciones
│   │   │   └── env.js           # Carga y validación de variables de entorno
│   │   ├── controllers/         # auth, incidencias, categorias, estadisticas, usuarios
│   │   ├── middlewares/
│   │   │   ├── auth.js          # autenticar (JWT) y autorizar (roles)
│   │   │   └── errores.js       # 404 de la API y manejador central de errores
│   │   ├── models/              # Consultas SQL por entidad
│   │   ├── routes/              # Definición de endpoints
│   │   ├── utils/               # ApiError, constantes y validaciones
│   │   ├── app.js               # Configuración de Express (sirve también el frontend compilado)
│   │   └── server.js            # Punto de entrada
│   ├── .env.example             # Plantilla de configuración
│   └── package.json
├── frontend/                    # Cliente SPA (Vue.js 3 + Vite)
│   ├── public/                  # Archivos estáticos (favicon)
│   ├── src/
│   │   ├── assets/styles.css    # Estilos globales (claro/oscuro, responsive)
│   │   ├── components/
│   │   │   ├── incidencias/     # FiltrosIncidencias, TablaIncidencias, FormularioIncidencia,
│   │   │   │                    # DetalleIncidencia, PanelGestion, HistorialEstados, PaginacionLista
│   │   │   ├── estadisticas/    # TarjetaKpi, BarraSegmentada, BarrasHorizontales, MapaCalor
│   │   │   ├── administracion/  # TablaUsuarios, GestionCategorias
│   │   │   └── ...              # BarraSuperior, DialogoModal, CampoFormulario, insignias, etc.
│   │   ├── composables/         # useConfirmacion (diálogo de confirmación)
│   │   ├── directives/          # v-tooltip
│   │   ├── router/index.js      # Rutas y guardias de navegación
│   │   ├── services/
│   │   │   ├── api.js           # axios: token, interceptores y servicios por recurso
│   │   │   └── sesion.js        # Persistencia del token en localStorage
│   │   ├── stores/              # Pinia: auth, catalogos, notificaciones
│   │   ├── utils/               # constantes, validaciones, formato, formularios, íconos
│   │   ├── views/               # AccesoView, IncidenciasView, EstadisticasView,
│   │   │                        # AdministracionView, NoEncontradaView
│   │   ├── App.vue
│   │   └── main.js
│   ├── index.html
│   ├── vite.config.js           # Alias "@", proxy /api → backend
│   ├── .env.example
│   └── package.json
├── database/
│   ├── schema.sql               # Estructura de la base de datos
│   └── seed.sql                 # Datos de prueba
├── docs/
│   ├── api.http                 # Ejemplos de peticiones (extensión REST Client)
│   └── capturas/
├── package.json                 # Atajos para instalar, compilar e iniciar todo
└── README.md
```

## Modelo de datos

```mermaid
erDiagram
    usuarios ||--o{ incidencias : "reporta"
    usuarios |o--o{ incidencias : "es asignado"
    categorias ||--o{ incidencias : "clasifica"
    incidencias ||--o{ historial_estados : "registra"
    usuarios ||--o{ historial_estados : "realiza el cambio"

    usuarios {
        INT id PK
        VARCHAR nombre
        VARCHAR email UK
        VARCHAR password_hash
        ENUM rol "empleado | administrador"
        DATETIME fecha_registro
    }
    categorias {
        INT id PK
        VARCHAR nombre UK
        VARCHAR descripcion
    }
    incidencias {
        INT id PK
        VARCHAR titulo
        TEXT descripcion
        INT categoria_id FK
        ENUM prioridad "baja | media | alta | critica"
        ENUM estado "pendiente | en_proceso | resuelta"
        INT usuario_id FK "quién la reportó"
        INT asignado_a FK "técnico (nullable)"
        DATETIME fecha_creacion
        DATETIME fecha_actualizacion
    }
    historial_estados {
        INT id PK
        INT incidencia_id FK
        INT usuario_id FK "responsable del cambio"
        ENUM estado_anterior "NULL al crear"
        ENUM estado_nuevo
        VARCHAR comentario
        DATETIME fecha
    }
```

Los scripts están en [`database/schema.sql`](database/schema.sql) (estructura, claves foráneas e índices) y [`database/seed.sql`](database/seed.sql) (5 usuarios, 7 categorías, 13 incidencias con su historial).

## Instalación y configuración

### Requisitos previos

- [Node.js](https://nodejs.org/) **20.19 o superior** (recomendado: 22 LTS). Verificalo con `node -v`.
- MySQL 8 o MariaDB 10.3+ en ejecución (por ejemplo con XAMPP, WAMP, MySQL Workbench o Docker)

### 1. Instalar dependencias

Desde la carpeta raíz del proyecto (instala backend y frontend):

```bash
npm run instalar
```

(Equivale a ejecutar `npm install` dentro de `backend` y dentro de `frontend`.)

### 2. Configurar las variables de entorno

Copiá la plantilla del backend y completá los datos de tu MySQL:

```bash
cp backend/.env.example backend/.env
```

(En Windows: `copy backend\.env.example backend\.env`)

| Variable | Descripción | Ejemplo |
|---|---|---|
| `PORT` | Puerto del servidor | `3000` |
| `NODE_ENV` | `development` o `production` (en producción no se exponen detalles de errores) | `development` |
| `DB_HOST` | Host de MySQL | `localhost` |
| `DB_PORT` | Puerto de MySQL | `3306` |
| `DB_USER` | Usuario de MySQL | `root` |
| `DB_PASSWORD` | Contraseña de MySQL (vacía en XAMPP por defecto) | |
| `DB_NAME` | Nombre de la base de datos | `gestion_incidencias` |
| `JWT_SECRET` | Clave secreta para firmar los tokens (larga y aleatoria) | |
| `JWT_EXPIRES_IN` | Duración de la sesión | `8h` |
| `CORS_ORIGIN` | Orígenes permitidos si el frontend se sirve desde otro dominio | `http://localhost:5173` |

Para generar un `JWT_SECRET` seguro:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

El frontend tiene su propio `frontend/.env.example` con `VITE_API_URL` (por defecto `/api`). Solo hace falta copiarlo como `frontend/.env` si la API está en otro dominio.

> Los archivos `.env` contienen datos sensibles: están incluidos en `.gitignore` y **no se suben al repositorio**.

### 3. Crear la base de datos

**Opción A (recomendada):** con el script incluido, que crea la base, las tablas y los datos de prueba:

```bash
npm run db:init
```

Para crear solo la estructura, sin datos de prueba (desde la carpeta `backend`):

```bash
npm run db:init -- --sin-datos
```

> ⚠️ El script borra y vuelve a crear las tablas: no lo ejecutes sobre datos que quieras conservar.

**Opción B (manual):** desde phpMyAdmin, MySQL Workbench o la consola:

```sql
CREATE DATABASE gestion_incidencias CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE gestion_incidencias;
SOURCE database/schema.sql;
SOURCE database/seed.sql;
```

(En phpMyAdmin: crear la base y luego *Importar* `schema.sql` y después `seed.sql`.)

## Ejecución

### Modo producción (todo en un solo servidor)

Desde la carpeta raíz, compilar el frontend Vue e iniciar el servidor:

```bash
npm run build
```

```bash
npm start
```

Abrí **http://localhost:3000**. La API queda disponible en `http://localhost:3000/api` y se puede verificar con `http://localhost:3000/api/salud`.

### Modo desarrollo (con recarga automática)

En una terminal, el backend:

```bash
npm run dev:backend
```

En otra terminal, el frontend con Vite:

```bash
npm run dev:frontend
```

Abrí **http://localhost:5173**. Vite recarga la página al guardar cambios en los archivos `.vue` y reenvía las peticiones `/api` al backend (puerto 3000), así que no hace falta configurar CORS.

## Usuarios de prueba

| Rol | Email | Contraseña |
|---|---|---|
| Administrador | `admin@empresa.com` | `Admin123` |
| Administrador (técnica) | `soporte@empresa.com` | `Soporte123` |
| Empleado | `juan.perez@empresa.com` | `Empleado123` |
| Empleado | `maria.lopez@empresa.com` | `Empleado123` |
| Empleado | `carlos.diaz@empresa.com` | `Empleado123` |

En la pantalla de inicio de sesión hay un desplegable **"Usuarios de prueba"** que completa los datos con un clic.

## API REST

Todas las rutas (excepto registro, login y salud) requieren el header:

```
Authorization: Bearer <token>
```

Los cuerpos de petición y respuesta están en formato JSON. En [`docs/api.http`](docs/api.http) hay ejemplos listos para probar con la extensión *REST Client* de VS Code (también sirven de referencia para Postman o Thunder Client).

### Autenticación

| Método | Ruta | Descripción | Respuesta |
|---|---|---|---|
| POST | `/api/auth/registro` | Crea una cuenta de empleado. Body: `nombre`, `email`, `password` | `201` `{ token, usuario }` |
| POST | `/api/auth/login` | Inicia sesión. Body: `email`, `password` | `200` `{ token, usuario }` |
| GET | `/api/auth/perfil` | Datos del usuario autenticado | `200` `{ usuario }` |

### Incidencias

| Método | Ruta | Quién | Descripción |
|---|---|---|---|
| GET | `/api/incidencias` | Todos | Listado paginado. Los empleados reciben solo las propias. |
| POST | `/api/incidencias` | Todos | Crea una incidencia (`201`). Body: `titulo`, `descripcion`, `categoria_id`, `prioridad` |
| GET | `/api/incidencias/:id` | Dueño o admin | Detalle de una incidencia |
| PUT | `/api/incidencias/:id` | Dueño, solo si está pendiente | Modifica título, descripción, categoría y prioridad |
| DELETE | `/api/incidencias/:id` | Admin, o el dueño si está pendiente | Elimina la incidencia y su historial (`204`) |
| GET | `/api/incidencias/:id/historial` | Dueño o admin | Historial de cambios de estado |
| PATCH | `/api/incidencias/:id/estado` | Admin | Cambia el estado. Body: `estado`, `comentario` (opcional). Se registra en el historial. |
| PATCH | `/api/incidencias/:id/prioridad` | Admin | Body: `prioridad` |
| PATCH | `/api/incidencias/:id/asignacion` | Admin | Body: `asignado_a` (id de un administrador, o `null` para quitarla) |

**Parámetros de consulta de `GET /api/incidencias`:**

| Parámetro | Valores |
|---|---|
| `busqueda` | Texto a buscar en título o descripción, o número de incidencia |
| `categoria` | id de la categoría |
| `prioridad` | `baja`, `media`, `alta`, `critica` |
| `estado` | `pendiente`, `en_proceso`, `resuelta` |
| `asignado` | `mias`, `sin_asignar` o id de un técnico |
| `orden` | `recientes` (por defecto), `antiguas`, `prioridad`, `actualizadas` |
| `pagina`, `limite` | Paginación (límite máximo 50, por defecto 10) |

Ejemplo de respuesta:

```json
{
  "datos": [
    {
      "id": 13,
      "titulo": "Pantalla azul al iniciar la computadora",
      "descripcion": "La PC muestra una pantalla azul...",
      "prioridad": "critica",
      "estado": "pendiente",
      "fecha_creacion": "2026-12-01T00:17:00.000Z",
      "fecha_actualizacion": "2026-12-01T00:17:00.000Z",
      "categoria": { "id": 2, "nombre": "Software" },
      "usuario": { "id": 3, "nombre": "Juan Pérez", "email": "juan.perez@empresa.com" },
      "asignado": null
    }
  ],
  "paginacion": { "pagina": 1, "limite": 10, "total": 1, "totalPaginas": 1 }
}
```

### Estadísticas, categorías y usuarios

| Método | Ruta | Quién | Descripción |
|---|---|---|---|
| GET | `/api/estadisticas` | Todos | Admin: estadísticas globales. Empleado: de sus incidencias. |
| GET | `/api/categorias` | Todos | Lista de categorías con cantidad de incidencias |
| POST | `/api/categorias` | Admin | Crea una categoría (`201`). Body: `nombre`, `descripcion` |
| PUT | `/api/categorias/:id` | Admin | Modifica una categoría |
| DELETE | `/api/categorias/:id` | Admin | Elimina una categoría (`409` si tiene incidencias) |
| GET | `/api/usuarios?rol=` | Admin | Lista de usuarios (filtrable por rol) |
| PATCH | `/api/usuarios/:id/rol` | Admin | Cambia el rol de un usuario. Body: `rol` |
| GET | `/api/salud` | Público | Estado del servidor y de la base de datos |

Ejemplo de respuesta de `/api/estadisticas`:

```json
{
  "alcance": "global",
  "total": 13,
  "porEstado": { "pendiente": 5, "en_proceso": 3, "resuelta": 5 },
  "porPrioridad": { "baja": 4, "media": 4, "alta": 3, "critica": 2 },
  "porEstadoYPrioridad": { "pendiente": { "baja": 2, "media": 1, "alta": 1, "critica": 1 }, "...": {} },
  "porCategoria": [{ "id": 1, "nombre": "Hardware", "cantidad": 3 }],
  "porcentajeResueltas": 38.5,
  "abiertasSinAsignar": 4,
  "tiempoPromedioResolucionHoras": 19.8
}
```

## Reglas de permisos

Todas las reglas se verifican **en el servidor**. En el frontend, las *guardias* de Vue Router impiden entrar sin sesión o a la administración sin ser administrador, y los componentes ocultan las acciones que no corresponden:

| Acción | Empleado | Administrador |
|---|---|---|
| Ver incidencias | Solo las propias | Todas |
| Crear incidencias | ✔ | ✔ |
| Editar incidencia | Propia y **pendiente** | Propia y pendiente (gestiona las demás con las acciones de abajo) |
| Eliminar incidencia | Propia y **pendiente** | Cualquiera |
| Cambiar estado / prioridad / asignación | ✘ | ✔ |
| Ver estadísticas | De sus incidencias | Globales |
| Gestionar categorías y roles | ✘ | ✔ (no puede cambiar su propio rol) |

Otras reglas: el registro público siempre crea usuarios con rol *empleado*; solo se puede asignar una incidencia a un administrador; si un administrador pasa a ser empleado, sus incidencias abiertas quedan sin asignar.

## Validaciones

Se valida **en el frontend** (`frontend/src/utils/validaciones.js`: respuesta inmediata, mensajes junto a cada campo) y nuevamente **en el backend** (`backend/src/utils/validaciones.js`), con las mismas reglas:

| Campo | Regla |
|---|---|
| Nombre | 2 a 100 caracteres |
| Email | Formato válido, único en el sistema |
| Contraseña | 8 a 72 caracteres, al menos una letra y un número |
| Título | 5 a 150 caracteres |
| Descripción | 10 a 2000 caracteres |
| Categoría | Debe existir |
| Prioridad / estado / rol | Uno de los valores permitidos |
| Comentario de cambio de estado | Hasta 255 caracteres |
| Parámetros de ruta y consulta | ids enteros positivos y valores permitidos |

Cuando la validación del backend falla, responde `400` con el detalle por campo, que el frontend muestra debajo de cada input:

```json
{
  "error": "Los datos enviados no son válidos",
  "detalles": [
    { "campo": "titulo", "mensaje": "El título debe tener entre 5 y 150 caracteres" }
  ]
}
```

## Manejo de errores y códigos HTTP

Los errores se centralizan en `backend/src/middlewares/errores.js`. Todas las respuestas de error tienen el formato `{ "error": "mensaje" }`.

| Código | Cuándo se usa |
|---|---|
| `200 OK` | Consulta o modificación exitosa |
| `201 Created` | Recurso creado (usuario, incidencia, categoría) |
| `204 No Content` | Eliminación exitosa |
| `400 Bad Request` | Datos inválidos, JSON mal formado o parámetros incorrectos |
| `401 Unauthorized` | Falta el token, es inválido o expiró, o las credenciales son incorrectas |
| `403 Forbidden` | El usuario no tiene permiso (rol insuficiente, incidencia ajena o no pendiente) |
| `404 Not Found` | El recurso o la ruta no existen |
| `409 Conflict` | Email o categoría duplicados, categoría en uso, la incidencia ya tiene ese estado |
| `413 Payload Too Large` | Cuerpo de la petición demasiado grande |
| `500 Internal Server Error` | Error inesperado (en producción no se exponen detalles) |
| `503 Service Unavailable` | No hay conexión con la base de datos |

En el frontend, los *interceptores* de axios (`frontend/src/services/api.js`) convierten estas respuestas en mensajes legibles, que se muestran junto a cada campo o como notificación. Si el servidor responde `401` (token vencido), se cierra la sesión y Vue Router vuelve a la pantalla de login.

## Seguridad

- Contraseñas almacenadas con **bcrypt**; nunca se devuelven en las respuestas.
- Autenticación sin estado con **JWT** y expiración configurable. En cada petición se lee el usuario desde la base, así que un cambio de rol se aplica de inmediato.
- **Consultas parametrizadas** en todas las operaciones SQL (previene inyección SQL).
- Vue **escapa automáticamente** todo el contenido interpolado con `{{ }}`, y no se usa `v-html` con datos de usuarios (previene XSS).
- Cabeceras de seguridad con **Helmet** (incluida una política de seguridad de contenido, CSP).
- Mensaje genérico ante credenciales incorrectas, para no revelar qué emails están registrados.
- Cambios de estado e historial en **transacciones** con bloqueo de fila (`SELECT ... FOR UPDATE`).
- Configuración sensible en **variables de entorno** (`.env` fuera del repositorio).

## Capturas de pantalla

| Inicio de sesión | Incidencias del empleado |
|---|---|
| ![Login](docs/capturas/login.png) | ![Empleado](docs/capturas/incidencias-empleado.png) |

| Registro de incidencia | Detalle, gestión e historial (administrador) |
|---|---|
| ![Nueva incidencia](docs/capturas/nueva-incidencia.png) | ![Detalle](docs/capturas/detalle-admin.png) |

| Panel de estadísticas | Administración |
|---|---|
| ![Estadísticas](docs/capturas/estadisticas.png) | ![Administración](docs/capturas/administracion.png) |

<p align="center"><img src="docs/capturas/movil.png" alt="Versión móvil" width="280"></p>
