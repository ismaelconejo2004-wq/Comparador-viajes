# Comparador de viajes

Lee las ofertas de **vuelos, hoteles y vuelo + hotel** que publican varias webs de chollos de viaje, extrae de cada una el precio, el destino, la ciudad de salida y el tipo, y las **compara por destino**: para cada sitio ves qué web tiene el vuelo, el hotel o el paquete más barato, y una estimación de si sale mejor el paquete o reservar vuelo y hotel por separado.

La web (carpeta `docs/`) además prepara tu búsqueda en Skyscanner, Google Flights, Kayak, Booking, etc., y tiene un tablero para apuntar precios a mano y ver dónde ahorras más.

## Webs que lee

| Web | Idioma | Qué publica |
| --- | --- | --- |
| [ViajerosPiratas](https://www.viajerospiratas.es) | es | vuelos, hoteles y escapadas desde España |
| [Fly4free](https://www.fly4free.com) | en | vuelos y hoteles baratos desde Europa |
| [HolidayPirates](https://www.holidaypirates.com) | en | paquetes y hoteles (precios en £, se pasan a €) |
| [PiratinViaggio](https://www.piratinviaggio.it) | it | vuelos, hoteles y paquetes desde Italia |
| [TravelPirates](https://www.travelpirates.com) | en | vuelos, hoteles y paquetes desde EE. UU. (precios en $, se pasan a €) |
| [Secret Flying](https://www.secretflying.com) | en | tarifas de error y vuelos baratos |
| [Travel-Dealz](https://travel-dealz.com) | en | vuelos y hoteles |

Todas se leen por su feed RSS público. **Booking, Airbnb, Vrbo, Expedia, Hotels.com, Google Hoteles, Eurostars Hotels y las aerolíneas (Ryanair, Vueling, easyJet, Iberia, Wizz Air, Volotea)** no publican sus ofertas en abierto (sus precios dependen de tus fechas y bloquean la lectura automática), así que la web las usa de otra forma: en cada destino de la comparativa, y en «Tu búsqueda en cada web», abre esas webs con el destino, las fechas y las personas ya puestos, para comparar el alojamiento en un clic. Si una no responde, se marca como «sin respuesta hoy» y el resto sigue funcionando. Para añadir otra web, añade una entrada en [`scraper/fuentes.js`](scraper/fuentes.js).

### Enlaces directos comprobados

| Web | Qué abre | Comprobado |
| --- | --- | --- |
| Booking, Airbnb, Expedia, Vrbo | resultados del destino con fechas y personas | ✅ |
| Skyscanner, Kayak, Google Flights | vuelos de la ruta con fechas | ✅ |
| Vueling | calendario de precios de la ruta | ✅ |
| easyJet, Wizz Air | selección de vuelos de la ruta con fechas | ✅ |
| Iberia | página de vuelos baratos a la ciudad | ✅ (Praga) |
| Ryanair | selección de vuelos de la ruta con fechas | ⚠️ su web no deja comprobarlo automáticamente |
| Volotea, Eurostars Hotels, agencias de paquetes | portada u ofertas (no admiten búsqueda por enlace) | — |

## Cómo funciona

```
scraper/fuentes.js   lista de webs (feeds RSS/Atom)
scraper/rss.js       lector de RSS y Atom sin dependencias
scraper/extraer.js   precio (€, £, $, "desde 648€", "£1k"...), tipo y unidad del precio
scraper/destinos.js  diccionario de destinos (es/en) y separación salida → destino
docs/comparar.js     comparación por destino (la usan el lector y la web)
scraper/index.js     junta todo y escribe docs/data/ofertas.json
docs/index.html      la web
```

Los precios en libras y dólares se convierten con el cambio diario del Banco Central Europeo.

## Uso

Necesitas Node.js 20 o superior. No hay dependencias que instalar.

```bash
npm run ofertas          # descarga las webs y actualiza docs/data/ofertas.json
npm run ofertas:offline  # lo mismo con los feeds de ejemplo de test/fixtures
npm test                 # tests
npm run web              # sirve la web en http://localhost:3000
```

## Actualización automática y publicación

- La tarea [`.github/workflows/ofertas.yml`](.github/workflows/ofertas.yml) lee las webs tres veces al día y guarda los datos nuevos en `docs/data/ofertas.json`. Funciona en cuanto el código está en la rama `main` (también se puede lanzar a mano desde la pestaña *Actions*).
- Para tener la web publicada: *Settings → Pages → Deploy from a branch → `main` / `docs`*.

Los precios y la disponibilidad los fija cada web y cambian a menudo: comprueba siempre la oferta original antes de pagar.
