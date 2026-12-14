# Entrega final de Aula Móvil

## URL para la plataforma del curso

https://github.com/jezmishph-design/aula-movil-angular

Esta es la dirección del repositorio de código que pide la consigna. El código es público y el README relaciona los diez requisitos con los archivos que los demuestran.

## Qué contiene esta versión

- Seis cursos con título, descripción, categoría, nivel, duración sugerida y objetivo.
- Tres lecciones por curso: 18 explicaciones con ejemplo y actividad práctica.
- Lista con búsqueda, detalle completo, temario y estados vacíos.
- Agregar y quitar favoritos desde lista y detalle; consultar y abrir los guardados.
- Favoritos persistentes mediante el servicio global y los adaptadores web/móvil.
- Código de negocio y contenido compartidos entre Angular web y NativeScript.
- Evidencias de la plantilla, módulos, rutas, ngFor, CSS por plataforma, ícono e isAndroid.

## Cómo actualizar una copia descargada como ZIP

1. Descarga el ZIP actual desde GitHub: Code → Download ZIP.
2. Extrae el contenido en una carpeta nueva para conservar cualquier cambio de tu copia anterior.
3. Entra en la carpeta donde está package.json. En el Explorador de Windows escribe cmd en la barra de dirección y pulsa Enter.
4. Instala las dependencias con npm ci.
5. Para web, ejecuta npm run start:web y abre http://localhost:4200.
6. Para Android, conserva NativeScript CLI 8.8.2 y Java 17. Ejecuta ns platform add android@8.8.6 si esa nueva carpeta aún no tiene la plataforma.
7. Inicia un emulador estándar de 4 KB, verifica adb shell getconf PAGE_SIZE → 4096 y ejecuta ns run android --emulator.

Si utilizas un clon Git y tienes cambios locales, revísalos antes de actualizar la rama main. Los favoritos guardados solo contienen IDs; los IDs de los seis cursos se mantienen en esta versión.

## Cómo demostrar el trabajo

Sigue docs/DEMO.md. Durante la revisión muestra una búsqueda, el detalle de un curso, su objetivo, una lección y su actividad. Guarda el curso, abre Mis favoritos desde el drawer, vuelve al detalle y quítalo. Finalmente, muestra la tabla de los diez requisitos del README y los resultados de validación.

El contenido está planteado como una demostración educativa con lectura y práctica. La consigna no pide videos, pagos, inscripción, certificados ni seguimiento de progreso.

## Validación y límites

El usuario confirmó el funcionamiento de web y Android el 14 de diciembre de 2026. Las siete pruebas y las comprobaciones de compilación y empaquetado también finalizaron correctamente. Consulta docs/VALIDACION.md para distinguir las comprobaciones automáticas de las pruebas manuales reportadas por el usuario.

La ejecución nativa en iOS permanece pendiente; se verificó su empaquetado AOT. El README conserva la configuración del emulador de 4 KB y el contexto del fallo previo en una imagen experimental de 16 KB.

Para la revisión por pares, valora cada requisito con evidencia concreta y añade observaciones sobre claridad, funcionamiento y comprensión del código.
