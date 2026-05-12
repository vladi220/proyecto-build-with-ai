const express = require("express");
const AIRequestHandler = require("./AIRequestHandler");

const app = express();
const PORT = 3000;

// Middleware para parsear JSON y datos de formularios HTML
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ──────────────────────────────────────────────
// POST /api/propuestas
//
// Recibe la propuesta de proyecto de IA enviada
// desde el formulario HTML y valida el contenido
// usando if/else clásico (sin librerías externas).
// ──────────────────────────────────────────────
app.post("/api/propuestas", (req, res) => {
  const { nombre, email, titulo, categoria, propuesta } = req.body;

  // ── Validación con if/else (sin Zod ni librerías) ──

  if (!nombre || nombre.trim() === "") {
    res.status(400).json({ error: "El nombre es requerido." });
    return;
  }

  if (!email || email.trim() === "") {
    res.status(400).json({ error: "El correo electrónico es requerido." });
    return;
  }

  if (!titulo || titulo.trim() === "") {
    res.status(400).json({ error: "El título del proyecto es requerido." });
    return;
  }

  if (!categoria || categoria.trim() === "") {
    res.status(400).json({ error: "La categoría es requerida." });
    return;
  }

  if (!propuesta || propuesta.trim() === "") {
    res.status(400).json({ error: "La propuesta no puede estar vacía." });
    return;
  }

  // Validación de mínimo 10 palabras sobre el campo propuesta (textarea)
  const palabras = propuesta.trim().split(/\s+/).filter((p) => p.length > 0);

  if (palabras.length < 10) {
    res.status(400).json({
      error:
        "La propuesta debe tener al menos 10 palabras. Palabras escritas: " +
        palabras.length,
    });
    return;
  }

  // ── Sanitización con AIRequestHandler ──
  const handler = new AIRequestHandler(propuesta);
  const payload = handler.getCleanPayload();

  // ── Respuesta de éxito ──
  res.status(201).json({
    mensaje: "Listo para Gemini API",
    datos: {
      nombre: nombre.trim(),
      email: email.trim(),
      titulo: titulo.trim(),
      categoria: categoria.trim(),
    },
    analisis: {
      palabras: payload.palabras,
      caracteres: payload.longitud,
      textoLimpio: payload.textoLimpio,
    },
  });
});

// ── Inicio del servidor ──
app.listen(PORT, () => {
  console.log("Servidor corriendo en http://localhost:" + PORT);
  console.log("Endpoint disponible: POST http://localhost:" + PORT + "/api/propuestas");
});
