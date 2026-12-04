// Convierte una entrada de feed en una oferta normalizada:
// precio, moneda, tipo (vuelo / hotel / paquete / otro), destinos y ciudades de salida.
import { norm, origenYDestino } from "./destinos.js";

const NUM = String.raw`(\d{1,3}(?:[.,\s]\d{3})+|\d+)(?:[.,](\d{1,2}))?`;
const PRECIO_RES = [
  { re: new RegExp(String.raw`([€£$])\s?${NUM}(k\b)?`, "gi"), simb: 1, n: 2, d: 3, k: 4 },
  { re: new RegExp(String.raw`${NUM}\s?(€|£|\$|eur\b|euros?\b|gbp\b|libras?\b|usd\b)`, "gi"), simb: 3, n: 1, d: 2 },
];
const MONEDA = { "€": "EUR", eur: "EUR", euro: "EUR", euros: "EUR", "£": "GBP", gbp: "GBP", libra: "GBP", libras: "GBP", $: "USD", usd: "USD" };
// Precios que no son el de la oferta: suplementos, descuentos, depósitos, tasas...
const RE_NO = /^\s*(more|extra|deposit|off\b|discount|surcharge|supplement|cheaper|less|de descuento|de dto|mas\b|menos\b|adicional|suplemento|de deposito|de tasa|in piu|di sconto)/;
const RE_SI = /(from|desde|for|only|solo|soli|just|por|under|por menos de|price of|precio de|a partir de|\bda|a partire da|a soli|a meno di)\s*(about|around|unos|solo|soli)?\s*$/;

function aNumero(entero, dec) {
  const n = Number(entero.replace(/[.,\s]/g, "")) + (dec ? Number(`0.${dec}`) : 0);
  return Number.isFinite(n) ? n : null;
}

// Todos los precios de un texto, en orden: [{precio, moneda, pos, fin, bueno}]
function candidatos(texto) {
  const out = [];
  for (const { re, simb, n, d, k } of PRECIO_RES) {
    re.lastIndex = 0;
    for (const m of texto.matchAll(re)) {
      let precio = aNumero(m[n], m[d]);
      if (k && m[k]) precio *= 1000;
      if (precio == null || precio < 5 || precio > 100000) continue;
      const fin = m.index + m[0].length;
      if (out.some((c) => m.index < c.fin && fin > c.pos)) continue; // ya capturado por el otro patrón
      const despues = norm(texto.slice(fin, fin + 25));
      if (RE_NO.test(despues)) continue;
      const antes = norm(texto.slice(Math.max(0, m.index - 25), m.index));
      if (/(extra|additional|supplement of|surcharge of|plus|\+|suplemento de|por solo otros|deposit of)\s*(of)?\s*$/.test(antes)) continue;
      out.push({ precio, moneda: MONEDA[m[simb].toLowerCase()] || "EUR", pos: m.index, fin, bueno: RE_SI.test(antes), noche: /^\s*(\/|per |por |a )\s*(night|noche|notte)/.test(despues) });
    }
  }
  return out.sort((a, b) => a.pos - b.pos);
}

// Precio principal: {precio, moneda, pos, fin} o null.
// En el título vale el primero; en la descripción, el primero tras "desde/from/for...".
export function extraerPrecio(texto, { titulo = true, tipo = "" } = {}) {
  if (!texto) return null;
  let c = candidatos(texto);
  if (tipo === "paquete" && c.some((x) => !x.noche)) c = c.filter((x) => !x.noche);
  if (!c.length) return null;
  return titulo ? c[0] : c.find((x) => x.bueno) || c[0];
}

// Qué representa el precio (lo que va justo después: "/double", "p.p.", "por noche"...).
function unidadDe(texto, fin, tipo) {
  const after = norm(texto.slice(fin, fin + 30));
  if (/^\s*(\/|per |por )?\s*(double|doble|room|habitacion)/.test(after)) return "noche, hab. doble";
  if (/^\s*(\/|per |a )?\s*(tratta|one[- ]way|way\b|solo ida)/.test(after)) return "solo ida, por persona";
  if (/^\s*(\/|per |por |a )\s*(night|noche|notte)/.test(after)) return tipo === "hotel" ? "noche, hab. doble" : "por noche";
  if (/^\s*(p\.?p\.?|pp|each|per person|por persona|\/persona|\/person|a persona|per persona|a testa)/.test(after)) return "por persona";
  if (tipo === "vuelo") return "ida y vuelta, por persona";
  if (tipo === "hotel") return "noche, hab. doble";
  if (tipo === "paquete") return "por persona";
  return "";
}

const RE_VUELO = /\b(vuelos?|voli|volo|a\/r|flights?|airlines?|airways|fly|ryanair|vueling|iberia|easyjet|open-jaw|ida y vuelta|round[- ]trip|billetes? de avion|error fare)\b|✈/;
const RE_HOTEL = /\b(hotel(es|s)?|albergo|appartament[oi]|notti|notte|colazione|soggiorno|hostal|parador|resort|apartamentos?|apartments?|villa|cabin|cabana|b&b|bed and breakfast|alojamiento|stay|noches?|nights?|spa|balneario|all[- ]inclusive|todo incluido|half[- ]board|media pension|desayunos?|breakfast)\b|⭐|🌟|\d\s?\*/;
const RE_PAQUETE = /\b(escapadas?|vacanz[ae]|pacchett[oi]|viaggio|settimana bianca|fuga|capodanno|road trip|vacations?|getaway|break|holidays?|vacaciones|viajes?|trip|ruta|circuito|tour|crucero|cruises?|package|paquete|city break|finde|fin de semana|weekend)\b/;

export function clasificar({ titulo, enlace = "", categorias = [], descripcion = "" }) {
  const t = norm(`${titulo} ${categorias.join(" ")}`);
  if (/\/(news|noticias|blog|travel-magazine|informazioni-generali|captains-log|others|otros)\//.test(norm(enlace))) return "otro";
  const url = norm(enlace);
  const vuelo = RE_VUELO.test(t);
  const hotel = RE_HOTEL.test(t);
  if (vuelo && hotel) return "paquete";
  if (/\/(vacaciones|pacchetti|packages?|paquetes?|escapadas?|viajes|cruises?|cruceros?)\//.test(url)) return "paquete";
  if (/\/(hoteles|hotels?|hotel-deals)\//.test(url) || (hotel && !RE_PAQUETE.test(norm(titulo)))) return "hotel";
  if (vuelo || /\/(vuelos|voli|flights?)\//.test(url)) {
    // Fly4free mete los hoteles en /flight-deals/: manda el título.
    return hotel ? "paquete" : "vuelo";
  }
  if (hotel) return "hotel";
  if (RE_PAQUETE.test(t)) return "paquete";
  const d = norm(descripcion);
  if (RE_VUELO.test(d) && RE_HOTEL.test(d)) return "paquete";
  
  return "otro";
}

export function extraerOferta(item, fuente) {
  const tipo = clasificar(item);
  const enTitulo = extraerPrecio(item.titulo, { tipo });
  const p = enTitulo || extraerPrecio(item.descripcion, { titulo: false, tipo });
  const textoP = enTitulo ? item.titulo : item.descripcion;
  // Para buscar destino fuera del título se quitan los tramos "from X" / "desde X" (son salidas).
  const extra = `${item.categorias.join(" , ")} , ${item.descripcion.slice(0, 300)}`.replace(/\b(from|desde|flights? from|departing)\s+[^.,;:!?]*/gi, " ");
  const { origenes, destinos } = origenYDestino(item.titulo, extra);
  const salida = origenes.length ? origenes : [...(fuente.origen || [])];
  return {
    id: item.enlace,
    titulo: item.titulo,
    enlace: item.enlace,
    fuente: fuente.nombre,
    idioma: fuente.idioma,
    fecha: item.fecha,
    tipo,
    precio: p ? p.precio : null,
    moneda: p ? p.moneda : null,
    unidad: p ? unidadDe(textoP, p.fin, tipo) : "",
    destinos: destinos.map((d) => d.nombre),
    paises: [...new Set(destinos.map((d) => d.pais))],
    salida,
    etiquetas: item.categorias.slice(0, 8),
    resumen: item.descripcion.slice(0, 260),
  };
}

// Pasa a euros con el cambio del día (o el de respaldo).
export function aEuros(oferta, cambios) {
  if (oferta.precio == null) return { ...oferta, precioEUR: null };
  const r = oferta.moneda === "EUR" ? 1 : cambios[oferta.moneda];
  return { ...oferta, precioEUR: r ? Math.round((oferta.precio / r) * 100) / 100 : null };
}
