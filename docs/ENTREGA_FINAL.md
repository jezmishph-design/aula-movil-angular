# Entrega del último proyecto — Aula Móvil

## Título

**Aula Móvil: aplicación educativa con API Express, SQLite y estado reactivo con Redux.**

## Descripción breve

Aplicación Angular y NativeScript que consulta cursos mediante un servicio HTTP conectado a Express, filtra resultados por querystring y guarda datos en SQLite. Incluye configuración persistente del usuario, favoritos y un listado de «Leer ahora» que se actualiza mediante acciones, reducer y selectores de NgRx Store.

## URL que debes entregar

https://github.com/jezmishph-design/aula-movil-angular

Es el repositorio público de código solicitado por la consigna. Su README relaciona los diez criterios con archivos concretos.

## Actualizar e instalar en Windows

Descarga Code → Download ZIP desde GitHub y extrae en una carpeta nueva para conservar cualquier modificación de tu copia anterior. Si usas Git, revisa tus cambios locales antes de git pull --ff-only. En la carpeta que contiene package.json abre cmd.

Verifica Node.js 22.13 o superior e instala:

```bash
node --version
npm ci
```

### Terminal 1: API y base de datos

```bash
npm run start:api
```

Abre http://localhost:3000/api/health. La base SQLite y sus tablas se crean automáticamente. Deja la terminal abierta.

### Terminal 2: web

```bash
npm run start:web
```

Abre http://localhost:4200. Settings usa por defecto http://localhost:3000. Ahora la búsqueda depende de la API: tener solo la web abierta no permite consultar el catálogo.

### Android

Con Java 17, NativeScript CLI 8.8.2, Android SDK y el emulador estándar de 4 KB:

```bash
ns doctor android
adb shell getconf PAGE_SIZE
ns platform add android@8.8.6
ns run android --emulator
```

PAGE_SIZE debe devolver 4096. platform add se necesita en una copia sin plataforma Android. La URL predeterminada para el emulador es http://10.0.2.2:3000. La API debe seguir activa en la computadora.

### Túnel ngrok para la consigna

Sigue NGROK.md. Configura tu authtoken en tu computadora, ejecuta ngrok http 3000, copia la URL HTTPS y guárdala en Settings de la app nativa. El proyecto incluye la variable de configuración y el servicio; el túnel real necesita tu cuenta y una API en ejecución.

## Recorrido antes de entregar

1. Settings → Editar nombre → Guardar. Cierra y abre la app: el nombre se conserva.
2. Busca Angular mediante el botón y muestra la petición a la API.
3. Guarda un curso como favorito y abre Mis favoritos.
4. Pulsa Leer ahora y vuelve a Inicio: aparece en la lista. Repite: no se duplica.
5. Quita la lectura de Inicio y observa que la lista cambia.
6. Agrega un taller. Reinicia la API: el registro continúa en SQLite.
7. Sigue DEMO.md para revisar los diez criterios y el registro de VALIDACION.md.

Para la evaluación por pares, complementa el código con un video real de Android y del tráfico de ngrok. Las capturas del navegador acreditan únicamente la web. La comprobación nativa y el túnel de tu cuenta permanecen por realizar antes de presentar esas evidencias.

## Explicación para presentar

“El componente de búsqueda recoge el texto y lo envía a CourseApiService. El servicio usa HttpClient y la URL de Settings para llamar a Express con un parámetro q. Express consulta SQLite y devuelve el catálogo filtrado. El nombre del usuario se guarda localmente mediante un adaptador, con ApplicationSettings en móvil y localStorage en web. Desde favoritos, Leer ahora despacha un action de NgRx. Un reducer puro actualiza el estado y la pantalla Inicio observa el selector mediante Store.select y AsyncPipe, por lo que el listado cambia de forma reactiva.”
