// Webs de ofertas que se leen cada día. Todas publican un feed RSS público.
// Para añadir una web nueva basta con añadir una entrada aquí:
//   nombre   -> como aparece en la página
//   url      -> dirección del feed RSS o Atom
//   idioma   -> "es" o "en" (ayuda a reconocer destinos y tipos)
//   moneda   -> moneda por defecto si el precio no lleva símbolo
//   origen   -> ciudades de salida por defecto (por ejemplo, webs británicas)
//   fixture  -> fichero de test/fixtures para el modo sin conexión
export const FUENTES = [
  {
    nombre: "ViajerosPiratas",
    url: "https://www.viajerospiratas.es/feed",
    web: "https://www.viajerospiratas.es",
    idioma: "es",
    moneda: "EUR",
    origen: ["Toda España"],
    fixture: "viajerospiratas.xml",
  },
  {
    nombre: "Fly4free",
    url: "https://www.fly4free.com/feed/",
    web: "https://www.fly4free.com",
    idioma: "en",
    moneda: "EUR",
    origen: [],
    fixture: "fly4free.xml",
  },
  {
    nombre: "HolidayPirates",
    url: "https://www.holidaypirates.com/feed",
    web: "https://www.holidaypirates.com",
    idioma: "en",
    moneda: "GBP",
    origen: ["Reino Unido"],
    fixture: "holidaypirates.xml",
  },
  {
    nombre: "PiratinViaggio",
    url: "https://www.piratinviaggio.it/feed",
    web: "https://www.piratinviaggio.it",
    idioma: "it",
    moneda: "EUR",
    origen: ["Italia"],
    fixture: "piratinviaggio.xml",
  },
  {
    nombre: "TravelPirates",
    url: "https://www.travelpirates.com/feed",
    web: "https://www.travelpirates.com",
    idioma: "en",
    moneda: "USD",
    origen: ["Estados Unidos"],
    fixture: "travelpirates.xml",
  },
  {
    nombre: "Secret Flying",
    url: "https://www.secretflying.com/posts/category/europe/feed/",
    web: "https://www.secretflying.com",
    idioma: "en",
    moneda: "EUR",
    origen: [],
  },
  {
    nombre: "Travel-Dealz",
    url: "https://travel-dealz.com/feed/",
    web: "https://travel-dealz.com",
    idioma: "en",
    moneda: "EUR",
    origen: [],
  },
];
