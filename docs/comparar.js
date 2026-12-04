// Comparación de ofertas por destino. Lo usan la web (docs/index.html) y el lector (scraper/).
// Para cada destino reúne las ofertas de todas las webs y elige la más barata
// de cada tipo: vuelo, hotel y vuelo + hotel.

export const TIPOS = ["vuelo", "hotel", "paquete"];

const masBarata = (lista) =>
  lista.filter((o) => o.precioEUR != null).sort((a, b) => a.precioEUR - b.precioEUR)[0] || null;

// ofertas: [{destinos:[...], tipo, precioEUR, fuente, ...}]
// opciones.noches: noches para estimar "vuelo + hotel por separado" (hotel en hab. doble → /2 por persona)
export function compararPorDestino(ofertas, { noches = 3 } = {}) {
  const grupos = new Map();
  for (const o of ofertas) {
    for (const d of o.destinos || []) {
      if (!grupos.has(d)) grupos.set(d, []);
      grupos.get(d).push(o);
    }
  }
  const filas = [];
  for (const [destino, lista] of grupos) {
    const fila = {
      destino,
      pais: lista.find((o) => o.paises?.length)?.paises?.[0] || "",
      total: lista.length,
      fuentes: [...new Set(lista.map((o) => o.fuente))].sort(),
      mejor: {},
      porTipo: {},
    };
    for (const t of TIPOS) {
      const deTipo = lista.filter((o) => o.tipo === t);
      fila.porTipo[t] = deTipo.length;
      fila.mejor[t] = masBarata(deTipo);
    }
    // Estimación vuelo + hotel por separado, por persona: vuelo + (noche hab. doble × noches) / 2
    const v = fila.mejor.vuelo, h = fila.mejor.hotel;
    fila.separado = v && h ? Math.round(v.precioEUR + (h.precioEUR * noches) / 2) : null;
    fila.paqueteAhorra =
      fila.separado != null && fila.mejor.paquete ? Math.round(fila.separado - fila.mejor.paquete.precioEUR) : null;
    fila.desde = masBarata(lista)?.precioEUR ?? null;
    filas.push(fila);
  }
  // Primero los destinos que aparecen en más webs (los que de verdad se pueden comparar), luego por precio.
  return filas.sort((a, b) => b.fuentes.length - a.fuentes.length || b.total - a.total || (a.desde ?? 1e9) - (b.desde ?? 1e9));
}

// Las mismas ofertas, de la más barata a la más cara, dentro de un destino y tipo.
export function ranking(ofertas, destino, tipo) {
  return ofertas
    .filter((o) => (o.destinos || []).includes(destino) && (!tipo || o.tipo === tipo) && o.precioEUR != null)
    .sort((a, b) => a.precioEUR - b.precioEUR);
}

// Quita duplicados: la misma oferta publicada por varias webs se queda solo si cambia de web.
export function deduplicar(ofertas) {
  const vistos = new Map();
  for (const o of ofertas) {
    const k = o.id || o.enlace;
    if (!vistos.has(k)) vistos.set(k, o);
  }
  return [...vistos.values()];
}
