import { test } from "node:test";
import assert from "node:assert/strict";
import { buscar, normalizar } from "../js/matcher.js";
import { T, CHIPS, CLAVES } from "../js/content.js";

test("normaliza acentos y signos", () => {
  assert.equal(normalizar("¿Cómo es el FÚTBOL?"), "como es el futbol");
});

const casos = [
  ["¿Cómo piensa bajar la deuda?", "eje1"],
  ["quiero saber del futbol", "eje2"],
  ["y los pibes de inferiores?", "eje3"],
  ["van a hacer obras en el estadio", "eje4"],
  ["hay plan de salud", "eje5"],
  ["habrá un museo?", "eje6"],
  ["relación con AFA", "eje7"],
  ["dónde voto", "votar"],
  ["cuándo se vota", "votar"],
  ["quién es Daniel", "daniel"],
  ["cuál es su experiencia", "trayectoria"],
  ["dónde estudió, es abogado?", "formacion"],
  ["quiénes son los vice", "lista"],
  ["cómo es la boleta", "boleta"],
  ["viene de la gestión anterior?", "faq"],
  ["por qué votar a Daniel", "conclusion"],
  ["quiero compartir el link", "compartir"],
  ["gracias, aguante!", "cierre"],
  ["la lista de daniel", "lista"],
  ["cuáles son las propuestas", "propuestas"],
];

for (const [consulta, esperado] of casos) {
  test(`"${consulta}" -> ${esperado}`, () => {
    assert.equal(buscar(consulta), esperado);
  });
}

test("sin coincidencias devuelve null", () => {
  assert.equal(buscar("hola qué tal"), null);
  assert.equal(buscar("   "), null);
});

test('"dt" no matchea dentro de otras palabras', () => {
  assert.equal(buscar("adiestrado"), null);
  assert.equal(buscar("quién es el dt"), "eje2");
});

test("todos los temas de CLAVES y CHIPS existen en T", () => {
  for (const [tema] of CLAVES) assert.ok(T[tema], `falta T.${tema}`);
  for (const grupo of Object.values(CHIPS))
    for (const [, destino] of grupo)
      assert.ok(destino === "menu" || T[destino], `falta T.${destino}`);
});

test("todas las imágenes referenciadas existen", async () => {
  const { existsSync } = await import("node:fs");
  for (const { img } of Object.values(T))
    for (const nombre of img) assert.ok(existsSync(`public/img/${nombre}`), `falta ${nombre}`);
});
