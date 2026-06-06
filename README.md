# Kloudra Web

Sitio web corporativo de Kloudra construido como proyecto Vite con Tailwind CSS v4.

## Estructura

- `index.html`: documento principal.
- `src/main.js`: interacciones, canvas de red, navegación móvil y formulario.
- `src/styles.css`: Tailwind v4, tokens de marca y estilos de componentes.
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

Hostinger permite desplegar un repositorio Git desde hPanel. Según la documentación de Hostinger, el flujo se configura desde `Websites` / `Sitios` -> `Manage` / `Administrar` -> `Git`, seleccionando la dirección del repositorio y la rama. Si dejas vacío el `Install Path`, Hostinger despliega en `/public_html`. El directorio de instalación debe estar vacío la primera vez.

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

### Publicar una versión para Hostinger

Cada vez que quieras subir cambios:

1. Guarda los cambios en `main`.

```bash
git add .
git commit -m "Describe el cambio"
git push origin main
```

2. Genera el build.

```bash
npm.cmd run build
```

3. Crea o actualiza una rama `hostinger` con el contenido de `dist`.

Forma recomendada:

```bash
powershell -ExecutionPolicy Bypass -File scripts\publish-hostinger.ps1
```

Si todavía no configuraste `origin`, puedes pasar la URL del repositorio:

```bash
powershell -ExecutionPolicy Bypass -File scripts\publish-hostinger.ps1 -RemoteUrl URL_DEL_REPOSITORIO
```

Forma manual equivalente:

```bash
mkdir .deploy-hostinger
robocopy dist .deploy-hostinger /MIR
cd .deploy-hostinger
git init
git branch -M hostinger
git remote add origin URL_DEL_REPOSITORIO
git add .
git commit -m "Deploy Kloudra website"
git push -f origin hostinger
cd ..
```

Nota: `git push -f origin hostinger` reemplaza la rama de despliegue con el último build. No lo uses sobre `main`.

### Configurar Hostinger

En hPanel:

1. Entra a `Websites` / `Sitios`.
2. Selecciona el sitio de Kloudra y abre `Manage` / `Administrar`.
3. Busca `Git`.
4. Agrega el repositorio remoto.
5. Selecciona la rama `hostinger`.
6. Deja `Install Path` vacío si quieres desplegar directamente en `/public_html`.
7. Asegúrate de que `/public_html` esté vacío en la primera instalación.
8. Activa `Auto Deployment` si quieres que Hostinger despliegue cada vez que hagas push a `hostinger`.

Después de eso, el flujo normal queda así:

```bash
cd D:\Kloudra\App
powershell -ExecutionPolicy Bypass -File scripts\publish-hostinger.ps1
```

Si Hostinger tiene caché o CDN activo, limpia la caché después del despliegue.
