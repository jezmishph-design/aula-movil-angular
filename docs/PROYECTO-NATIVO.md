# Aula Móvil — Funciones nativas y pruebas automáticas

Repositorio para entregar: https://github.com/jezmishph-design/aula-movil-angular

Esta etapa agrega **Dispositivo** al menú Android: Firebase Messaging, Toast de mensajes entrantes, compartir texto/imagen, cámara y Google Maps con marcador. Conserva Express, SQLite, favoritos, Settings y Redux del proyecto anterior.

**Estado de la entrega 3.0:** los diez criterios quedaron verificados mediante pruebas automáticas, capturas revisadas y confirmación manual del usuario en Android con su configuración propia. El [registro de validación](VALIDACION.md#verificación-en-windows-y-android-reportada-por-el-usuario) especifica la procedencia y los límites de cada evidencia. Un bundle AOT sigue siendo distinto de la ejecución nativa; cada nueva instalación debe usar su propia configuración Firebase/Maps.

La revisión **3.1** mejora estados, errores, fotografías, interfaz y automatización. Consulta [MEJORAS-3.1.md](MEJORAS-3.1.md) para sus pruebas y actualización. Conserva tu configuración propia al descargar el nuevo ZIP y vuelve a ejecutar configure:native. El token ahora se muestra con **Mostrar token FCM**. Los comandos de esta guía siguen disponibles.

## 1. Actualizar el proyecto en Windows

Si utilizas Git, abre PowerShell en la carpeta del proyecto, donde está `package.json`:

```powershell
git pull origin main
npm ci
```

Si Windows no encuentra Git o trabajas desde una copia ZIP, descarga **Code → Download ZIP** desde el repositorio y extrae en una carpeta nueva. Conserva aparte cualquier configuración local de tu copia anterior. En el Explorador abre la carpeta que contiene package.json y package-lock.json, escribe powershell en la barra de direcciones y pulsa Enter. Antes de instalar, `Test-Path .\package.json` y `Test-Path .\package-lock.json` deben devolver True; luego ejecuta `npm ci`. No ejecutes los comandos desde C:\Windows\System32.

Mantén Node 22.13 o superior, Java 17 y el Android SDK usados antes. Esta base sigue en NativeScript CLI 8.8.2 / Android 8.8.6. Usa tu emulador de páginas de 4 KB, preferiblemente una imagen **Google Play** o Google APIs con servicios de Google actualizados. También puedes conectar un teléfono Android con depuración USB.

## 2. Crear Firebase con tu cuenta

1. Entra a https://console.firebase.google.com/ con tu cuenta de Google y crea un proyecto. Analytics es opcional para esta actividad.
2. Agrega una aplicación **Android** con este nombre exacto de paquete: **org.aulamovil.catalogo**. No registres la aplicación web para sustituir esta configuración.
3. Descarga `google-services.json` y guárdalo dentro de `config` en tu copia local del repositorio. El nombre final debe ser `config/google-services.json`, sin sufijos como `(1)`.
4. No pegues keys de un ejemplo ni descargues una clave de cuenta de servicio. Este cliente usa el archivo de la aplicación Android; no necesita credenciales de administrador.

El plugin NativeScript incorpora la dependencia y el plugin Gradle de Google Services; no copies instrucciones Kotlin/Java al código TypeScript.

## 3. Crear la clave de Google Maps para Android

1. Entra a https://console.cloud.google.com/ y selecciona tu proyecto.
2. Habilita **Maps SDK for Android**. Google exige asociar una cuenta de facturación para usar este SDK; revisa esa condición en tu cuenta antes de activarla. Esta guía no activa facturación automáticamente.
3. Crea una API key y restringe su uso a **Aplicaciones Android** y a **Maps SDK for Android**.
4. Agrega el paquete `org.aulamovil.catalogo` y la huella **SHA-1 del certificado con que firmas la APK**. Para la compilación debug habitual en Windows:

```powershell
keytool -list -v -alias androiddebugkey -keystore "$env:USERPROFILE\.android\debug.keystore" -storepass android -keypass android
```

Si no existe el certificado, realiza primero la preparación/compilación debug de Android; también puedes consultar el reporte de firma del proyecto Gradle generado. Si NativeScript utiliza otro certificado, registra su SHA-1 real. Una APK release requiere su propia huella.

5. Copia la clave a tu configuración local del siguiente paso. No la coloques en README, capturas públicas ni commits. Aunque una key Android se incluye en la APK, las restricciones de paquete/SHA-1/API limitan su uso.

El mapa usa un marcador fijo en la **Biblioteca Central de la UNAM, Ciudad de México**, con coordenadas de demostración `19.3322, -99.1863`. No solicita GPS ni utiliza la ubicación del usuario.

## 4. Aplicar tu configuración local

```powershell
Copy-Item config\native.example.json config\native.local.json
notepad config\native.local.json
```

En `androidMapsApiKey`, coloca tu clave real de Maps. Conserva `firebaseAndroidFile` como `config/google-services.json` si guardaste allí el archivo. Después:

```powershell
npm run configure:native
```

El comando valida el formato y el paquete Android antes de copiar los recursos:

- `App_Resources/Android/src/google-services.json`: lo consume Google Services.
- `App_Resources/Android/maps.properties`: lo lee `app.gradle` y lo inyecta en el metadata `com.google.android.geo.API_KEY` del manifest.

Estos archivos y los originales de `config` están excluidos de Git. La configuración se aplica **antes de compilar**, no en Settings. Settings mantiene el nombre y la URL de Express/ngrok; esa URL no sirve como clave Firebase ni Maps.

## 5. Ejecutar y comprobar Android

En una terminal inicia `npm run start:api`; conserva el túnel ngrok si utilizas un teléfono. En otra terminal:

```powershell
ns doctor android
ns clean
ns run android --emulator
```

Si todavía no tienes plataforma: `ns platform add android@8.8.6`. Para teléfono: `ns run android --device ID`, obteniendo el ID con `adb devices`.

Al abrir Aula Móvil entra en **Menú → Dispositivo**. Si la búsqueda usa ngrok, conserva la dirección en Settings como en la etapa anterior.

### Notificación real y Toast

1. Pulsa **Activar notificaciones / Obtener token** y acepta el permiso del sistema. En Android 13 o superior puede aparecer la solicitud de notificaciones. Si se deniega, habilita el permiso en Ajustes de Android → Aplicaciones → Aula Móvil → Notificaciones.
2. Se mostrará el **token FCM real** asignado a esa instalación. Pulsa **Copiar token FCM**. El token no es la API key y puede cambiar al reinstalar o borrar datos; usa siempre el actual.
3. En Firebase abre **Messaging / Cloud Messaging** y crea una notificación con título y cuerpo. Selecciona **Enviar mensaje de prueba**, pega el token y envía.
4. Deja Aula Móvil **abierta en primer plano**: debe aparecer un Toast con título/cuerpo y un registro con hora en Dispositivo. Los listeners viven en un servicio raíz inicializado al arrancar, así que también reciben mientras navegas por otras pantallas.
5. En segundo plano el sistema gestiona la bandeja; al tocar una notificación, la app registra su apertura y muestra el Toast. No se promete un Toast sobre otras aplicaciones ni recepción si Android ha forzado la detención.

Si falla: verifica que el archivo pertenece al mismo proyecto desde donde envías, que el paquete coincide, que hay Internet y Google Play Services, y que recompilaste después de configurar. No publiques el token completo como evidencia pública.

### Texto, imágenes y cámara

1. Edita el texto de recomendación y pulsa **Compartir texto**. Debe abrirse la hoja de compartir del sistema; selecciona una aplicación instalada para completar el envío.
2. Pulsa **Compartir imagen de Aula Móvil**. Comparte la tarjeta PNG incluida en `src/assets/share-card.png`.
3. Pulsa **Tomar fotografía**, acepta Cámara, toma una foto y confirma. Debe aparecer la vista previa.
4. Pulsa **Compartir mi fotografía**: debe abrir el mismo mecanismo nativo con la foto tomada. Verifica también que la app receptora pueda abrirla.
5. Prueba cancelar la cámara y denegar el permiso: no debe cerrarse Aula Móvil y debe permitir reintentar. **Eliminar vista previa** libera la referencia mostrada; no borra archivos que la cámara o la app receptora hayan guardado.

Se usan `@nativescript/camera` y `@nativescript/social-share`, no un formulario HTML para simularlos. La foto no se envía a Express ni se almacena en Redux. Los plugins pueden crear archivos temporales locales; el usuario elige cuándo y dónde compartir.

### Mapa y marcador

En Dispositivo desplázate hasta **Un lugar para aprender**. Deben verse las calles/teselas de Google Maps y un marcador; tócalo para ver Biblioteca Central · UNAM. El mensaje “Marcador agregado” confirma la llamada al SDK, pero **la evidencia requiere que el mapa se vea**, no solo ese mensaje.

Un mapa gris con el logo de Google suele indicar key/API/facturación/paquete/SHA-1 incorrectos. Revisa las restricciones y `adb logcat` buscando errores de autorización de Google Maps; vuelve a compilar si cambiaste la clave local. No publiques logs que contengan credenciales.

## 6. Jasmine, Karma y JUnit

Requiere Google Chrome instalado. Desde la carpeta del proyecto:

```powershell
npm run test:jasmine
Test-Path reports\karma\junit.xml
notepad reports\karma\junit.xml
```

Se ejecutan **46 pruebas Jasmine en Chrome Headless**: se conservan las ocho del reducer/selectores y las tres originales de presentación, y se agregan casos de Firebase, cámara, conservación y compartir. `karma.conf.cjs` usa `reporters: ['progress', 'junit']` y **karma-junit-reporter**. El comando comprueba además que el XML contenga tests y no registre fallos.

Si Chrome no se encuentra, indica su ruta real antes de ejecutar, por ejemplo:

```powershell
$env:CHROME_BIN = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
npm run test:jasmine
```

`npm test` ejecuta también las 31 pruebas previas de cliente, nueve de API y cinco de configuración: **91 pruebas en total**. El reporte de Karma contiene las 46 pruebas Jasmine, no las 91.

### Automatización funcional

```powershell
npx playwright install chromium
npm run test:e2e
```

Playwright compila la web, levanta Express con SQLite en memoria y sirve el build web. Usa los puertos 3000 y 4200: detén las terminales anteriores que los ocupen para esta prueba. Ejecuta dos recorridos a dos tamaños (1280 y 390 px): búsqueda/favorito/Leer ahora/cambio y restauración del estado, y nombre persistente/búsqueda sin resultados/recuperación. La revisión 3.1 añade compartir cursos y fallback seleccionable: son **ocho pruebas funcionales web**, con salida adicional `reports/e2e/junit.xml`.

Si la descarga del navegador no avanza, puedes cancelarla con Ctrl+C y utilizar el Chrome instalado. En la misma PowerShell:

```powershell
$chrome = @(
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe"
  "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe"
  "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1

if ($chrome) {
  $env:CHROME_BIN = $chrome
  npm run test:e2e
} else {
  Write-Host "No se encontró Chrome en las rutas habituales."
}
```

El usuario completó las cuatro pruebas de la entrega 3.0 en Windows usando esta alternativa; la revisión 3.1 utiliza el mismo mecanismo y amplía a ocho recorridos.

El workflow de GitHub Actions ejecuta las pruebas y publica los XML en el artefacto **reportes-validacion** en 3.1, descargable desde la ejecución de Actions. No se usan capturas web como prueba del funcionamiento de plugins Android. La prueba funcional de cámara, compartir, mapa y FCM se realiza en un Android real o emulador compatible con tu cuenta.

## 7. Evidencias para los diez criterios

| Criterio | Código / evidencia esperada | Estado de esta revisión |
|---|---|---|
| 1. Firebase y token propio | `firebase-notifications.service.ts`; token generado en pantalla, con tu google-services.json | Verificado en captura Android tras configurar la cuenta propia |
| 2. Toast de notificación entrante | `onMessage` / `onNotificationTap` → Toasty y registro | Recepción y Toast confirmados por el usuario |
| 3. Compartir texto | `DeviceMediaService.text` → `shareText` | Prueba manual confirmada por el usuario |
| 4. Compartir imagen | `DeviceMediaService.cover` → `shareImage` | Prueba manual confirmada por el usuario |
| 5. Cámara | `requestCameraPermissions` + `takePicture` | Prueba manual confirmada por el usuario |
| 6. Compartir foto tomada | ImageSource de la captura → `shareImage` | Prueba manual confirmada por el usuario |
| 7. Google Maps propio | GoogleMapsModule, metadata y clave local restringida | Mapa cargado verificado en captura con configuración propia |
| 8. Marker | `onMapReady` → `map.addMarker` | Marcador visible en captura Android |
| 9. Jasmine prueba reducer | `tests/jasmine/reading.reducer.spec.mjs` | Ocho pruebas del reducer/selectores aprobadas; suite Jasmine confirmada también en Windows |
| 10. Karma JUnit Reporter | `karma.conf.cjs`, `scripts/check-junit.mjs`, XML generado | XML generado; captura Windows con 11 tests y cero errores/fallos |

Guarda capturas o un video de los pasos nativos una vez probados. Para Firebase muestra el estado y una parte del token ocultando el resto, junto al Toast real. Para Maps muestra teselas y marcador. Para Jasmine muestra el total aprobado y el archivo XML generado. El repositorio contiene una copia del reporte local en `docs/evidencias/karma-junit.xml`; cada ejecución regenera su reporte en `reports/karma/junit.xml`.

## Compatibilidad y límites

Se fijaron versiones de plugins para la base del curso: Firebase Core/Messaging/Messaging Core 3.3.0, Maps 1.7.5, Camera 5.0.15 y Social Share 2.3.0. Messaging Core se fija explícitamente porque Messaging declara una dependencia comodín. El asistente validó AOT y plantillas estrictas en su entorno. El usuario compiló y ejecutó la app Android y confirmó las pruebas nativas en su equipo. La versión exacta de cada herramienta local no se infiere de esas capturas. Las dos procedencias de validación se documentan por separado.

Esta entrega se enfoca en **Android**, como tu flujo previo. Aunque se comprueba el bundle iOS, la configuración propia de Maps/iOS, APNs, firma Apple y prueba de cámara/notificaciones iOS no forman parte de la validación realizada. Para iOS se necesitan macOS/Xcode y credenciales Apple/Firebase de esa plataforma.

## Fuentes oficiales

- https://docs.nativescript.org/plugins/firebase-core
- https://docs.nativescript.org/plugins/firebase-messaging
- https://docs.nativescript.org/plugins/camera
- https://docs.nativescript.org/plugins/social-share
- https://docs.nativescript.org/plugins/google-maps
- https://firebase.google.com/docs/android/setup
- https://firebase.google.com/docs/cloud-messaging/android/get-started
- https://developers.google.com/maps/documentation/android-sdk/get-api-key
- https://developers.google.com/maps/documentation/android-sdk/usage-and-billing
- https://github.com/karma-runner/karma-junit-reporter
