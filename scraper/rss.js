// Lector mínimo de RSS 2.0 y Atom, sin dependencias.

const NAMED = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", euro: "€", pound: "£" };

export function decodeEntities(s) {
  return String(s).replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === "#") {
      const n = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : m;
    }
    return NAMED[e.toLowerCase()] ?? m;
  });
}

// Texto plano: quita CDATA, etiquetas HTML y espacios sobrantes.
export function limpiar(s) {
  if (s == null) return "";
  let t = String(s).replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
  t = decodeEntities(t); // el HTML escapado dentro del feed aparece tras decodificar
  t = t.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ");
  t = decodeEntities(t);
  return t.replace(/\s+/g, " ").trim();
}

function tag(xml, name) {
  const m = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i"));
  return m ? m[1] : null;
}

function tags(xml, name) {
  const re = new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "gi");
  return [...xml.matchAll(re)].map((m) => m[1]);
}

function atomLink(xml) {
  const links = [...xml.matchAll(/<link\b([^>]*)\/?>/gi)].map((m) => m[1]);
  const pick = links.find((a) => /rel=["']alternate["']/.test(a)) || links.find((a) => !/rel=/.test(a)) || links[0];
  const href = pick && pick.match(/href=["']([^"']+)["']/);
  return href ? decodeEntities(href[1]) : "";
}

// Devuelve [{titulo, enlace, fecha (ISO), descripcion, categorias}]
export function parseFeed(xml) {
  const isAtom = /<feed\b/i.test(xml) && !/<rss\b/i.test(xml);
  const blocks = isAtom ? tags(xml, "entry") : tags(xml, "item");
  return blocks
    .map((b) => {
      const titulo = limpiar(tag(b, "title"));
      const enlace = isAtom ? atomLink(b) : limpiar(tag(b, "link")) || limpiar(tag(b, "guid"));
      const rawDate = tag(b, "pubDate") || tag(b, "published") || tag(b, "updated") || tag(b, "dc:date");
      const d = rawDate ? new Date(limpiar(rawDate)) : null;
      const descripcion = limpiar(tag(b, "description") || tag(b, "summary") || tag(b, "content") || "");
      const categorias = isAtom
        ? [...b.matchAll(/<category\b[^>]*term=["']([^"']+)["']/gi)].map((m) => decodeEntities(m[1]))
        : tags(b, "category").map(limpiar);
      return {
        titulo,
        enlace,
        fecha: d && !isNaN(d) ? d.toISOString() : null,
        descripcion,
        categorias: categorias.filter(Boolean),
      };
    })
    .filter((i) => i.titulo && i.enlace);
}
