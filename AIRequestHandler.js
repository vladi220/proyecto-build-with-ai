/**
 * AIRequestHandler
 *
 * Clase encargada de recibir texto libre del usuario,
 * sanitizarlo (eliminar caracteres peligrosos o innecesarios)
 * y devolver un objeto limpio, listo para enviarse a una API
 * de inteligencia artificial como Google Gemini.
 *
 * Uso:
 *   const handler = new AIRequestHandler("  ¡Hola! ¿Cómo estás? <b>Texto</b>  ");
 *   const resultado = handler.getCleanPayload();
 */

class AIRequestHandler {
  /**
   * Constructor
   * @param {string} texto - El texto crudo ingresado por el usuario.
   */
  constructor(texto) {
    // Guardamos el texto original tal como llega
    this.textoOriginal = texto;

    // Ejecutamos la sanitización al construir la instancia
    this.textLimpio = this._sanitizar(texto);
  }

  /**
   * _sanitizar
   * Método privado (por convención se prefija con _) que aplica
   * una serie de transformaciones al texto para dejarlo seguro.
   *
   * @param {string} texto - Texto a limpiar.
   * @returns {string} - Texto sanitizado.
   */
  _sanitizar(texto) {
    // 1. Verificar que sea una cadena de texto válida
    if (typeof texto !== "string") {
      return "";
    }

    let resultado = texto;

    // 2. Eliminar etiquetas HTML (por ejemplo <script>, <b>, <img>)
    //    Reemplaza cualquier secuencia < ... > con cadena vacía
    resultado = resultado.replace(/<[^>]*>/g, "");

    // 3. Eliminar caracteres de control invisibles (NULL, BEL, etc.)
    //    excepto saltos de línea y tabulaciones que son válidos
    resultado = resultado.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "");

    // 4. Eliminar comillas invertidas que podrían interferir con
    //    plantillas de texto o inyecciones de código
    resultado = resultado.replace(/`/g, "'");

    // 5. Eliminar barras invertidas sueltas (escapes malformados)
    resultado = resultado.replace(/\\/g, "");

    // 6. Recortar espacios en blanco al inicio y al final
    resultado = resultado.trim();

    // 7. Colapsar múltiples espacios consecutivos en uno solo
    resultado = resultado.replace(/\s+/g, " ");

    return resultado;
  }

  /**
   * getCleanPayload
   * Devuelve un objeto estructurado listo para enviarse al cuerpo
   * de una petición a una API de IA (como Google Gemini).
   *
   * @returns {{ textoOriginal: string, textoLimpio: string, longitud: number, palabras: number }}
   */
  getCleanPayload() {
    // Contar palabras en el texto limpio
    const palabras =
      this.textLimpio.length > 0
        ? this.textLimpio.split(/\s+/).filter((p) => p.length > 0).length
        : 0;

    return {
      textoOriginal: this.textoOriginal,
      textoLimpio: this.textLimpio,
      longitud: this.textLimpio.length,
      palabras: palabras,
    };
  }
}

// Exportamos la clase para poder usarla desde server.js u otros módulos
module.exports = AIRequestHandler;
