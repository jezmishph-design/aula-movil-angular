# Conectar Aula Móvil con ngrok

## Preparar la API en tu computadora

Necesitas Node.js 22.13 o superior. En Windows, abre cmd en la carpeta donde está package.json:

```bash
node --version
npm ci
npm run start:api
```

Deja esa ventana abierta. Verifica http://localhost:3000/api/health y http://localhost:3000/api/courses?q=angular. Si no funcionan localmente, hay que resolver primero el inicio de la API.

## Obtener tu URL

1. Crea/inicia tu cuenta en https://dashboard.ngrok.com y descarga ngrok para Windows desde https://ngrok.com/download.
2. En una segunda terminal configura el authtoken que te muestra tu propio dashboard:

```bash
ngrok config add-authtoken TU_AUTHTOKEN
```

3. Ejecuta el túnel:

```bash
ngrok http 3000
```

4. Copia la dirección **HTTPS** que aparece en Forwarding. Debe apuntar al puerto 3000 de la API, no al 4200 de la web.

El authtoken se configura únicamente en ngrok de tu computadora; no se pega en GitHub ni en la app. En la aplicación solo se guarda la URL pública base. No se ha configurado un túnel real para esta entrega: cada usuario debe obtener la URL de su sesión/cuenta.

## Configurar la aplicación sin recompilar

En Android o web:

1. Abre Settings.
2. Pega la URL HTTPS base en Dirección de la API, sin /api/courses.
3. Pulsa Guardar dirección.
4. Entra a Explorar cursos, escribe Angular y pulsa Buscar.

La dirección queda persistida en esa instalación. Si ngrok muestra otra URL al reiniciarlo, actualízala en Settings.

También puedes cambiar la variable ngrokUrl de shared/api.config.ts. Esa variable se usa cuando no hay una URL guardada en Settings. Una dirección persistida tiene prioridad; actualízala desde la propia pantalla si deseas cambiarla.

## Mostrar la evidencia

Con API y ngrok activos, abre http://127.0.0.1:4040 (inspector local de ngrok, cuando esté habilitado en tu agente). Ejecuta Buscar en Android y comprueba una solicitud GET a /api/courses?q=Angular y su respuesta JSON. El encabezado ngrok-skip-browser-warning se envía desde CourseApiService; el servidor permite ese encabezado en CORS.

Prueba desde la aplicación nativa y conserva la API y el túnel abiertos durante la demostración. Abrir la URL en un navegador por sí solo no demuestra que la app haya realizado la solicitud.

## Alternativas locales para comprobar antes del túnel

| Cliente | URL base de API |
|---|---|
| Navegador de tu computadora | http://localhost:3000 |
| Emulador Android de Android Studio | http://10.0.2.2:3000 |
| Teléfono real | URL HTTPS de ngrok |

La configuración Android permite HTTP para esas direcciones locales; usa HTTPS para ngrok. No uses localhost del teléfono para referirte a la API de tu computadora.

Si aparece el error de conexión: revisa que ambas terminales sigan abiertas, que el puerto sea 3000, que la URL guardada coincida con Forwarding y que /api/health responda a través de esa dirección. El cliente espera hasta 10 segundos y muestra el error; no sustituye los resultados por una búsqueda local.

Fuente: https://ngrok.com/docs/start.


## Crear talleres por ngrok de forma protegida

Buscar y abrir cursos no requiere una clave de la API. Para crear talleres desde el túnel, configura una clave independiente del authtoken de ngrok:

1. En una terminal genera una clave nueva:

```bash
node -e "console.log(require('node:crypto').randomBytes(24).toString('hex'))"
```

2. Copia ese resultado y, en **cmd de Windows**, inicia la API con la variable de entorno. Sustituye el texto de ejemplo por tu resultado:

```bat
set AULA_WRITE_TOKEN=PEGA_AQUI_LA_CLAVE_GENERADA
npm run start:api
```

Si la API ya estaba funcionando, detenla con Ctrl+C y vuelve a iniciarla en esa terminal. No compartas el valor ni lo añadas a GitHub.

3. En la aplicación guarda primero la URL HTTPS de ngrok. Después pega la clave en Settings → Clave para crear talleres → Guardar clave.
4. Vuelve al catálogo y usa Agregar taller o pull to refresh. El cliente envía Authorization: Bearer en ese POST. Los GET de búsqueda, detalle y prueba de conexión no llevan la clave.

La clave queda asociada al origen guardado en ese dispositivo. Si cambias la URL de ngrok, la nueva dirección no hereda automáticamente la clave; vuelve a asociarla desde Settings. Se guarda en el almacenamiento local de la aplicación, separado del código del proyecto, y se muestra en un campo oculto.

Sin AULA_WRITE_TOKEN, la API permite la creación solo desde una conexión local directa (sin cabeceras de proxy ni orígenes web desconocidos). Puedes desactivar también ese modo con AULA_ALLOW_LOCAL_WRITES=false. Cuando AULA_WRITE_TOKEN está configurada, incluso los POST locales requieren la clave. La lectura permanece disponible sin ella.

Hay un límite de 5 creaciones por minuto/IP y de 200 cursos en el catálogo. Un 401/403 indica clave ausente/incorrecta; un 429 pide esperar; un 409 indica el límite del catálogo. La clave es un mecanismo de demostración, no un sistema de usuarios o roles.

## Probar antes de guardar la dirección

Settings → Probar conexión comprueba que la dirección escrita responda con el estado de Express y SQLite. No guarda la URL automáticamente. Pulsa Guardar dirección para adoptarla. Una dirección del sitio web (puerto 4200) no sustituye la dirección de la API (puerto 3000).
