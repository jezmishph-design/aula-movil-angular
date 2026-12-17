# Validación del último proyecto

Actualizado: 17 de diciembre de 2026. Versión 2.0.0: API Express, SQLite, HTTP, Settings persistente y patrón Redux con NgRx Store.

## Comprobaciones automáticas

| Comprobación | Resultado | Qué acredita |
|---|---|---|
| npm test | 23 pruebas aprobadas: 18 de cliente y 5 de API | Búsqueda y favoritos, directiva de notas, nombre/URL persistentes, servicio HttpClient, errores HTTP, Store.select real de NgRx, snapshots, validación portable, GET/POST, CORS y persistencia SQLite tras reabrir el servidor |
| npm run check:mobile | Correcto | TypeScript y plantillas Angular con strictTemplates; incluye Home, Settings, edición de nombre, búsqueda y favoritos |
| npm run build:web | Correcto | Build de producción Angular con NgRx y servicio HTTP |
| npm run bundle:android | Correcto | JavaScript/CSS/AOT de NativeScript, NgRx y adaptador HTTP; no es construcción de APK |
| npm run bundle:ios | Correcto | JavaScript/CSS/AOT; no es ejecución nativa iOS |
| XML Android | Bien formado | Manifest y network_security_config.xml, además de recursos del splash |
| git diff --check | Correcto | Sin errores de espacios en los cambios |

Se usa Node.js 24 en este entorno de revisión. El workflow conserva Node 22 y package.json exige Node >=22.13.0 para node:sqlite. Las dependencias se fijan en package-lock.json.

## Prueba real del navegador con API

Se inició Express con SQLite en memoria para la demostración y se sirvió la compilación web. Chromium automatizado ejecutó el mismo recorrido a **1280 px y 390 px**:

- Inicio muestra el saludo y el estado vacío de Leer ahora.
- Editar/guardar el nombre, recargar y comprobar su persistencia.
- Guardar la URL de API y consultarla desde la aplicación.
- Escribir no envía solicitudes; el botón Buscar sí ejecuta GET con q y filtra en el servidor.
- Buscar navegacion devuelve Navegación modular; se verifica también una búsqueda sin resultados.
- Agregar favoritos, abrir la sección y restaurarlos tras recargar.
- Pulsar Leer ahora dos veces no duplica; Inicio muestra el curso y Quitar actualiza la lista.
- Agregar taller ejecuta POST y el catálogo se actualiza; su favorito recuperado por API se conserva al recargar.
- Una URL inaccesible muestra el error de conexión y ningún catálogo local simulado; corregirla permite recuperar los resultados.
- Sin errores de ejecución Angular ni desbordamiento horizontal en los dos tamaños.

La persistencia de SQLite en disco y tras el cierre/reinicio se comprueba en las pruebas de API con un archivo temporal, aparte de la prueba de navegador que utiliza una base en memoria.

## Pendiente para la entrega del usuario

No hay Android SDK ni emulador configurados en este entorno. No se construyó un APK ni se ejecutó esta nueva versión nativa. Se debe seguir DEMO.md en Android para confirmar la conexión del adaptador NativeScriptHttpClientModule, el guardado real con ApplicationSettings, la navegación, gestos, animaciones y splash.

El usuario todavía no tiene una URL de ngrok. La configuración y el encabezado del cliente están implementados y probados, pero **no se ejecutó un túnel real ni una petición nativa a través de una cuenta ngrok**. NGROK.md indica cómo obtener la URL, guardarla en Settings y mostrar el tráfico.

La ejecución iOS también queda pendiente; requiere macOS, Xcode y su configuración de red.

## Diferencia entre datos persistentes y estado de sesión

Nombre, URL y favoritos se guardan localmente. Cursos e historial se guardan en SQLite de la API. Leer ahora permanece en el Store durante la sesión y se reinicia al recargar/cerrar la aplicación; no se anuncia persistencia de esa lista. No existe sincronización de perfiles ni de favoritos entre dispositivos.

Las confirmaciones de funcionamiento Android de la actividad anterior no se reutilizan como prueba de estas nuevas funciones. El proyecto anterior se identifica mediante su commit en README y MODULO_INTERACCIONES.md.
