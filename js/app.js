import { T, CHIPS } from "./content.js";
import { buscar } from "./matcher.js";

const BASE = import.meta.env.BASE_URL;
const DEMORA_MS = 500;

const chat = document.getElementById("chat");
const chips = document.getElementById("chips");
const izq = document.getElementById("izq");
const der = document.getElementById("der");
const form = document.getElementById("f");
const input = document.getElementById("q");

const MSG_NO_ENTENDI =
  "No estoy seguro de haber entendido 🙂. Probá con una de las opciones de abajo, o preguntame por **Daniel**, su **trayectoria**, las **propuestas**, la **lista** o **cómo votar**.";

/* ---------- formato ---------- */

const esc = (s) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );

// Escapa el HTML y después convierte **negrita** y _cursiva_.

const fmt = (s) => {
  const lineas = esc(s)
    .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
    .replace(/(^|[\s(])_(.+?)_(?=[\s.,)!]|$)/gm, "$1<i>$2</i>")
    .split("\n");

  let html = "";
  let enLista = false;

  for (const linea of lineas) {
    const texto = linea.trim();

    if (texto.startsWith("• ")) {
      if (!enLista) {
        html += '<ul class="message-list">';
        enLista = true;
      }

      html += `<li>${texto.slice(2)}</li>`;
    } else {
      if (enLista) {
        html += "</ul>";
        enLista = false;
      }

      if (texto) {
        html += `<p>${texto}</p>`;
      }
    }
  }

  if (enLista) {
    html += "</ul>";
  }

  return html;
};

const bajar = () => {
  chat.scrollTop = chat.scrollHeight;
};

/* ---------- mensajes ---------- */

function msgYo(texto) {
  const d = document.createElement("div");
  d.className = "m me";
  d.textContent = texto;
  chat.append(d);
  bajar();
}

function burbujaBot(texto, imagenes = []) {
  const d = document.createElement("div");
  d.className = "m bot";
  if (imagenes.length) {
    const grupo = document.createElement("div");
    grupo.className = "imgs";
    for (const nombre of imagenes) {
      const img = document.createElement("img");
      img.src = `${BASE}img/${nombre}`;
      img.alt = "Placa de campaña";
      img.loading = "lazy";
      img.onload = bajar;
      grupo.append(img);
    }
    d.append(grupo);
  }
  const p = document.createElement("div");
  p.innerHTML = fmt(texto);
  d.append(p);
  chat.append(d);
  bajar();
}

function msgBot(tema) {
  const { img, t, chips: grupoChips } = T[tema];
  burbujaBot(t, img);
  ponerChips(grupoChips || "main");
}

/* ---------- cola de respuestas ----------
   Si se tocan varios botones seguidos, las respuestas salen una atrás de otra
   (con su "escribiendo…") en vez de pisarse. */

let cola = Promise.resolve();
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

function responderCon(mostrar) {
  cola = cola.then(async () => {
    const typing = document.createElement("div");
    typing.className = "typing";
    typing.textContent = "escribiendo…";
    chat.append(typing);
    bajar();
    await esperar(DEMORA_MS);
    typing.remove();
    mostrar();
  });
}

const responder = (tema) => responderCon(() => msgBot(tema));

/* ---------- botones rápidos ---------- */

function ponerChips(grupo) {
  chips.innerHTML = "";
  for (const [etiqueta, destino] of CHIPS[grupo]) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = etiqueta;
    b.onclick = () => {
      msgYo(etiqueta.replace(/^\S+\s/, "")); // saca el emoji del inicio
      responder(destino === "menu" ? "inicio" : destino);
    };
    chips.append(b);
  }
  chips.scrollLeft = 0;
  setTimeout(actualizarFlechas, 50);
}

function actualizarFlechas() {
  const max = chips.scrollWidth - chips.clientWidth;
  izq.disabled = chips.scrollLeft <= 2;
  der.disabled = chips.scrollLeft >= max - 2;
}

const paso = () => Math.max(160, chips.clientWidth * 0.7);
izq.onclick = () => chips.scrollBy({ left: -paso(), behavior: "smooth" });
der.onclick = () => chips.scrollBy({ left: paso(), behavior: "smooth" });
chips.addEventListener("scroll", actualizarFlechas, { passive: true });
window.addEventListener("resize", actualizarFlechas);

/* ---------- escribir una pregunta ---------- */

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const q = input.value.trim();
  if (!q) return;
  input.value = "";
  msgYo(q);

  const tema = buscar(q);
  if (tema) {
    responder(tema);
  } else {
    responderCon(() => {
      burbujaBot(MSG_NO_ENTENDI);
      ponerChips("main");
    });
  }
});

/* ---------- arranque ---------- */

msgBot("inicio");
