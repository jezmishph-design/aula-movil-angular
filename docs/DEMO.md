# Demostración de la actividad (5–7 minutos)

Usa Android con esta versión instalada. La tabla del README permite mostrar después el código que respalda cada paso.

| Paso | Qué hacer | Resultado esperado | Requisitos |
|---|---|---|---|
| 1 | Cerrar completamente y abrir desde el ícono | Splash azul con libro blanco/dorado y después bienvenida Aula Móvil | 10, imágenes y bienvenida |
| 2 | Pulsar Abrir catálogo; buscar navegacion, limpiar y buscar una palabra inexistente | Un curso coincidente; luego todos; después mensaje sin resultados. Mostrar ListView/ng-template/FlexboxLayout en el código | 1 y 6 |
| 3 | Limpiar y tocar el título o área libre de Navegación modular | Abre el detalle del curso seleccionado. Mostrar RouterExtensions.navigate | 2 |
| 4 | Volver al listado, situarse arriba y deslizar hacia abajo | Indicador nativo, un taller nuevo al principio y toast de confirmación. Repetir: otro ID y número de práctica | 3 y 5 |
| 5 | Pulsar Cambiar categoría; seleccionar Desarrollo móvil | La categoría se modifica en el listado; abrir detalle para verla. Probar Cancelar: no cambia | 4 |
| 6 | Pulsar Guardar en favoritos | Mensaje toast, giro de 1 segundo y pulso de 0.5 segundos: el botón crece un 20 % y vuelve a su tamaño. Abrir Mis favoritos para comprobar el curso | 5 y 9 |
| 7 | Volver; mantener pulsada la estrella del curso | Cambia el favorito, la estrella gira y después aumenta/reduce su tamaño; aparece toast, sin abrir accidentalmente el detalle | 8 y 9 |
| 8 | Abrir detalle; escribir cuatro letras o solamente espacios en la nota | Mensaje de validación y Guardar nota desactivado | 6 y 7 |
| 9 | Escribir una frase de 5–160 caracteres y Guardar nota | Botón habilitado, nota guardada y toast. Salir y volver: nota conservada durante la sesión. Probar 161 caracteres: vuelve a ser inválida | 5, 6 y 7 |
| 10 | Mostrar README, módulo del plugin, directiva y resultados de validación | Cada requisito tiene archivo y comportamiento identificables | Evidencias de aprendizaje |

Si hay una búsqueda activa, actualizar la limpia para que el nuevo taller sea visible. Los talleres pueden repetir tema, con IDs distintos. Las categorías y notas duran durante la sesión.

Para comprobar persistencia, guarda uno de los seis cursos iniciales, cierra y abre la aplicación y revisa Mis favoritos. Los talleres generados no se conservan después de reiniciar.

## Evidencias opcionales

- Captura del splash real y de la bienvenida.
- Video de deslizar para actualizar, elegir categoría y mantener pulsada la estrella.
- Capturas del formulario inválido y válido.
- Captura del detalle y favoritos.

Estos archivos se deben obtener al ejecutar la versión actual; no se incluyen evidencias nativas simuladas.

## Evaluar a un compañero

Comprueba cada punto en su código y en su aplicación. Para cada requisito registra si funciona, si es parcial o si falta, con una observación concreta. Considera también si la persona explica sus decisiones y puede relacionarlas con el contenido del módulo.
