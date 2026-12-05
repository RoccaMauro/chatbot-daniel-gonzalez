import { CLAVES } from "./content.js";

/** Minúsculas, sin acentos ni signos: "¿Fútbol?" -> "futbol". */
export function normalizar(texto) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Se normaliza una sola vez al cargar. `n` = cantidad de palabras de la clave.
const INDICE = CLAVES.map(([tema, palabras]) => ({
  tema,
  palabras: [...new Set(palabras.map(normalizar))].map((texto) => ({
    texto,
    n: texto.split(" ").length,
  })),
}));

function coincide(clave, tokens, frase) {
  // Frases ("gestion anterior"): tienen que aparecer completas y como palabras enteras.
  if (clave.n > 1) return frase.includes(` ${clave.texto} `);
  // Palabras sueltas: igual a una palabra, o prefijo si la clave tiene 5+ letras
  // ("finanza" matchea "finanzas", pero "dt" no matchea dentro de "adiestrado").
  return tokens.some(
    (t) => t === clave.texto || (clave.texto.length >= 5 && t.startsWith(clave.texto)),
  );
}

/**
 * Devuelve el tema con más coincidencias, o null si ninguno coincide.
 * En empate gana el que aparece primero en CLAVES.
 */
export function buscar(consulta) {
  const limpio = normalizar(consulta);
  if (!limpio) return null;
  const frase = ` ${limpio} `;
  const tokens = limpio.split(" ");

  let mejor = null;
  let maximo = 0;
  for (const { tema, palabras } of INDICE) {
    let puntos = 0;
    for (const clave of palabras) if (coincide(clave, tokens, frase)) puntos += clave.n;
    if (puntos > maximo) {
      maximo = puntos;
      mejor = tema;
    }
  }
  return mejor;
}
