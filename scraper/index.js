// Lee las webs de ofertas, extrae precio/tipo/destino y guarda docs/data/ofertas.json.
// Uso:
//   node scraper/index.js                    -> descarga los feeds
//   node scraper/index.js --offline DIR      -> lee los feeds guardados en DIR (pruebas)
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { FUENTES } from "./fuentes.js";
import { parseFeed } from "./rss.js";
import { extraerOferta, aEuros } from "./extraer.js";
import { compararPorDestino, deduplicar } from "../docs/comparar.js";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const SALIDA = join(RAIZ, "docs", "data", "ofertas.json");
const CAMBIO_RESPALDO = { GBP: 0.86, USD: 1.08 }; // unidades por 1 €
const UA = "Mozilla/5.0 (compatible; ComparadorViajes/1.0; +https://github.com/ismaelconejo2004-wq/Comparador-viajes)";
const MAX_DIAS = 21; // las ofertas más antiguas se descartan

async function descargar(url, intentos = 3) {
  let ultimo;
  for (let i = 0; i < intentos; i++) {
    try {
      const r = await fetch(url, {
        headers: { "user-agent": UA, accept: "application/rss+xml, application/atom+xml, application/xml, text/xml, */*" },
        signal: AbortSignal.timeout(20000),
        redirect: "follow",
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return await r.text();
    } catch (e) {
      ultimo = e;
      await new Promise((ok) => setTimeout(ok, 1500 * (i + 1)));
    }
  }
  throw ultimo;
}

// Cambio del día del Banco Central Europeo; si falla, valores de respaldo.
async function cambiosDelDia(offline) {
  if (offline) return { ...CAMBIO_RESPALDO, origen: "respaldo" };
  try {
    const xml = await descargar("https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml", 2);
    const c = { origen: "BCE" };
    for (const m of xml.matchAll(/currency=['"]([A-Z]{3})['"]\s+rate=['"]([\d.]+)['"]/g)) c[m[1]] = Number(m[2]);
    if (c.GBP) return c;
  } catch {}
  return { ...CAMBIO_RESPALDO, origen: "respaldo" };
}

export async function recoger({ offline = null, ahora = new Date() } = {}) {
  const cambios = await cambiosDelDia(offline);
  const fuentes = [];
  let ofertas = [];
  const limite = ahora.getTime() - MAX_DIAS * 864e5;
  await Promise.all(
    FUENTES.map(async (f) => {
      try {
        let xml;
        if (offline) {
          if (!f.fixture) return; // sin copia local: se omite en modo sin conexión
          xml = await readFile(join(offline, f.fixture), "utf8");
        } else {
          xml = await descargar(f.url);
        }
        const items = parseFeed(xml);
        const nuevas = items
          .map((i) => aEuros(extraerOferta(i, f), cambios))
          .filter((o) => o.tipo !== "otro")
          .filter((o) => offline || !o.fecha || Date.parse(o.fecha) >= limite);
        ofertas.push(...nuevas);
        fuentes.push({ fuente: f.nombre, web: f.web, ok: true, ofertas: nuevas.length });
        console.log(`✔ ${f.nombre}: ${nuevas.length} ofertas (${items.length} entradas en el feed)`);
      } catch (e) {
        fuentes.push({ fuente: f.nombre, web: f.web, ok: false, ofertas: 0, error: String(e.message || e) });
        console.warn(`✘ ${f.nombre}: ${e.message || e}`);
      }
    }),
  );
  ofertas = deduplicar(ofertas).sort((a, b) => (b.fecha || "").localeCompare(a.fecha || ""));
  fuentes.sort((a, b) => FUENTES.findIndex((f) => f.nombre === a.fuente) - FUENTES.findIndex((f) => f.nombre === b.fuente));
  return { actualizado: ahora.toISOString(), cambio: cambios, fuentes, ofertas };
}

async function main() {
  const i = process.argv.indexOf("--offline");
  const offline = i > -1 ? join(RAIZ, process.argv[i + 1] || "test/fixtures") : null;
  const datos = await recoger({ offline });
  if (!datos.fuentes.some((f) => f.ok)) {
    console.error("Ninguna web respondió: se conserva el fichero anterior.");
    process.exit(1);
  }
  await mkdir(dirname(SALIDA), { recursive: true });
  await writeFile(SALIDA, JSON.stringify(datos, null, 1) + "\n");
  const comp = compararPorDestino(datos.ofertas).filter((f) => f.fuentes.length > 1);
  console.log(`\n${datos.ofertas.length} ofertas guardadas en ${SALIDA}`);
  console.log(`${comp.length} destinos con ofertas de más de una web. Los 10 primeros:`);
  for (const f of comp.slice(0, 10)) {
    const m = (t) => (f.mejor[t] ? `${t} ${Math.round(f.mejor[t].precioEUR)}€ (${f.mejor[t].fuente})` : null);
    console.log(` · ${f.destino}: ${["vuelo", "hotel", "paquete"].map(m).filter(Boolean).join(" | ")}`);
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
