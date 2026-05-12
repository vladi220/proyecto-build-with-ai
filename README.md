# Node.js + Express — Guía de Backend Seguro con IA

Guía práctica sobre cómo construir un servidor backend con Node.js y Express que actúa como intermediario seguro entre el cliente y servicios externos como bases de datos o APIs de inteligencia artificial (por ejemplo, Google Gemini).

---

## Tabla de contenidos

1. [¿Qué es esta guía?](#qué-es-esta-guía)
2. [API de base de datos vs API de IA](#api-de-base-de-datos-vs-api-de-ia)
3. [¿Qué es Google AI Studio?](#qué-es-google-ai-studio)
4. [Por qué es peligroso exponer una API Key en el frontend](#por-qué-es-peligroso-exponer-una-api-key-en-el-frontend)
5. [Cómo el backend protege tu API Key](#cómo-el-backend-protege-tu-api-key)
6. [Estructura del proyecto](#estructura-del-proyecto)
7. [Variables de entorno](#variables-de-entorno)
8. [Cómo ejecutar el proyecto](#cómo-ejecutar-el-proyecto)

---

## ¿Qué es esta guía?

Este proyecto demuestra el patrón de diseño más seguro para conectar una aplicación web con servicios externos: **el frontend nunca habla directamente con APIs sensibles**. En cambio, todo pasa por un servidor Express que actúa como intermediario (proxy seguro).

---

## API de base de datos vs API de IA

Aunque ambas son "APIs", tienen propósitos y riesgos muy distintos.

### API de base de datos

Una API de base de datos es la interfaz a través de la cual tu servidor lee y escribe datos persistentes (usuarios, pedidos, registros, etc.).

| Característica | Detalle |
|---|---|
| **Ejemplos** | PostgreSQL, MySQL, MongoDB, Supabase |
| **Quién la llama** | Solo el servidor backend (nunca el navegador) |
| **Qué expone** | Datos privados de tu aplicación |
| **Credenciales** | Cadena de conexión (`DATABASE_URL`) |
| **Riesgo si se expone** | Acceso total o parcial a todos los datos de tus usuarios |

El servidor se conecta a la base de datos usando una **cadena de conexión** que contiene host, puerto, usuario y contraseña. Esta cadena **jamás debe llegar al navegador**.

### API de IA (por ejemplo, Google Gemini)

Una API de IA es un servicio externo que procesa lenguaje natural, genera texto, analiza imágenes, etc. Se accede mediante peticiones HTTP autenticadas con una clave secreta.

| Característica | Detalle |
|---|---|
| **Ejemplos** | Google Gemini, OpenAI GPT, Anthropic Claude |
| **Quién la llama** | Tu servidor backend (como intermediario) |
| **Qué expone** | Capacidades de IA bajo tu cuenta y cuota |
| **Credenciales** | API Key (cadena de texto como `AIzaSy...`) |
| **Riesgo si se expone** | Uso no autorizado que genera costos y agota tu cuota |

### Diferencia clave

> Una API de base de datos **guarda tus datos**.
> Una API de IA **procesa solicitudes** usando tu identidad y presupuesto.
>
> Ambas requieren credenciales secretas que **solo el servidor debe conocer**.

---

## ¿Qué es Google AI Studio?

**Google AI Studio** ([aistudio.google.com](https://aistudio.google.com)) es la plataforma oficial de Google para explorar y usar sus modelos de inteligencia artificial de la familia **Gemini**.

### ¿Para qué sirve?

- **Probar modelos de IA** directamente desde el navegador, sin escribir código.
- **Crear prompts** y ajustar parámetros como temperatura, longitud máxima de respuesta y más.
- **Generar tu API Key** para acceder a Gemini desde tu propio código.
- **Explorar casos de uso** como generación de texto, análisis de imágenes, resumen de documentos, traducción, y más.

### ¿Cómo obtener una API Key?

1. Inicia sesión en [aistudio.google.com](https://aistudio.google.com) con tu cuenta de Google.
2. Haz clic en **"Get API Key"** en el menú lateral.
3. Crea una clave nueva y cópiala.
4. Guárdala en tu archivo `.env` como variable de entorno (ver sección más abajo).

> La API Key es la llave de tu cuenta. Quien la tenga puede generar texto en tu nombre y agotar tu cuota gratuita o generar cargos en tu tarjeta.

---

## Por qué es peligroso exponer una API Key en el frontend

### El problema

Cuando escribes código en React, Vue, o cualquier framework de frontend, ese código se **envía al navegador del usuario**. Esto significa que cualquier persona puede:

1. Abrir las herramientas de desarrollador del navegador (`F12`).
2. Ir a la pestaña **Sources** o buscar en el código descargado.
3. Encontrar tu API Key directamente en el JavaScript.

```javascript
// ❌ NUNCA hagas esto en el frontend
const response = await fetch("https://generativelanguage.googleapis.com/v1/...", {
  headers: {
    "x-goog-api-key": "AIzaSyMI_API_KEY_SECRETA_AQUI" // visible para todos
  }
});
```

### Consecuencias reales

| Riesgo | Descripción |
|---|---|
| **Abuso de cuota** | Alguien usa tu clave para hacer miles de peticiones hasta agotar tu límite gratuito |
| **Costos inesperados** | Si tienes facturación activa, el abuso genera cargos reales en tu tarjeta |
| **Acceso a datos** | Si la clave da acceso a datos (como en Firebase), el atacante puede leer o modificar información |
| **Revocación forzada** | Debes revocar la clave comprometida y regenerarla, rompiendo tu aplicación |
| **Reputación** | Google puede suspender tu cuenta si detecta uso abusivo de tus claves |

### Por qué no sirve "esconder" la clave en el frontend

Algunos desarrolladores intentan estas soluciones que **no funcionan**:

- Usar variables de entorno de Vite como `VITE_API_KEY` — estas se incrustan en el bundle final y son visibles.
- Ofuscar el código JavaScript — herramientas como `de-obfuscators` revierten esto en segundos.
- Poner la clave en un comentario o variable con nombre inocente — los bots escanean todo el código igualmente.

> **Regla de oro:** Si el código se ejecuta en el navegador, el usuario puede verlo. Punto.

---

## Cómo el backend protege tu API Key

### El patrón del proxy seguro

La solución es simple: **el frontend nunca llama a Gemini directamente**. En cambio, llama a tu propio servidor Express, que guarda la API Key en una variable de entorno del servidor y hace la llamada a Gemini de forma segura.

```
Usuario (navegador)
      │
      │  POST /api/chat  ← sin API Key, solo el mensaje
      ▼
Servidor Express (Node.js)
      │
      │  Lee GEMINI_API_KEY del entorno del servidor
      │  Llama a Google Gemini API con la clave
      ▼
Google Gemini API
      │
      ▼
Respuesta → Express → Usuario
```

### Implementación básica en Express

```javascript
// server.js
import express from "express";
import "dotenv/config";

const app = express();
app.use(express.json());

app.post("/api/chat", async (req, res) => {
  const { message } = req.body;

  // La API Key nunca sale del servidor
  const apiKey = process.env.GEMINI_API_KEY;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: message }] }]
      })
    }
  );

  const data = await response.json();
  res.json(data);
});

app.listen(3000);
```

```javascript
// frontend (React, etc.)
// ✅ El frontend solo habla con tu servidor, sin API Keys
const response = await fetch("/api/chat", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ message: "Hola, ¿cómo estás?" })
});
```

### ¿Por qué esto es seguro?

- La variable `process.env.GEMINI_API_KEY` **existe solo en la memoria del servidor**, no en ningún archivo que se envíe al navegador.
- El usuario solo ve la URL `/api/chat` de tu propio dominio, nunca la clave de Gemini.
- Puedes agregar autenticación, límites de tasa (rate limiting), y logging en tu servidor para controlar quién puede usar el endpoint.

---

## Estructura del proyecto

```
proyecto/
├── artifacts/
│   └── api-server/         # Servidor Express
│       └── src/
│           ├── app.ts      # Configuración de Express
│           ├── index.ts    # Punto de entrada
│           └── routes/     # Rutas de la API
├── lib/
│   ├── api-spec/           # Especificación OpenAPI
│   ├── api-client-react/   # Hooks generados (React Query)
│   ├── api-zod/            # Esquemas Zod generados
│   └── db/                 # Esquema de base de datos (Drizzle ORM)
├── .env                    # Variables de entorno (NO subir a Git)
├── .env.example            # Plantilla pública de variables
└── README.md
```

---

## Variables de entorno

Crea un archivo `.env` en la raíz del proyecto. **Nunca subas este archivo a Git.**

```env
# Base de datos
DATABASE_URL=postgresql://usuario:contraseña@localhost:5432/mi_base

# API de Google Gemini (obtenida en aistudio.google.com)
GEMINI_API_KEY=AIzaSy...

# Secreto de sesión
SESSION_SECRET=una_cadena_larga_y_aleatoria
```

Agrega `.env` a tu `.gitignore`:

```
# .gitignore
.env
node_modules/
dist/
```

Proporciona un `.env.example` con las claves pero sin los valores reales para que otros desarrolladores sepan qué configurar:

```env
# .env.example
DATABASE_URL=
GEMINI_API_KEY=
SESSION_SECRET=
```

---

## Cómo ejecutar el proyecto

### Requisitos

- Node.js 20 o superior
- pnpm (`npm install -g pnpm`)
- PostgreSQL (local o en la nube)

### Instalación

```bash
# Instalar dependencias
pnpm install

# Copiar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales reales
```

### Desarrollo

```bash
# Iniciar el servidor API
pnpm --filter @workspace/api-server run dev

# Verificar tipos TypeScript
pnpm run typecheck

# Regenerar hooks y esquemas desde la especificación OpenAPI
pnpm --filter @workspace/api-spec run codegen

# Aplicar cambios de esquema a la base de datos (solo desarrollo)
pnpm --filter @workspace/db run push
```

---

> **Recuerda:** La seguridad no es una característica adicional, es la base. Mantén tus claves en el servidor, usa variables de entorno, y nunca confíes en que el código del frontend es privado.
> 
