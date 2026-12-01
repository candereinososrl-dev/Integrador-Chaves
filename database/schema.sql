-- =====================================================================
--  Sistema de Gestión de Incidencias Informáticas
--  Esquema de la base de datos (MySQL 8+ / MariaDB 10.5+)
-- ---------------------------------------------------------------------
--  Uso manual:
--    CREATE DATABASE gestion_incidencias CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
--    USE gestion_incidencias;
--    SOURCE database/schema.sql;
--    SOURCE database/seed.sql;
--  O bien, desde /backend:  npm run db:init
-- =====================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS historial_estados;
DROP TABLE IF EXISTS incidencias;
DROP TABLE IF EXISTS categorias;
DROP TABLE IF EXISTS usuarios;
SET FOREIGN_KEY_CHECKS = 1;

-- ---------------------------------------------------------------------
-- Usuarios del sistema. Dos roles: empleado y administrador
-- (el administrador representa al personal técnico).
-- ---------------------------------------------------------------------
CREATE TABLE usuarios (
  id              INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  nombre          VARCHAR(100)  NOT NULL,
  email           VARCHAR(150)  NOT NULL,
  password_hash   VARCHAR(255)  NOT NULL,
  rol             ENUM('empleado', 'administrador') NOT NULL DEFAULT 'empleado',
  fecha_registro  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT pk_usuarios PRIMARY KEY (id),
  CONSTRAINT uq_usuarios_email UNIQUE (email)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- Categorías de incidencias (Hardware, Software, Red, etc.)
-- ---------------------------------------------------------------------
CREATE TABLE categorias (
  id           INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  nombre       VARCHAR(60)   NOT NULL,
  descripcion  VARCHAR(255)  NULL,
  CONSTRAINT pk_categorias PRIMARY KEY (id),
  CONSTRAINT uq_categorias_nombre UNIQUE (nombre)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- Incidencias reportadas por los usuarios.
--   usuario_id : quién la reportó
--   asignado_a : administrador/técnico responsable (opcional)
-- ---------------------------------------------------------------------
CREATE TABLE incidencias (
  id                   INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  titulo               VARCHAR(150)  NOT NULL,
  descripcion          TEXT          NOT NULL,
  categoria_id         INT UNSIGNED  NOT NULL,
  prioridad            ENUM('baja', 'media', 'alta', 'critica')       NOT NULL DEFAULT 'media',
  estado               ENUM('pendiente', 'en_proceso', 'resuelta')    NOT NULL DEFAULT 'pendiente',
  usuario_id           INT UNSIGNED  NOT NULL,
  asignado_a           INT UNSIGNED  NULL,
  fecha_creacion       DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT pk_incidencias PRIMARY KEY (id),
  CONSTRAINT fk_incidencias_categoria FOREIGN KEY (categoria_id)
    REFERENCES categorias (id) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_incidencias_usuario FOREIGN KEY (usuario_id)
    REFERENCES usuarios (id) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_incidencias_asignado FOREIGN KEY (asignado_a)
    REFERENCES usuarios (id) ON UPDATE CASCADE ON DELETE SET NULL,
  INDEX idx_incidencias_estado (estado),
  INDEX idx_incidencias_prioridad (prioridad),
  INDEX idx_incidencias_fecha (fecha_creacion)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- Historial de cambios de estado de cada incidencia.
--   estado_anterior es NULL en el registro de creación.
-- ---------------------------------------------------------------------
CREATE TABLE historial_estados (
  id               INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  incidencia_id    INT UNSIGNED  NOT NULL,
  usuario_id       INT UNSIGNED  NOT NULL,
  estado_anterior  ENUM('pendiente', 'en_proceso', 'resuelta') NULL,
  estado_nuevo     ENUM('pendiente', 'en_proceso', 'resuelta') NOT NULL,
  comentario       VARCHAR(255)  NULL,
  fecha            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT pk_historial PRIMARY KEY (id),
  CONSTRAINT fk_historial_incidencia FOREIGN KEY (incidencia_id)
    REFERENCES incidencias (id) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_historial_usuario FOREIGN KEY (usuario_id)
    REFERENCES usuarios (id) ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_historial_incidencia_fecha (incidencia_id, fecha)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;
