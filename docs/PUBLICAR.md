# Repositorio y publicación del proyecto

Repositorio de este proyecto: https://github.com/jezmishph-design/aula-movil-angular

Esta es la URL que se entrega a los evaluadores. Las instrucciones siguientes se conservan como referencia para publicar una copia en otra cuenta.

## Opción sencilla: GitHub desde el navegador

1. Descomprime el ZIP.
2. En tu cuenta de GitHub, elige **New repository**.
3. Usa `aula-movil-angular` como nombre. Para revisión por pares, el repositorio debe ser visible para ellos: normalmente se utiliza un repositorio público.
4. Crea el repositorio vacío. Dentro, selecciona **Add file → Upload files**.
5. Sube **el contenido** de la carpeta `aula-movil`, conservando src, web, shared, App_Resources y docs. No subas solamente el ZIP. En la raíz deben quedar README.md y package.json, además de los archivos de configuración. Verifica que también esté .gitignore.
6. Guarda los cambios. Revisa que puedas navegar hasta src/app/cursos/cursos.module.ts.
7. Copia la dirección que muestra la página principal del repositorio. Esa es la URL de entrega.
8. Si es público, abre la dirección en una ventana sin sesión y comprueba que el código sea visible. Si es privado, concede acceso a quienes evalúan según las reglas de tu curso.

## Opción con Git y GitHub CLI

Ejecutar dentro de la carpeta descomprimida, después de instalar Git y GitHub CLI. `gh auth login` solicita tu autenticación directamente en GitHub; no pegues contraseñas ni tokens en el código.

```bash
git init -b main
git add .
git commit -m "Proyecto Aula Movil: Angular y NativeScript"
gh auth login
gh repo create aula-movil-angular --public --source=. --remote=origin --push
gh repo view --json url --jq .url
```

El último comando devuelve la URL real. Si el repositorio ya existe, usa su URL confirmada como remoto en lugar de crearlo otra vez.

## Antes de enviar

- Revisar que el repositorio contiene código y README, no solo archivos comprimidos.
- Comprobar npm ci, npm test, npm run check:mobile y npm run build:web.
- Ejecutar y revisar la app en un dispositivo/emulador Android; comparar iOS si tienes acceso a macOS/Xcode.
- Seguir docs/DEMO.md y conservar las evidencias reales que tu curso solicite.
- Pegar la URL del repositorio en el campo de entrega. La URL del sitio web y el ZIP son materiales complementarios.
