# Guía de despliegue: GitHub + Vercel

Instrucciones paso a paso para subir este proyecto Node.js a GitHub y desplegarlo en producción con Vercel.

---

## Tabla de contenidos

1. [Antes de empezar](#antes-de-empezar)
2. [Paso 1 — Crear el archivo .gitignore](#paso-1--crear-el-archivo-gitignore)
3. [Paso 2 — Crear el repositorio en GitHub](#paso-2--crear-el-repositorio-en-github)
4. [Paso 3 — Subir el código con Git](#paso-3--subir-el-código-con-git)
5. [Commits profesionales sugeridos](#commits-profesionales-sugeridos)
6. [Paso 4 — Desplegar en Vercel](#paso-4--desplegar-en-vercel)
7. [Verificar que todo funciona](#verificar-que-todo-funciona)

---

## Antes de empezar

Asegúrate de tener instalado en tu computadora:

- **Git** — descarga desde [git-scm.com](https://git-scm.com)
- **Node.js** — descarga desde [nodejs.org](https://nodejs.org)
- Una cuenta en **[github.com](https://github.com)** (gratis)
- Una cuenta en **[vercel.com](https://vercel.com)** (gratis, puedes entrar con tu cuenta de GitHub)

---

## Paso 1 — Crear el archivo .gitignore

El archivo `.gitignore` le dice a Git qué archivos **no debe subir** al repositorio. Es indispensable para evitar subir `node_modules` (que puede pesar cientos de megabytes) y archivos con información privada como contraseñas.

Crea un archivo llamado **`.gitignore`** en la raíz de tu proyecto con el siguiente contenido:

```
# Dependencias — nunca subir al repositorio
node_modules/

# Variables de entorno con contraseñas y API Keys
.env
.env.local
.env.production

# Archivos generados al compilar
dist/
build/

# Archivos del sistema operativo
.DS_Store
Thumbs.db

# Archivos de editores de código
.vscode/
.idea/
*.log
```

### ¿Por qué es importante?

| Archivo/Carpeta | Motivo para ignorarlo |
|---|---|
| `node_modules/` | Se regenera con `npm install`. Puede tener miles de archivos. |
| `.env` | Contiene tu API Key y contraseñas. Si se sube, cualquiera puede verlos. |
| `dist/` | Código generado automáticamente. No es código fuente. |
| `.DS_Store` | Archivo oculto de macOS que no aporta nada al proyecto. |

---

## Paso 2 — Crear el repositorio en GitHub

1. Inicia sesión en [github.com](https://github.com).
2. Haz clic en el botón verde **"New"** (o en el ícono **+** en la esquina superior derecha → "New repository").
3. Completa el formulario:
   - **Repository name:** `propuesta-ia-backend` (o el nombre que prefieras)
   - **Description:** `Backend Node.js + Express para recibir propuestas de proyectos de IA`
   - **Visibility:** Public o Private (según tu preferencia)
   - **¡Importante!** No marques ninguna opción de "Initialize this repository" — ya tienes el código listo.
4. Haz clic en **"Create repository"**.
5. GitHub te mostrará una pantalla con una URL similar a:
   ```
   https://github.com/tu-usuario/propuesta-ia-backend.git
   ```
   Copia esa URL, la necesitarás en el siguiente paso.

---

## Paso 3 — Subir el código con Git

Abre la terminal en la carpeta raíz de tu proyecto y ejecuta los siguientes comandos **en orden**:

### 3.1 — Inicializar Git en tu proyecto

```bash
git init
```

Esto crea un repositorio Git local en tu carpeta. Solo se hace una vez.

### 3.2 — Agregar todos los archivos al área de preparación

```bash
git add .
```

El punto `.` significa "todos los archivos". Git revisará el `.gitignore` y excluirá automáticamente `node_modules/` y `.env`.

### 3.3 — Confirmar los cambios con un mensaje (commit)

```bash
git commit -m "feat: estructura inicial del proyecto con server.js y AIRequestHandler"
```

### 3.4 — Cambiar el nombre de la rama principal a `main`

```bash
git branch -M main
```

GitHub usa `main` como nombre estándar para la rama principal.

### 3.5 — Conectar tu repositorio local con GitHub

```bash
git remote add origin https://github.com/tu-usuario/propuesta-ia-backend.git
```

Reemplaza `tu-usuario` y `propuesta-ia-backend` con tu usuario y el nombre real de tu repositorio.

### 3.6 — Subir el código a GitHub

```bash
git push -u origin main
```

La primera vez pedirá tu usuario y contraseña de GitHub. A partir de la segunda vez, solo necesitas `git push`.

---

## Commits profesionales sugeridos

Un historial de commits bien escrito muestra el progreso del trabajo de forma clara. Usa el prefijo del tipo de cambio seguido de una descripción breve en infinitivo.

| # | Comando | Qué representa |
|---|---|---|
| 1 | `git commit -m "feat: agregar formulario HTML con diseño CSS para envío de propuestas de IA"` | La creación del frontend (`index.html` + `styles.css`) |
| 2 | `git commit -m "feat: crear endpoint POST /api/propuestas con validación if/else en JavaScript"` | El backend con `server.js` y validación de mínimo 10 palabras |
| 3 | `git commit -m "feat: implementar clase AIRequestHandler para sanitización de texto"` | La clase `AIRequestHandler.js` con sus comentarios explicativos |
| 4 | `git commit -m "docs: agregar README con explicación de API Keys y arquitectura del proyecto"` | El `README.md` con la guía de seguridad |
| 5 | `git commit -m "chore: configurar .gitignore para excluir node_modules y variables de entorno"` | La configuración de Git |

### Prefijos estándar (convención "Conventional Commits")

| Prefijo | Cuándo usarlo |
|---|---|
| `feat:` | Se agrega una nueva funcionalidad |
| `fix:` | Se corrige un error |
| `docs:` | Solo se modifica documentación |
| `chore:` | Tareas de configuración (no afectan el código de producción) |
| `refactor:` | Se reorganiza el código sin cambiar su comportamiento |

---

## Paso 4 — Desplegar en Vercel

Vercel es una plataforma gratuita que detecta proyectos Node.js automáticamente y los despliega en segundos.

### 4.1 — Crear cuenta en Vercel

1. Ve a [vercel.com](https://vercel.com) y haz clic en **"Sign Up"**.
2. Elige **"Continue with GitHub"** — así Vercel podrá leer tus repositorios directamente.
3. Autoriza los permisos que solicita.

### 4.2 — Importar el repositorio

1. En el dashboard de Vercel, haz clic en **"Add New…" → "Project"**.
2. Vercel mostrará tus repositorios de GitHub. Busca `propuesta-ia-backend` y haz clic en **"Import"**.

### 4.3 — Configurar el proyecto

Vercel detectará que es un proyecto Node.js. Revisa estas configuraciones:

| Campo | Valor que debes poner |
|---|---|
| **Framework Preset** | `Other` (no es un framework de frontend) |
| **Root Directory** | `.` (dejar el punto, significa la raíz) |
| **Build Command** | Dejar vacío (no hay paso de compilación) |
| **Output Directory** | Dejar vacío |
| **Install Command** | `npm install` |

### 4.4 — Agregar variables de entorno (si tienes)

Si tu proyecto usa un archivo `.env` con claves como `GEMINI_API_KEY`:

1. En la sección **"Environment Variables"** (dentro de la misma pantalla de configuración):
2. Haz clic en **"Add"**
3. Escribe el nombre: `GEMINI_API_KEY`
4. Pega el valor de la clave
5. Haz clic en **"Save"**

> Nunca subas el archivo `.env` a GitHub. Las variables de entorno se configuran directamente en Vercel de forma segura.

### 4.5 — Hacer el deploy

1. Haz clic en el botón **"Deploy"**.
2. Vercel empezará a construir y desplegar tu proyecto (tarda entre 30 segundos y 2 minutos).
3. Cuando termine, verás una pantalla de éxito con una URL pública como:
   ```
   https://propuesta-ia-backend.vercel.app
   ```

¡Tu backend ya está en producción y accesible desde cualquier parte del mundo!

### 4.6 — Actualizaciones futuras (redeploys automáticos)

Cada vez que hagas `git push` a tu rama `main`, Vercel detectará el cambio y volverá a desplegar el proyecto automáticamente. No tienes que hacer nada más.

```bash
# Ciclo de trabajo habitual después del primer deploy
git add .
git commit -m "feat: descripción del cambio"
git push
# Vercel redespliega automáticamente en ~1 minuto
```

---

## Verificar que todo funciona

Una vez desplegado, prueba el endpoint desde la terminal reemplazando la URL con la tuya:

```bash
curl -X POST https://propuesta-ia-backend.vercel.app/api/propuestas \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Ada Lovelace",
    "email": "ada@ejemplo.com",
    "titulo": "Clasificador médico",
    "categoria": "vision",
    "propuesta": "Este proyecto propone desarrollar un sistema de inteligencia artificial capaz de clasificar imágenes médicas con alta precisión."
  }'
```

Respuesta esperada:

```json
{
  "mensaje": "Listo para Gemini API",
  "datos": {
    "nombre": "Ada Lovelace",
    "email": "ada@ejemplo.com",
    "titulo": "Clasificador médico",
    "categoria": "vision"
  },
  "analisis": {
    "palabras": 20,
    "caracteres": 128,
    "textoLimpio": "Este proyecto propone desarrollar un sistema de inteligencia artificial capaz de clasificar imágenes médicas con alta precisión."
  }
}
```

---

> **Recuerda:** El archivo `.gitignore` y las variables de entorno en Vercel son las dos protecciones más importantes para mantener tus API Keys fuera del alcance de personas no autorizadas.
