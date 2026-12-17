# Mejoras aplicadas — Aula Móvil 2.1

| Recomendación | Resultado |
|---|---|
| Detalle por ID | Servicio HTTP y estados de carga/error/reintento; enlaces directos y recarga sin depender del listado |
| Persistencia honesta de favoritos | Escritura antes de modificar la selección, resultado explícito y reintento tras fallo |
| Probar conexión | Botón de Settings que verifica health de la dirección candidata sin guardarla |
| Conservar notas y lecturas | Almacenamiento local versionado, restauración de cursos y estados, y aviso/reintento ante fallo de lectura/escritura |
| Errores diferenciados | Mensajes para desconexión, timeout, respuesta inválida, 404, 401/403, 409, 429 y servidor |
| Listados livianos | Resúmenes paginados y detalle completo bajo demanda |
| Control de creación y solicitudes | Clave para escrituras externas, HTTPS para enviar la clave fuera de local, límites por IP, catálogo e historial |
| Tarjetas de lectura | Pendiente, En lectura y Finalizado mediante acciones Redux, con persistencia fuera del reducer |
| Prueba real Android/ngrok | Conexión ngrok y recorrido web/Android confirmados manualmente por el usuario; validación automática/local documentada por separado |

No hay datos de perfil sincronizados entre dispositivos ni sistema de cuentas/roles. El almacenamiento local mantiene la experiencia de cada instalación y la API comparte el catálogo. La clave de creación es específica de esta demostración.

La tabla de diez requisitos del curso permanece en README. VALIDACION.md registra las comprobaciones realmente efectuadas.
