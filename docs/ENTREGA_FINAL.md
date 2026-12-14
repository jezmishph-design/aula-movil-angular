# Entrega final — Aula Móvil

## Dirección que debes entregar

https://github.com/jezmishph-design/aula-movil-angular

Es la URL del repositorio de código público. La consigna pide esta dirección; el enlace de una página web y un ZIP no la sustituyen.

## Título y descripción sugeridos

**Aula Móvil: catálogo interactivo de cursos con Angular y NativeScript.**

Aplicación educativa que permite buscar cursos, consultar su contenido, guardar favoritos y escribir notas de aprendizaje. Integra actualización del listado mediante pull to refresh, selección de categorías con un diálogo action, notificaciones toast, validación personalizada, gestos, animaciones y una pantalla de inicio Android personalizada.

## Actualizar tu copia en Windows

Si descargaste un ZIP antes, descarga nuevamente **Code → Download ZIP** desde el repositorio y extrae en una carpeta nueva. Eso conserva cualquier cambio particular de tu copia anterior. En la carpeta que contiene package.json, escribe cmd en la barra de dirección del Explorador y pulsa Enter.

Si trabajas con Git y tu copia no tiene modificaciones locales pendientes, puedes actualizarla con git pull --ff-only. Si tienes cambios locales, revísalos antes para no perderlos.

```bash
npm ci
```

Para web:

```bash
npm run start:web
```

Abre http://localhost:4200. Para Android, con Java 17, SDK, NativeScript CLI 8.8.2 y el emulador de 4 KB funcionando:

```bash
ns doctor
adb shell getconf PAGE_SIZE
ns platform add android@8.8.6
ns run android --emulator
```

PAGE_SIZE debe ser 4096. platform add se ejecuta cuando esa carpeta no tiene todavía la plataforma Android. Se deben reinstalar y recompilar los cambios: una aplicación o un APK anteriores no incluyen los nuevos plugins.

## Revisión final antes de enviar

1. Ejecuta Android desde la copia actualizada.
2. Sigue los diez pasos de DEMO.md: splash, búsqueda, detalle, actualización, categoría, toast, nota válida/inválida, pulsación prolongada y animación.
3. Registra capturas o un video real si deseas complementar la entrega. No uses la versión web como evidencia de controles nativos.
4. Comprueba que los pares pueden abrir el repositorio y leer la tabla del README.
5. Pega la URL en la plataforma del curso.

No se necesitan videos didácticos, inscripciones ni certificados de cursos para cumplir esta consigna. El contenido ya incluye explicaciones, ejemplos y actividades.

## Explicación breve del trabajo

“El catálogo y el detalle comparten un servicio Angular. El listado móvil usa ListView con FlexboxLayout y abre el curso mediante RouterExtensions.navigate. Al deslizar hacia abajo, el plugin agrega un taller local aleatorio. El diálogo action actualiza la categoría del objeto. Los favoritos muestran un toast y una animación, y también responden a una pulsación prolongada. En el detalle, una directiva registrada en NG_VALIDATORS valida la nota enlazada con ngModel. Finalmente, Android tiene un splash con el libro y los colores de Aula Móvil.”

## Alcance de la comprobación

El código tiene comprobaciones automáticas; el registro está en VALIDACION.md. La confirmación anterior de funcionamiento web y Android correspondía a la versión previa. **Esta nueva versión requiere repetir la demostración nativa en tu emulador o teléfono**, especialmente para plugins, gesto, animación y splash. No se promete una calificación: depende del funcionamiento observado y de la evaluación por pares.
