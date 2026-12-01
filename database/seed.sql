-- =====================================================================
--  Datos de prueba (seed)
-- ---------------------------------------------------------------------
--  Usuarios de prueba (las contraseñas se guardan hasheadas con bcrypt):
--    admin@empresa.com        / Admin123     (administrador)
--    soporte@empresa.com      / Soporte123   (administrador / técnico)
--    juan.perez@empresa.com   / Empleado123  (empleado)
--    maria.lopez@empresa.com  / Empleado123  (empleado)
--    carlos.diaz@empresa.com  / Empleado123  (empleado)
-- =====================================================================

SET NAMES utf8mb4;

INSERT INTO usuarios (id, nombre, email, password_hash, rol, fecha_registro) VALUES
  (1, 'Administrador General', 'admin@empresa.com',       '$2b$10$JgXFJAk3Ahhi4aasCkw0QO2UntPlJfmwXK18zzYWeHcXOoIgrzy0i', 'administrador', NOW() - INTERVAL 30 DAY),
  (2, 'Laura Gómez',           'soporte@empresa.com',     '$2b$10$nsqtOlbyd82/Ioo.rpRnAekMQ4l5.DKpsXB/n0iBVAxFaBH188s4O', 'administrador', NOW() - INTERVAL 30 DAY),
  (3, 'Juan Pérez',            'juan.perez@empresa.com',  '$2b$10$1GPtpVrB87Y9bepKSqA2V.CjOPhuQARlFyhmlfyQ97XaM5kLHqspS', 'empleado',      NOW() - INTERVAL 25 DAY),
  (4, 'María López',           'maria.lopez@empresa.com', '$2b$10$1GPtpVrB87Y9bepKSqA2V.CjOPhuQARlFyhmlfyQ97XaM5kLHqspS', 'empleado',      NOW() - INTERVAL 25 DAY),
  (5, 'Carlos Díaz',           'carlos.diaz@empresa.com', '$2b$10$1GPtpVrB87Y9bepKSqA2V.CjOPhuQARlFyhmlfyQ97XaM5kLHqspS', 'empleado',      NOW() - INTERVAL 20 DAY);

INSERT INTO categorias (id, nombre, descripcion) VALUES
  (1, 'Hardware',           'PC, notebooks, monitores, teclados y otros periféricos'),
  (2, 'Software',           'Sistemas operativos, aplicaciones y programas de la empresa'),
  (3, 'Red y conectividad', 'Internet, Wi-Fi, VPN y carpetas compartidas'),
  (4, 'Correo electrónico', 'Cuentas de correo, calendario y mensajería'),
  (5, 'Impresoras',         'Impresoras, escáneres y fotocopiadoras'),
  (6, 'Accesos y cuentas',  'Usuarios, contraseñas y permisos'),
  (7, 'Otros',              'Problemas que no encajan en otra categoría');

INSERT INTO incidencias (id, titulo, descripcion, categoria_id, prioridad, estado, usuario_id, asignado_a, fecha_creacion, fecha_actualizacion) VALUES
  (1,  'El teclado tiene teclas que no responden', 'Las teclas A, S y la barra espaciadora funcionan de forma intermitente desde ayer.', 1, 'baja', 'resuelta', 4, 2, NOW() - INTERVAL 15 DAY, NOW() - INTERVAL 14 DAY),
  (2,  'La impresora del segundo piso no imprime', 'Los trabajos quedan en cola y nunca salen. Ya probé reiniciarla y sigue igual.', 5, 'media', 'resuelta', 3, 2, NOW() - INTERVAL 12 DAY, NOW() - INTERVAL 11 DAY),
  (3,  'No puedo acceder al correo corporativo', 'Al ingresar al correo me aparece el mensaje "credenciales inválidas" aunque la contraseña es correcta.', 4, 'alta', 'resuelta', 4, 1, NOW() - INTERVAL 10 DAY, NOW() - INTERVAL 9 DAY),
  (4,  'La PC tarda mucho en encender', 'Desde la última actualización la computadora tarda más de 10 minutos en iniciar.', 1, 'baja', 'en_proceso', 3, 2, NOW() - INTERVAL 7 DAY, NOW() - INTERVAL 5 DAY),
  (5,  'Sin conexión a Internet en el área de ventas', 'Ninguna de las computadoras del área de ventas tiene acceso a Internet. No podemos facturar.', 3, 'critica', 'resuelta', 5, 1, NOW() - INTERVAL 6 DAY, NOW() - INTERVAL 6 DAY + INTERVAL 3 HOUR),
  (6,  'Error al abrir el sistema de facturación', 'Al abrir el sistema aparece un error de conexión con la base de datos y se cierra.', 2, 'alta', 'en_proceso', 4, 1, NOW() - INTERVAL 4 DAY, NOW() - INTERVAL 3 DAY),
  (7,  'Solicitud de restablecimiento de contraseña', 'Mi usuario del sistema de RR.HH. quedó bloqueado por intentos fallidos.', 6, 'media', 'resuelta', 5, 2, NOW() - INTERVAL 3 DAY, NOW() - INTERVAL 2 DAY),
  (8,  'El monitor parpadea constantemente', 'El monitor secundario parpadea y por momentos se apaga. Ya cambié el cable.', 1, 'media', 'pendiente', 3, NULL, NOW() - INTERVAL 2 DAY, NOW() - INTERVAL 2 DAY),
  (9,  'Instalación de software de videollamadas', 'Necesito que me instalen la aplicación de videollamadas para las reuniones con clientes.', 2, 'baja', 'pendiente', 4, NULL, NOW() - INTERVAL 1 DAY, NOW() - INTERVAL 1 DAY),
  (10, 'No se sincronizan las carpetas compartidas', 'Los archivos que guardo en la carpeta compartida de Administración no aparecen en las otras PC.', 3, 'media', 'en_proceso', 3, 1, NOW() - INTERVAL 30 HOUR, NOW() - INTERVAL 18 HOUR),
  (11, 'La VPN se desconecta cada pocos minutos', 'Trabajando desde casa, la VPN se corta cada 5 o 10 minutos y pierdo lo que estaba haciendo.', 3, 'alta', 'pendiente', 5, 2, NOW() - INTERVAL 20 HOUR, NOW() - INTERVAL 20 HOUR),
  (12, 'El escáner no es detectado por la PC', 'Al conectar el escáner por USB la computadora no lo reconoce.', 5, 'baja', 'pendiente', 5, NULL, NOW() - INTERVAL 5 HOUR, NOW() - INTERVAL 5 HOUR),
  (13, 'Pantalla azul al iniciar la computadora', 'La PC muestra una pantalla azul con un error y se reinicia sola cada vez que la enciendo.', 2, 'critica', 'pendiente', 3, NULL, NOW() - INTERVAL 2 HOUR, NOW() - INTERVAL 2 HOUR);

INSERT INTO historial_estados (incidencia_id, usuario_id, estado_anterior, estado_nuevo, comentario, fecha) VALUES
  (1,  4, NULL,         'pendiente',  'Incidencia creada',                           NOW() - INTERVAL 15 DAY),
  (1,  2, 'pendiente',  'en_proceso', 'Se revisa el teclado en el puesto',           NOW() - INTERVAL 15 DAY + INTERVAL 4 HOUR),
  (1,  2, 'en_proceso', 'resuelta',   'Se reemplazó el teclado por uno nuevo',       NOW() - INTERVAL 14 DAY),
  (2,  3, NULL,         'pendiente',  'Incidencia creada',                           NOW() - INTERVAL 12 DAY),
  (2,  2, 'pendiente',  'en_proceso', NULL,                                          NOW() - INTERVAL 12 DAY + INTERVAL 3 HOUR),
  (2,  2, 'en_proceso', 'resuelta',   'Se reinstaló el driver de la impresora',      NOW() - INTERVAL 11 DAY),
  (3,  4, NULL,         'pendiente',  'Incidencia creada',                           NOW() - INTERVAL 10 DAY),
  (3,  1, 'pendiente',  'en_proceso', NULL,                                          NOW() - INTERVAL 10 DAY + INTERVAL 2 HOUR),
  (3,  1, 'en_proceso', 'resuelta',   'Se restableció la contraseña de la cuenta',   NOW() - INTERVAL 9 DAY),
  (4,  3, NULL,         'pendiente',  'Incidencia creada',                           NOW() - INTERVAL 7 DAY),
  (4,  2, 'pendiente',  'en_proceso', 'Se programa revisión del disco rígido',       NOW() - INTERVAL 5 DAY),
  (5,  5, NULL,         'pendiente',  'Incidencia creada',                           NOW() - INTERVAL 6 DAY),
  (5,  1, 'pendiente',  'en_proceso', 'Se detecta falla en el switch del sector',    NOW() - INTERVAL 6 DAY + INTERVAL 30 MINUTE),
  (5,  1, 'en_proceso', 'resuelta',   'Se reemplazó el switch',                      NOW() - INTERVAL 6 DAY + INTERVAL 3 HOUR),
  (6,  4, NULL,         'pendiente',  'Incidencia creada',                           NOW() - INTERVAL 4 DAY),
  (6,  1, 'pendiente',  'en_proceso', 'Se escala al proveedor del sistema',          NOW() - INTERVAL 3 DAY),
  (7,  5, NULL,         'pendiente',  'Incidencia creada',                           NOW() - INTERVAL 3 DAY),
  (7,  2, 'pendiente',  'en_proceso', NULL,                                          NOW() - INTERVAL 3 DAY + INTERVAL 1 HOUR),
  (7,  2, 'en_proceso', 'resuelta',   'Se desbloqueó el usuario',                    NOW() - INTERVAL 2 DAY),
  (8,  3, NULL,         'pendiente',  'Incidencia creada',                           NOW() - INTERVAL 2 DAY),
  (9,  4, NULL,         'pendiente',  'Incidencia creada',                           NOW() - INTERVAL 1 DAY),
  (10, 3, NULL,         'pendiente',  'Incidencia creada',                           NOW() - INTERVAL 30 HOUR),
  (10, 1, 'pendiente',  'en_proceso', 'Se revisan los permisos de la carpeta',       NOW() - INTERVAL 18 HOUR),
  (11, 5, NULL,         'pendiente',  'Incidencia creada',                           NOW() - INTERVAL 20 HOUR),
  (12, 5, NULL,         'pendiente',  'Incidencia creada',                           NOW() - INTERVAL 5 HOUR),
  (13, 3, NULL,         'pendiente',  'Incidencia creada',                           NOW() - INTERVAL 2 HOUR);
