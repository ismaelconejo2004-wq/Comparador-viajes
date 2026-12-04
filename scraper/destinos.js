// Diccionario de lugares: nombre en español | país | alias (español, inglés y otros).
// Se usa tanto para destinos como para ciudades de salida.
const RAW = `
Madrid|España|madrid
Barcelona|España|barcelona,barna
Valencia|España|valencia
Málaga|España|malaga,costa del sol
Sevilla|España|sevilla,seville
Bilbao|España|bilbao
Alicante|España|alicante,benidorm
Palma de Mallorca|España|mallorca,majorca,palma de mallorca,palma
Ibiza|España|ibiza
Menorca|España|menorca,minorca
Gran Canaria|España|gran canaria,las palmas
Tenerife|España|tenerife
Lanzarote|España|lanzarote
Fuerteventura|España|fuerteventura
La Palma|España|isla de la palma
Canarias|España|canarias,islas canarias,canary islands,canaries
Santiago de Compostela|España|santiago de compostela
Vigo|España|vigo
Galicia|España|galicia
Asturias|España|asturias,oviedo,gijon
Santander|España|santander,cantabria
Zaragoza|España|zaragoza
Granada|España|granada,sierra nevada
Córdoba|España|cordoba
Toledo|España|toledo
Segovia|España|segovia,la granja
Salamanca|España|salamanca
Cádiz|España|cadiz,jerez
Murcia|España|murcia
Valladolid|España|valladolid
Girona|España|girona,costa brava,lloret de mar,lloret
Tarragona|España|tarragona,salou,portaventura,reus
San Sebastián|España|san sebastian,donostia
Pirineos|España|pirineo,pirineos,andorra
Lisboa|Portugal|lisboa,lisbon
Oporto|Portugal|oporto,porto
Algarve|Portugal|algarve,faro,albufeira
Madeira|Portugal|madeira,funchal
Azores|Portugal|azores,acores,sao miguel,ponta delgada
París|Francia|paris,disneyland paris,disney paris,disneyland
Niza|Francia|niza,costa azul,cote d'azur
Lyon|Francia|lyon
Burdeos|Francia|burdeos,bordeaux
Marsella|Francia|marsella,marseille
Puy du Fou|Francia|puy du fou
Roma|Italia|roma,rome,fontana di trevi
Milán|Italia|milan,milano
Venecia|Italia|venecia,venice
Florencia|Italia|florencia,florence,toscana,tuscany
Nápoles|Italia|napoles,naples,amalfi,costa amalfitana
Matera|Italia|matera
Sicilia|Italia|sicilia,sicily,palermo,catania
Cerdeña|Italia|cerdena,sardinia,cagliari
Bolonia|Italia|bolonia,bologna
Londres|Reino Unido|londres,london,warner studios
Edimburgo|Reino Unido|edimburgo,edinburgh
Manchester|Reino Unido|manchester
York|Reino Unido|york
Liverpool|Reino Unido|liverpool
Dublín|Irlanda|dublin
Ámsterdam|Países Bajos|amsterdam
Bruselas|Bélgica|bruselas,brussels,brujas,bruges
Berlín|Alemania|berlin
Múnich|Alemania|munich,munchen
Fráncfort|Alemania|francfort,frankfurt
Hamburgo|Alemania|hamburgo,hamburg
Colonia|Alemania|colonia,cologne,koln
Praga|Chequia|praga,prague
Budapest|Hungría|budapest
Viena|Austria|viena,vienna,tirol,tyrol,innsbruck
Salzburgo|Austria|salzburgo,salzburg
Zúrich|Suiza|zurich,suiza,switzerland,alpes,alps,ginebra,geneva
Cracovia|Polonia|cracovia,krakow,cracow
Varsovia|Polonia|varsovia,warsaw
Gdansk|Polonia|gdansk
Riga|Letonia|riga
Tallin|Estonia|tallin,tallinn
Vilna|Lituania|vilna,vilnius
Copenhague|Dinamarca|copenhague,copenhagen
Estocolmo|Suecia|estocolmo,stockholm
Oslo|Noruega|oslo,noruega,norway,tromso,fiordos,fjords
Helsinki|Finlandia|helsinki
Laponia|Finlandia|laponia,lapland,rovaniemi,finlandia,finland
Islandia|Islandia|islandia,iceland,reikiavik,reykjavik
Atenas|Grecia|atenas,athens
Creta|Grecia|creta,crete,heraklion
Islas griegas|Grecia|santorini,mykonos,rodas,rhodes,corfu,zante,zakynthos,kos
Malta|Malta|malta
Chipre|Chipre|chipre,cyprus,paphos,larnaca
Dubrovnik|Croacia|dubrovnik
Croacia|Croacia|croacia,croatia,zagreb,istria
Montenegro|Montenegro|montenegro,kotor
Albania|Albania|albania,tirana
Bucarest|Rumanía|bucarest,bucharest,rumania,romania
Sofía|Bulgaria|sofia,bulgaria
Estambul|Turquía|estambul,istanbul
Turquía|Turquía|turquia,turkey,antalya,capadocia,cappadocia,bodrum
Marrakech|Marruecos|marrakech,marrakesh
Marruecos|Marruecos|marruecos,morocco,fez,tanger,tangier,agadir,casablanca
Túnez|Túnez|tunez,tunisia,djerba,hammamet
Egipto|Egipto|egipto,egypt,el cairo,cairo,sharm el sheikh,hurghada,mar rojo,red sea,luxor
Dubái|Emiratos Árabes|dubai,emiratos,uae,abu dhabi
Jordania|Jordania|jordania,jordan,petra
Nueva York|Estados Unidos|nueva york,new york,manhattan,nyc
Miami|Estados Unidos|miami,florida,orlando
Los Ángeles|Estados Unidos|los angeles,california,san francisco,las vegas,ruta 66,route 66
Chicago|Estados Unidos|chicago
Hawái|Estados Unidos|hawai,hawaii,honolulu,hawaiian
Canadá|Canadá|canada,toronto,montreal,vancouver
Cancún|México|cancun,riviera maya,tulum
Ciudad de México|México|ciudad de mexico,mexico city,mexico
Punta Cana|República Dominicana|punta cana,republica dominicana,dominican republic,santo domingo
Cuba|Cuba|cuba,la habana,havana,varadero
Colombia|Colombia|colombia,bogota,cartagena de indias,medellin
Perú|Perú|peru,lima,cusco,cuzco,machu picchu
Argentina|Argentina|argentina,buenos aires,patagonia
Brasil|Brasil|brasil,brazil,rio de janeiro,sao paulo
Costa Rica|Costa Rica|costa rica
Caribe|Caribe|caribe,caribbean,barbados,santa lucia,st lucia,saint lucia,jamaica,aruba,antigua
Tailandia|Tailandia|tailandia,thailand,bangkok,phuket,krabi,chiang mai
Vietnam|Vietnam|vietnam,hanoi,ho chi minh,saigon
Bali|Indonesia|bali,indonesia,jakarta,lombok
Malasia|Malasia|malasia,malaysia,kuala lumpur,penang,langkawi
Filipinas|Filipinas|filipinas,philippines,manila,cebu,palawan
Singapur|Singapur|singapur,singapore
Japón|Japón|japon,japan,tokio,tokyo,osaka,kioto,kyoto
Corea del Sur|Corea del Sur|corea,korea,seul,seoul
China|China|china,pekin,beijing,shanghai,hong kong,macao,macau
India|India|india,delhi,goa,mumbai
Sri Lanka|Sri Lanka|sri lanka,colombo
Maldivas|Maldivas|maldivas,maldives
Seychelles|Seychelles|seychelles
Mauricio|Mauricio|mauricio,mauritius
Zanzíbar|Tanzania|zanzibar,tanzania,kilimanjaro
Kenia|Kenia|kenia,kenya,nairobi
Sudáfrica|Sudáfrica|sudafrica,south africa,ciudad del cabo,cape town
Australia|Australia|australia,sidney,sydney,melbourne,perth
Nueva Zelanda|Nueva Zelanda|nueva zelanda,new zealand
`;

// Zonas que solo valen como origen ("desde toda España", "from many European cities").
const ORIGEN_ZONAS = [
  ["Toda España", /\b(espana|spain|spanish cities|ciudades espanolas|varias ciudades|varios aeropuertos)\b/],
  ["Europa", /\b(european cities|many european|several european|across europe|ciudades europeas)\b/],
  ["Reino Unido", /\b(uk airports|from the uk|uk cities|regional airports)\b/],
];

export const norm = (t) =>
  String(t ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’`]/g, "'");

export const LUGARES = RAW.trim()
  .split("\n")
  .map((l) => {
    const [nombre, pais, alias] = l.split("|");
    return { nombre, pais, alias: alias.split(",").map((a) => norm(a.trim())).filter(Boolean) };
  });

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Una sola expresión con todos los alias, los más largos primero ("nueva york" antes que "york").
const ALIAS = LUGARES.flatMap((l) => l.alias.map((a) => [a, l])).sort((a, b) => b[0].length - a[0].length);
const ALIAS_MAP = new Map(ALIAS);
const ALIAS_RE = new RegExp(`(?<![a-z0-9])(${ALIAS.map(([a]) => escapeRe(a)).join("|")})(?![a-z0-9])`, "g");

// Busca lugares en un texto. Devuelve [{lugar, pos, alias}] por orden de aparición
// (con repeticiones; usa unicos() para quitarlas).
export function buscarLugares(texto) {
  return [...norm(texto).matchAll(ALIAS_RE)].map((m) => ({ lugar: ALIAS_MAP.get(m[1]), pos: m.index, alias: m[1] }));
}

const unicos = (lista) => [...new Map(lista.map((l) => [l.nombre, l])).values()];

// Separa origen y destino en títulos como "Flights from Madrid to New York"
// o "Vuelos desde España a Europa". Si no hay "desde/from", todo es destino.
export function origenYDestino(titulo, extra = "") {
  const t = norm(titulo);
  const origenes = [];
  const destinos = [];
  // Tramos "from X" / "desde X" hasta "to/a/across..." o un signo: lo que caiga dentro es salida.
  const tramos = [];
  for (const m of t.matchAll(/\b(?:from|desde)\s+(.+?)(?=\s+(?:to|a|hacia|para|across|around)\s+|\s*[.:;!?|(–—+]|\s*\p{Extended_Pictographic}|\s*$)/gu)) {
    tramos.push([m.index, m.index + m[0].length]);
    for (const [zona, re] of ORIGEN_ZONAS) if (re.test(m[1])) origenes.push(zona);
  }
  const lugares = buscarLugares(titulo);
  lugares.forEach(({ lugar, pos, alias }, i) => {
    const dentro = tramos.some(([a, b]) => pos >= a && pos < b);
    // "Madrid–Bangkok": el primero de un par unido por guion es la salida.
    const sig = lugares[i + 1];
    const guion = sig && /^\s?[–—-]\s?$/.test(t.slice(pos + alias.length, sig.pos));
    if (dentro || guion) origenes.push(lugar.nombre);
    else destinos.push(lugar);
  });
  // Si el título no nombra destino, se mira la descripción y las categorías.
  if (!destinos.length && extra) {
    for (const lugar of unicos(buscarLugares(extra).map((x) => x.lugar))) {
      if (!origenes.includes(lugar.nombre)) destinos.push(lugar);
      if (destinos.length >= 2) break;
    }
  }
  const salida = [...new Set(origenes)];
  return { origenes: salida, destinos: unicos(destinos).filter((d) => !salida.includes(d.nombre)) };
}
