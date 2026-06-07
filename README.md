# Kloudra Web

Sitio web corporativo de Kloudra construido como proyecto Vite con Tailwind CSS v4.

## Estructura

- `index.html`: documento principal.
- `src/main.js`: interacciones, canvas de red, navegación móvil y formulario.
- `src/styles.css`: Tailwind v4, tokens de marca y estilos de componentes.
- `public/contact.php`: endpoint del formulario de contacto. Envia solicitudes a `info@kloudra.io`.
- `public/assets/brand`: logos, favicon e isotipo de Kloudra.
- `public/assets/previews`: capturas de revisión.
- `scripts/publish-hostinger.ps1`: build y publicación de la rama `hostinger` para Hostinger.

## Comandos

```bash
npm install
npm run dev
npm run build
npm run preview
```

En Windows, si PowerShell bloquea `npm` por la política de ejecución de scripts, usa `npm.cmd`:

```bash
npm.cmd install
npm.cmd run dev
npm.cmd run build
npm.cmd run preview
```

## Ejecutar en local

1. Entra a la carpeta del proyecto:

```bash
cd D:\Kloudra\App
```

2. Instala dependencias si es la primera vez o si cambió `package.json` / `package-lock.json`:

```bash
npm.cmd install
```

3. Levanta el servidor de desarrollo:

```bash
npm.cmd run dev
```

4. Abre la URL que muestra Vite en la terminal. Normalmente será:

```text
http://127.0.0.1:5173/
```

5. Edita los archivos necesarios. Vite recarga el sitio automáticamente mientras el servidor local está activo.

## Proceso después de cada cambio

Cada vez que hagas un cambio en el sitio:

1. Ejecuta el sitio en local y revisa la página afectada.

```bash
npm.cmd run dev
```

2. Genera la versión de producción.

```bash
npm.cmd run build
```

3. Revisa localmente el build final antes de subirlo.

```bash
npm.cmd run preview
```

4. Abre la URL que muestra Vite Preview, normalmente:

```text
http://127.0.0.1:4173/
```

5. Si todo está bien, sube al servidor el contenido completo de la carpeta:

```text
D:\Kloudra\App\dist
```

Importante: al servidor se sube el contenido de `dist`, no `src`, `node_modules` ni los archivos de desarrollo.

## Formulario de contacto

El formulario de contacto envia los datos a:

```text
/contact.php
```

El archivo fuente está en:

```text
D:\Kloudra\App\public\contact.php
```

Vite copia ese archivo al build final dentro de `dist`, por eso queda disponible en el servidor como:

```text
https://kloudra.io/contact.php
```

El correo de destino configurado es:

```text
info@kloudra.io
```

Notas importantes:

- El formulario solo enviará correos en Hostinger o en un servidor con PHP activo.
- En local con `npm.cmd run dev`, el formulario puede mostrar error porque Vite no ejecuta PHP.
- El endpoint usa `mail()` de PHP. Si Hostinger bloquea o limita `mail()`, hay que cambiarlo por SMTP autenticado.
- El remitente se configura como `info@kloudra.io` y el email del visitante queda como `Reply-To`, para que puedas responder directamente desde el buzón.

## Subir al servidor

Este proyecto genera un sitio estático. El servidor debe servir los archivos compilados desde `dist`.

Flujo recomendado:

1. Ejecuta `npm.cmd run build`.
2. Borra o reemplaza los archivos antiguos del directorio público del servidor.
3. Copia todo el contenido de `D:\Kloudra\App\dist` al directorio público del servidor.
4. Verifica en el navegador la URL pública del sitio.
5. Si el servidor usa caché o CDN, limpia la caché después de subir cambios.

Ejemplos comunes de directorio público en servidores:

```text
/var/www/kloudra.io/html
/var/www/html
/home/usuario/public_html
```

La carpeta exacta depende del proveedor o configuración del servidor.

## Subir cambios con Git y Hostinger

Hostinger permite desplegar un repositorio Git desde hPanel. El flujo se configura desde `Websites` / `Sitios` -> `Manage` / `Administrar` -> `Avanzado` -> `Git`, seleccionando la dirección del repositorio y la rama. Si dejas vacío el `Install Path` o `Root directory`, Hostinger despliega en `/public_html`. El directorio de instalación debe estar vacío la primera vez.

Para este proyecto Vite, el servidor debe recibir los archivos ya compilados. Por eso el flujo recomendado es:

- Rama `main`: código fuente del proyecto.
- Rama `hostinger`: contenido final generado desde `dist`, listo para publicarse en `/public_html`.

### Preparar el repositorio local.

Ejecuta esto una sola vez dentro de `D:\Kloudra\App`:

```bash
git init
git branch -M main
git add .
git commit -m "Initial Kloudra website"
```

Después crea un repositorio remoto, por ejemplo en GitHub, y conecta el remoto:

```bash
git remote add origin URL_DEL_REPOSITORIO
git push -u origin main
```

Ejemplo de URL:

```text
https://github.com/usuario/kloudra-web.git
```

### Configurar Hostinger una sola vez

En hPanel:

1. Entra a `Websites` / `Sitios`.
2. Selecciona el sitio de Kloudra y abre `Manage` / `Administrar`.
3. Abre `Avanzado`.
4. Entra a `Git`.
5. Conecta tu cuenta de GitHub si Hostinger lo pide.
6. Selecciona el repositorio remoto.
7. Selecciona la rama `hostinger`.
8. Deja `Install Path` o `Root directory` vacío para desplegar en `/public_html`.
9. Asegúrate de que `/public_html` esté vacío en la primera instalación.
10. Haz clic en `Deploy`.
11. Activa `Auto Deployment` si quieres que Hostinger publique automáticamente cada push a `hostinger`.

### Subir a Hostinger después de cada cambio

Usa estos comandos desde **CMD** en VS Code o Windows Terminal.

1. Entra al proyecto.

```cmd
cd /d D:\Kloudra\App
```

2. Revisa los cambios pendientes.

```cmd
git status
```

3. Guarda los cambios en la rama `main`.

```cmd
git add .
git commit -m "Describe el cambio"
git push origin main
```

Si `git commit` responde `nothing to commit`, no hay cambios nuevos en el código fuente.

4. Genera el build, crea/actualiza la rama `hostinger` y súbela al repositorio.

```cmd
powershell -ExecutionPolicy Bypass -File scripts\publish-hostinger.ps1
```

Este script ejecuta internamente:

- `npm.cmd run build`
- copia `dist` a `.deploy-hostinger`
- crea o actualiza la rama `hostinger`
- hace `git push -f origin hostinger`

5. En Hostinger, si tienes `Auto Deployment` activo, espera a que publique el cambio. Si no lo tienes activo, entra a `Avanzado` -> `Git` y presiona `Deploy` manualmente.

6. Abre el sitio público en Chrome y verifica el cambio.

Resumen rápido para cada cambio:

```cmd
cd /d D:\Kloudra\App
git status
git add .
git commit -m "Describe el cambio"
git push origin main
powershell -ExecutionPolicy Bypass -File scripts\publish-hostinger.ps1
```

Si Hostinger tiene caché o CDN activo y no ves el cambio, limpia la caché después del despliegue.

### Si el script falla por remoto faltante

Verifica el remoto:

```cmd
git remote -v
```

Si no aparece `origin`, agrega la URL del repositorio:

```cmd
git remote add origin URL_DEL_REPOSITORIO
git push -u origin main
```

También puedes pasar la URL directamente al script:

```cmd
powershell -ExecutionPolicy Bypass -File scripts\publish-hostinger.ps1 -RemoteUrl URL_DEL_REPOSITORIO
```

### Si Git muestra `dubious ownership`

Ejecuta:

```cmd
git config --global --add safe.directory D:/Kloudra/App
```

Después repite:

```cmd
git status
```
