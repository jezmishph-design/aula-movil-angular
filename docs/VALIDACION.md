# Validación de la actividad de interacciones

Actualizado: 14 de diciembre de 2026. Esta revisión agrega listas nativas, formularios, plugins, gestos, animaciones y splash al proyecto anterior.

## Resultados automáticos

| Comprobación | Resultado | Alcance |
|---|---|---|
| npm test | 11 pruebas aprobadas, 0 fallidas | Búsqueda, IDs, favoritos, observadores, persistencia, almacenamiento corrupto, DI, talleres aleatorios, edición de categoría, notas y directiva sobre FormControl |
| npm run check:mobile | Correcto | TypeScript y plantillas Angular con strictTemplates; incluye ListView, formulario y directiva |
| npm run build:web | Correcto | Compilación de producción de Angular, con el feature Cursos lazy |
| npm run bundle:android | Correcto | JavaScript/CSS/AOT y resolución de plugins; no compila recursos Android ni APK |
| npm run bundle:ios | Correcto | JavaScript/CSS/AOT; no compila ni ejecuta la app iOS |
| Recursos XML nuevos | Bien formados | Vector del libro, splash, colores y tema Android 12+; esta comprobación sintáctica no sustituye AAPT ni el inicio nativo |
| git diff --check | Correcto | Sin errores de espacios en los cambios |

El entorno de revisión utiliza Node.js 24; el proyecto recomienda Node.js 22 y el workflow conserva Node.js 22. Las dependencias quedan fijadas en package-lock.json.

## Qué no se ha comprobado en esta revisión

No hay Android SDK, adb ni emulador configurados en este entorno. No se ha construido un APK ni ejecutado el nuevo listado nativo. Debe seguirse DEMO.md en un emulador/teléfono para confirmar:

- Deslizar para actualizar con el plugin, incluyendo una búsqueda vacía o sin resultados.
- Apertura del curso correcto al tocar una fila filtrada.
- Diálogo action, cancelación y actualización visible de la categoría.
- Toast, longPress y animación sin apertura accidental del detalle.
- Escritura, error y guardado de la nota con el teclado nativo.
- Splash personalizado mediante un inicio en frío, especialmente en Android 12+.

La compilación de la web pasó; no se completó su prueba interactiva local. El Chromium de este entorno no tiene su binario y la descarga del navegador fue bloqueada por la red. Por ello no se incluyen capturas ni se acredita una prueba visual de esta versión.

La ejecución iOS requiere macOS y Xcode y también queda pendiente.

## Confirmación anterior

El usuario había confirmado el funcionamiento web y Android de la versión anterior el 14/12/2026. Esa confirmación corresponde a las pantallas previas, sin estos nuevos plugins ni interacciones; no se reutiliza como evidencia de ejecución de esta entrega.

La base conserva NativeScript Android 8.8.6. Para la demostración se mantiene el emulador estándar de 4 KB (adb shell getconf PAGE_SIZE → 4096) descrito en README. La imagen experimental de 16 KB del registro previo no está acreditada como compatible.

## Evidencias para evaluación por pares

La tabla del README enlaza cada requisito con su implementación. DEMO.md indica la acción y el resultado esperado para que el evaluador compruebe el comportamiento en Android. ENTREGA_FINAL.md contiene la URL, el texto de presentación y cómo actualizar una copia anterior.

## Ajuste de animaciones — 17 de diciembre de 2026

El giro se amplía de 400 a 1000 ms y se agrega un pulso de 500 ms: el control crece un 20 % y vuelve a su tamaño original. La secuencia completa dura 1.5 segundos. En Android se restablecen rotación y escala incluso si se cancela la secuencia; en web ambos efectos se activan al agregar un favorito y se desactivan con la preferencia de reducir movimiento.

Se repitieron correctamente check:mobile, build:web, bundle:android y git diff --check. No se añadieron pruebas unitarias para este ajuste visual. La observación en navegador y emulador continúa pendiente; el guion de DEMO.md describe los dos efectos que deben verse.
