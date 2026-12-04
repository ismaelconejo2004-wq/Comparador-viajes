import { test } from "node:test";
import assert from "node:assert/strict";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { parseFeed } from "../scraper/rss.js";
import { extraerPrecio, clasificar, aEuros } from "../scraper/extraer.js";
import { origenYDestino } from "../scraper/destinos.js";
import { compararPorDestino, ranking } from "../docs/comparar.js";
import { recoger } from "../scraper/index.js";

const FIX = join(dirname(fileURLToPath(import.meta.url)), "fixtures");

test("lee RSS con CDATA y entidades", () => {
  const xml = `<rss><channel><item><title><![CDATA[Vuelos a Roma &amp; Nápoles por 19&#8364;]]></title>
    <link>https://x.es/vuelos/roma</link><pubDate>Fri, 04 Dec 2026 16:08:39 +0000</pubDate>
    <category><![CDATA[Italia]]></category><description>&lt;p&gt;Desde &lt;b&gt;19€&lt;/b&gt;&lt;/p&gt;</description></item></channel></rss>`;
  const [i] = parseFeed(xml);
  assert.equal(i.titulo, "Vuelos a Roma & Nápoles por 19€");
  assert.equal(i.enlace, "https://x.es/vuelos/roma");
  assert.equal(i.fecha, "2026-12-04T16:08:39.000Z");
  assert.equal(i.descripcion, "Desde 19€");
  assert.deepEqual(i.categorias, ["Italia"]);
});

test("lee Atom", () => {
  const xml = `<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>Hotel in Porto for €40/double</title>
    <link rel="alternate" href="https://y.com/porto"/><updated>2026-12-01T10:00:00Z</updated><summary>Nice</summary></entry></feed>`;
  const [i] = parseFeed(xml);
  assert.equal(i.enlace, "https://y.com/porto");
  assert.equal(i.titulo, "Hotel in Porto for €40/double");
});

test("extrae precios en varios formatos", () => {
  assert.deepEqual(pick(extraerPrecio("Flights to New York for €361")), [361, "EUR"]);
  assert.deepEqual(pick(extraerPrecio("Ruta por Madeira desde 648€")), [648, "EUR"]);
  assert.deepEqual(pick(extraerPrecio("London to Perth for £577")), [577, "GBP"]);
  assert.deepEqual(pick(extraerPrecio("Hotel por 1.249 euros")), [1249, "EUR"]);
  assert.deepEqual(pick(extraerPrecio("week for under £1k")), [1000, "GBP"]);
  assert.equal(extraerPrecio("Ruta de 8 días por Madeira"), null);
  // En la descripción se ignoran suplementos y se prefiere el "desde/for"
  assert.deepEqual(pick(extraerPrecio("Add breakfast for an extra £5 each. All for £90.", { titulo: false })), [90, "GBP"]);
  assert.deepEqual(pick(extraerPrecio("for £15 more per person. From £399 each", { titulo: false })), [399, "GBP"]);
});

test("clasifica vuelo, hotel y paquete", () => {
  const c = (titulo, enlace = "") => clasificar({ titulo, enlace, categorias: [] });
  assert.equal(c("Cheap flights from Madrid to New York for €361"), "vuelo");
  assert.equal(c("Well-rated 4🌟 hotel in lovely Krakow for €56/double", "https://www.fly4free.com/flight-deals/europe/x/"), "hotel");
  assert.equal(c("Kraków break with central apartment, flights & thermal bath"), "paquete");
  assert.equal(c("Escapada a París y Londres", "https://www.viajerospiratas.es/vacaciones/x"), "paquete");
  assert.equal(c("Parador 4* en La Granja de San Ildefonso", "https://www.viajerospiratas.es/hoteles/x"), "hotel");
});

test("separa ciudad de salida y destino", () => {
  const r = origenYDestino("Cheap flights from Madrid to New York for €361");
  assert.deepEqual(r.origenes, ["Madrid"]);
  assert.deepEqual(r.destinos.map((d) => d.nombre), ["Nueva York"]);
  const e = origenYDestino("Vuelos baratos desde España a Europa y Marruecos desde 7€");
  assert.deepEqual(e.origenes, ["Toda España"]);
  assert.deepEqual(e.destinos.map((d) => d.nombre), ["Marruecos"]);
  const g = origenYDestino("Last-minute non-stop Madrid–Bangkok flights");
  assert.deepEqual(g.origenes, ["Madrid"]);
  assert.deepEqual(g.destinos.map((d) => d.nombre), ["Tailandia"]);
});

test("entiende ofertas en italiano", () => {
  const c = (titulo, enlace = "") => clasificar({ titulo, enlace, categorias: [] });
  assert.equal(c("Lanzarote voli a/r diretti dall'Italia da SOLI 31€!"), "vuelo");
  assert.equal(c("Praga: weekend volo+hotel 4 stelle con colazione Da 136€"), "paquete");
  assert.equal(c("Trentino LOW COST Hotel&Spa con colazione da 42€/notte"), "hotel");
  assert.deepEqual(pick(extraerPrecio("Weekend a Malta: volo + hotel con colazione, da SOLI 92€!")), [92, "EUR"]);
  assert.deepEqual(origenYDestino("Capodanno a Barcellona: volo + 4 notti da 489€").destinos.map((d) => d.nombre), ["Barcelona"]);
});

test("convierte libras a euros", () => {
  const o = aEuros({ precio: 86, moneda: "GBP" }, { GBP: 0.86 });
  assert.equal(o.precioEUR, 100);
});

test("compara por destino y elige la más barata de cada tipo", () => {
  const of = [
    { fuente: "A", tipo: "vuelo", precioEUR: 120, destinos: ["Roma"], paises: ["Italia"] },
    { fuente: "B", tipo: "vuelo", precioEUR: 90, destinos: ["Roma"], paises: ["Italia"] },
    { fuente: "B", tipo: "hotel", precioEUR: 60, destinos: ["Roma"], paises: ["Italia"] },
    { fuente: "C", tipo: "paquete", precioEUR: 200, destinos: ["Roma"], paises: ["Italia"] },
    { fuente: "C", tipo: "hotel", precioEUR: 50, destinos: ["Oporto"], paises: ["Portugal"] },
  ];
  const [roma, oporto] = compararPorDestino(of, { noches: 3 });
  assert.equal(roma.destino, "Roma");
  assert.deepEqual(roma.fuentes, ["A", "B", "C"]);
  assert.equal(roma.mejor.vuelo.fuente, "B");
  assert.equal(roma.separado, 90 + (60 * 3) / 2);
  assert.equal(roma.paqueteAhorra, 180 - 200);
  assert.equal(oporto.destino, "Oporto");
  assert.deepEqual(ranking(of, "Roma", "vuelo").map((o) => o.precioEUR), [90, 120]);
});

test("lee las webs de ejemplo y encuentra destinos comparables", async () => {
  const d = await recoger({ offline: FIX });
  for (const f of ["ViajerosPiratas", "Fly4free", "HolidayPirates", "PiratinViaggio", "TravelPirates"]) {
    const s = d.fuentes.find((x) => x.fuente === f);
    assert.ok(s.ok && s.ofertas > 15, `${f} debería dar ofertas`);
  }
  for (const tipo of ["vuelo", "hotel", "paquete"]) assert.ok(d.ofertas.some((o) => o.tipo === tipo), tipo);
  const conPrecio = d.ofertas.filter((o) => o.precioEUR != null).length;
  assert.ok(conPrecio / d.ofertas.length > 0.7, "la mayoría de ofertas deben tener precio");
  const comp = compararPorDestino(d.ofertas).filter((f) => f.fuentes.length > 1);
  assert.ok(comp.length >= 10, "debe haber destinos con ofertas de varias webs");
  const usd = d.ofertas.find((o) => o.moneda === "USD" && o.precio);
  assert.ok(usd.precioEUR > 0 && usd.precioEUR < usd.precio, "los dólares se pasan a euros");
  const ny = d.ofertas.find((o) => /Madrid to New York/.test(o.titulo));
  assert.deepEqual([ny.tipo, ny.precioEUR, ny.salida[0], ny.destinos[0]], ["vuelo", 361, "Madrid", "Nueva York"]);
});

function pick(p) {
  return p && [p.precio, p.moneda];
}

