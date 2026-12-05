
import { CLAVES } from "./content.js";

/**
 * Normaliza el texto:
 * - Convierte a minúsculas.
 * - Elimina acentos.
 * - Reemplaza signos por espacios.
 * - Elimina espacios repetidos.
 */
export function normalizar(texto) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Saludos que puede reconocer el chatbot.
 */
const SALUDOS = [
  "hola",
  "buenas",
  "buen dia",
  "buenos dias",
  "buenas tardes",
  "buenas noches",
  "que tal",
  "como estas",
];

/**
 * Elimina el saludo inicial para analizar
 * la consulta real del usuario.
 */
function quitarSaludo(texto) {
  let resultado = texto;

  let cambio = true;

  while (cambio) {
    cambio = false;

    for (const saludo of SALUDOS) {
      if (
        resultado === saludo ||
        resultado.startsWith(`${saludo} `)
      ) {
        resultado = resultado.slice(saludo.length).trim();
        cambio = true;
        break;
      }
    }
  }

  return resultado;
}

/**
 * Construye el índice de palabras clave una sola vez.
 */
const INDICE = CLAVES.map(([tema, palabras]) => ({
  tema,
  palabras: [...new Set(palabras.map(normalizar).filter(Boolean))].map(
    (texto) => ({
      texto,
      n: texto.split(" ").length,
    }),
  ),
}));

/**
 * Comprueba si una palabra clave aparece en la consulta.
 */
function coincide(clave, tokens, frase) {
  // Las frases deben aparecer completas.
  if (clave.n > 1) {
    return frase.includes(` ${clave.texto} `);
  }

  // Las palabras individuales pueden coincidir
  // exactamente o mediante prefijos de 5 letras o más.
  return tokens.some(
    (token) =>
      token === clave.texto ||
      (clave.texto.length >= 5 && token.startsWith(clave.texto)),
  );
}

/**
 * Asigna peso a cada coincidencia.
 */
function puntuar(clave) {
  if (clave.n > 1) {
    return 10 + clave.n * 3;
  }

  return clave.texto.length >= 5 ? 3 : 2;
}

/**
 * Busca el tema más relacionado con la consulta.
 *
 * Si solamente hay un saludo, devuelve "inicio".
 * Si hay un saludo seguido de una pregunta,
 * analiza la pregunta sin el saludo.
 * Si no encuentra coincidencias, devuelve null.
 */
export function buscar(consulta) {
  const limpio = normalizar(consulta);

  if (!limpio) return null;

  // Eliminar saludos iniciales.
  const consultaSinSaludo = quitarSaludo(limpio);

  // Si solamente escribió un saludo, mostrar bienvenida.
  if (!consultaSinSaludo) {
    return "inicio";
  }

  const frase = ` ${consultaSinSaludo} `;
  const tokens = consultaSinSaludo.split(" ");

  let mejorTema = null;
  let mejorPuntaje = 0;
  let mejorEspecificidad = 0;

  for (const { tema, palabras } of INDICE) {
    let puntaje = 0;
    let especificidad = 0;

    for (const clave of palabras) {
      if (!coincide(clave, tokens, frase)) continue;

      puntaje += puntuar(clave);
      especificidad = Math.max(especificidad, clave.n);
    }

    if (
      puntaje > mejorPuntaje ||
      (puntaje === mejorPuntaje &&
        especificidad > mejorEspecificidad)
    ) {
      mejorPuntaje = puntaje;
      mejorEspecificidad = especificidad;
      mejorTema = tema;
    }
  }

  return mejorTema;
}
