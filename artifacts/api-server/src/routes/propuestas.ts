import { Router, type IRouter } from "express";
import { z } from "zod";

const router: IRouter = Router();

const PropuestaBody = z.object({
  nombre: z.string().min(1, "El nombre es requerido"),
  email: z.string().email("Correo electrónico inválido"),
  titulo: z.string().min(1, "El título es requerido"),
  categoria: z.enum(["vision", "nlp", "generacion", "automatizacion", "otro"], {
    invalid_type_error: "Categoría inválida",
  }),
  propuesta: z.string().min(100, "La propuesta debe tener al menos 100 caracteres"),
});

function contarPalabras(texto: string): number {
  return texto.trim().split(/\s+/).filter((p) => p.length > 0).length;
}

router.post("/propuestas", async (req, res): Promise<void> => {
  const parsed = PropuestaBody.safeParse(req.body);

  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Propuesta inválida");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { nombre, email, titulo, categoria, propuesta } = parsed.data;
  const palabras = contarPalabras(propuesta);

  req.log.info({ nombre, titulo, palabras }, "Propuesta recibida");

  res.status(201).json({
    mensaje: "Propuesta recibida correctamente",
    datos: {
      nombre,
      email,
      titulo,
      categoria,
    },
    analisis: {
      caracteres: propuesta.length,
      palabras,
    },
  });
});

export default router;
