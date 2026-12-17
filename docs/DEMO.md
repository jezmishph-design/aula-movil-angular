# Guion de demostración del proyecto final (6–8 minutos)

Inicia API, ngrok y Android desde la copia actualizada. El README contiene los enlaces al código. NgRx Store se utiliza para aplicar el patrón Redux en Angular.

| Paso | Acción y evidencia | Resultado esperado | Criterios |
|---|---|---|---|
| 1 | Mostrar server/app.mjs y abrir /api/courses?q=angular | JSON con los tres cursos de Angular iniciales; el handler lee req.query.q y consulta SQLite | 1 |
| 2 | En el listado nativo, escribir navegacion sin pulsar Buscar; después pulsarlo | Escribir no cambia los resultados; Buscar envía HTTP y devuelve Navegación modular. Probar texto inexistente y búsqueda vacía | 2 |
| 3 | Mostrar API_CONFIG.ngrokUrl y Settings con la URL HTTPS de tu túnel | La configuración es editable y persistente | 3 |
| 4 | Buscar desde Android y mostrar el inspector de ngrok | GET /api/courses?q=... desde la app; mostrar que CourseApiService contiene HttpClient y el componente lo invoca | 3 y 4 |
| 5 | Abrir Settings | Se muestra el nombre de usuario leído por SettingsService mediante ApplicationSettings | 5 |
| 6 | Entrar a Editar nombre, cambiarlo y Guardar; cerrar/reabrir la app | El nombre permanece en Settings y el saludo de Inicio | 6 |
| 7 | Buscar un curso y usar la estrella/botón de favorito | El ícono cambia y aparece confirmación | 7 |
| 8 | Abrir Mis favoritos | Se muestra el mismo curso; quitarlo actualiza la lista; restaurar otro favorito para continuar | 8 |
| 9 | Pulsar Leer ahora y mostrar el método read | Ejecuta store.dispatch(readNow(...)); el reducer agrega la lectura sin duplicados | 9 |
| 10 | Ir a Inicio; repetir Leer ahora con otro favorito y volver | El listado se alimenta de store.select(selectReadingCourses) + AsyncPipe y muestra los elementos elegidos. Quitar también actualiza la vista | 10 |

## Base de datos

En web, Agregar taller aleatorio, o en Android, deslizar para actualizar, ejecuta POST /api/courses/practice. Muestra el nuevo curso, detén y reinicia solo la API y vuelve a buscarlo: debe seguir allí. /api/stats permite observar cantidades de cursos y búsquedas. El archivo es server/data/catalog.sqlite y el esquema se encuentra en server/schema.sql.

## Estado y persistencia

- El nombre, URL y favoritos deben sobrevivir al cierre.
- Los cursos/talleres y el historial sobreviven al reinicio de la API porque están en SQLite.
- Leer ahora es estado en memoria del Store; se reinicia al cerrar o recargar la app. Esta persistencia no se exige en la consigna.
- Agregar dos veces la misma lectura no la duplica.
- Si detienes la API y buscas, debe aparecer el error de conexión. No se debe mostrar una búsqueda local como si proviniera del servidor.

## Evaluar a un compañero

Comprueba funcionamiento y código por cada criterio, indicando si cumple, es parcial o falta, y registra una observación concreta. Para evidencias de aprendizaje pide que explique la separación componente/servicio/API/SQLite y el flujo action → reducer → Store → select → vista.
