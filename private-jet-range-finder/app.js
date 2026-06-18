const jets = [
  { name: "HondaJet Elite II", rangeNm: 1547, seats: "5-6", cruiseKt: 422 },
  { name: "Embraer Phenom 300E", rangeNm: 2010, seats: "6-8", cruiseKt: 464 },
  { name: "Cessna Citation Latitude", rangeNm: 2700, seats: "8-9", cruiseKt: 446 },
  { name: "Bombardier Challenger 3500", rangeNm: 3400, seats: "8-10", cruiseKt: 470 },
  { name: "Dassault Falcon 2000LXS", rangeNm: 4000, seats: "8-10", cruiseKt: 470 },
  { name: "Gulfstream G500", rangeNm: 5300, seats: "13-16", cruiseKt: 516 },
  { name: "Bombardier Global 7500", rangeNm: 7700, seats: "14-19", cruiseKt: 516 },
  { name: "Gulfstream G700", rangeNm: 7750, seats: "13-19", cruiseKt: 516 }
];

const fallbackAirports = [
  { code: "TEB", name: "Teterboro", city: "New York", lat: 40.8501, lon: -74.0608 },
  { code: "JFK", name: "John F. Kennedy", city: "New York", lat: 40.6413, lon: -73.7781 },
  { code: "LAX", name: "Los Angeles", city: "Los Angeles", lat: 33.9416, lon: -118.4085 },
  { code: "LAS", name: "Harry Reid", city: "Las Vegas", lat: 36.084, lon: -115.1537 },
  { code: "MIA", name: "Miami", city: "Miami", lat: 25.7959, lon: -80.287 },
  { code: "DAL", name: "Dallas Love Field", city: "Dallas", lat: 32.8471, lon: -96.8518 },
  { code: "ORD", name: "O'Hare", city: "Chicago", lat: 41.9742, lon: -87.9073 },
  { code: "SFO", name: "San Francisco", city: "San Francisco", lat: 37.6213, lon: -122.379 },
  { code: "ANC", name: "Ted Stevens Anchorage", city: "Anchorage", lat: 61.1744, lon: -149.9964 },
  { code: "HNL", name: "Daniel K. Inouye", city: "Honolulu", lat: 21.3099, lon: -157.8581 },
  { code: "YYZ", name: "Toronto Pearson", city: "Toronto", lat: 43.6777, lon: -79.6248 },
  { code: "YVR", name: "Vancouver", city: "Vancouver", lat: 49.1967, lon: -123.1815 },
  { code: "MEX", name: "Mexico City", city: "Mexico City", lat: 19.4361, lon: -99.0719 },
  { code: "LHR", name: "Heathrow", city: "London", lat: 51.47, lon: -0.4543 },
  { code: "LCY", name: "London City", city: "London", lat: 51.5053, lon: 0.0553 },
  { code: "CDG", name: "Charles de Gaulle", city: "Paris", lat: 49.0097, lon: 2.5479 },
  { code: "NCE", name: "Nice Cote d'Azur", city: "Nice", lat: 43.6653, lon: 7.215 },
  { code: "GVA", name: "Geneva", city: "Geneva", lat: 46.2381, lon: 6.109 },
  { code: "DXB", name: "Dubai", city: "Dubai", lat: 25.2532, lon: 55.3657 },
  { code: "HND", name: "Haneda", city: "Tokyo", lat: 35.5494, lon: 139.7798 },
  { code: "SIN", name: "Changi", city: "Singapore", lat: 1.3644, lon: 103.9915 },
  { code: "SYD", name: "Kingsford Smith", city: "Sydney", lat: -33.9399, lon: 151.1753 },
  { code: "GRU", name: "Sao Paulo Guarulhos", city: "Sao Paulo", lat: -23.4356, lon: -46.4731 },
  { code: "CPT", name: "Cape Town", city: "Cape Town", lat: -33.9715, lon: 18.6021 }
];

const airportDataUrl = "https://davidmegginson.github.io/ourairports-data/airports.csv";
const earthRadiusNm = 3440.065;
const globalHubCodes = new Set([
  "ATL", "PEK", "PVG", "CAN", "DXB", "HND", "ORD", "LHR", "DFW", "DEN",
  "IST", "DEL", "AMS", "CDG", "FRA", "SIN", "ICN", "BKK", "HKG", "DOH",
  "LAX", "JFK", "EWR", "SFO", "SEA", "MIA", "IAH", "LAS", "PHX", "CLT",
  "MEX", "YYZ", "YVR", "GRU", "GIG", "BOG", "LIM", "SCL", "EZE", "MAD",
  "BCN", "FCO", "MUC", "ZRH", "VIE", "CPH", "OSL", "ARN", "DUB", "BRU",
  "HEL", "WAW", "LIS", "ATH", "IST", "TLV", "JED", "RUH", "AUH", "KWI",
  "BOM", "BLR", "KUL", "CGK", "MNL", "TPE", "NRT", "KIX", "SYD", "MEL",
  "BNE", "AKL", "JNB", "CPT", "ADD", "NBO", "CAI", "CMN", "LOS"
]);

const jetSelect = document.querySelector("#jetSelect");
const airportSearch = document.querySelector("#airportSearch");
const airportResults = document.querySelector("#airportResults");
const airportStatus = document.querySelector("#airportStatus");
const customAirportToggle = document.querySelector("#customAirportToggle");
const coordinateGrid = document.querySelector("#coordinateGrid");
const latInput = document.querySelector("#latInput");
const lonInput = document.querySelector("#lonInput");
const mapError = document.querySelector("#mapError");
const panel = document.querySelector(".panel");
const panelToggle = document.querySelector("#panelToggle");
const panelContent = document.querySelector("#panelContent");
const summaryJet = document.querySelector("#summaryJet");
const summaryAirport = document.querySelector("#summaryAirport");

let map;
let mapReady = false;
let airports = prepareFallbackAirports(fallbackAirports);
let selectedAirportIndex = 0;

function init() {
  jets.forEach((jet, index) => {
    const option = document.createElement("option");
    option.value = index;
    option.textContent = jet.name;
    jetSelect.append(option);
  });

  jetSelect.value = "5";
  selectedAirportIndex = findAirportIndexByCode("TEB");
  setCustomInputsFromAirport();
  setSearchInputFromAirport();
  airportStatus.textContent = `${airports.length.toLocaleString()} fallback airports available. Loading full database...`;
  initMap();
  render();
  loadAirportDatabase();
}

function initMap() {
  if (!window.maplibregl) {
    mapError.hidden = false;
    return;
  }

  map = new maplibregl.Map({
    container: "rangeMap",
    style: "https://demotiles.maplibre.org/style.json",
    center: [-55, 35],
    zoom: 1.25,
    minZoom: 0.9,
    maxZoom: 7,
    projection: "globe",
    attributionControl: false
  });
  window.rangeFinderDebug = {
    getMap: () => map,
    getAirports: () => airports
  };

  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "bottom-right");
  map.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-right");

  map.on("load", () => {
    mapReady = true;
    addMapLayers();
    map.resize();
    updateMap();
    requestAnimationFrame(() => {
      map.resize();
      updateMap();
    });
  });

  map.on("error", () => {
    mapError.hidden = false;
  });
}

async function loadAirportDatabase() {
  try {
    const response = await fetch(airportDataUrl);
    if (!response.ok) throw new Error(`Airport database request failed: ${response.status}`);

    const csv = await response.text();
    const parsedAirports = parseAirportCsv(csv);
    if (!parsedAirports.length) throw new Error("Airport database did not contain usable airports.");

    airports = parsedAirports;
    selectedAirportIndex = findAirportIndexByCode("TEB");
    setCustomInputsFromAirport();
    setSearchInputFromAirport();
    airportStatus.textContent = `${airports.length.toLocaleString()} airports loaded: worldwide major airports plus US domestic airports.`;
    render();
  } catch (error) {
    airportStatus.textContent = "Using fallback airport list. Full airport database could not be loaded.";
  }
}

function parseAirportCsv(csv) {
  const rows = parseCsv(csv);
  const headers = rows.shift();
  if (!headers) return [];

  const index = Object.fromEntries(headers.map((header, columnIndex) => [header, columnIndex]));
  const seen = new Set();

  return rows
    .map(row => normalizeAirportRow(row, index))
    .filter(Boolean)
    .filter(airport => {
      const key = `${airport.code}-${airport.lat}-${airport.lon}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => airportSortRank(a) - airportSortRank(b) || a.code.localeCompare(b.code));
}

function normalizeAirportRow(row, index) {
  const type = row[index.type];
  const country = row[index.iso_country];
  const iataCode = row[index.iata_code]?.trim();
  const gpsCode = row[index.gps_code]?.trim();
  const ident = row[index.ident]?.trim();
  const code = firstValue(iataCode, gpsCode, ident);
  const lat = Number(row[index.latitude_deg]);
  const lon = Number(row[index.longitude_deg]);

  if (!code || !Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  if (type === "closed" || type === "heliport" || type === "seaplane_base" || type === "balloonport") return null;

  const isWorldwideMajor = type === "large_airport" || type === "medium_airport";
  const airportName = row[index.name] || "";
  const isUsDomestic = country === "US" && (
    type === "large_airport" ||
    type === "medium_airport" ||
    (type === "small_airport" && iataCode && !isAirstripLikeName(airportName))
  );
  if (!isWorldwideMajor && !isUsDomestic) return null;

  const municipality = row[index.municipality] || "";
  const region = row[index.iso_region] || "";

  return {
    code,
    ident: ident || code,
    name: airportName || code,
    city: municipality || region || country,
    region,
    country,
    type,
    lat,
    lon,
    searchText: `${code} ${ident || ""} ${airportName} ${municipality} ${region} ${country}`.toLowerCase()
  };
}

function isAirstripLikeName(name) {
  return /\b(airstrip|strip|landing strip|private|ranch|farm|glider|ultralight|heliport|seaplane|sky ranch)\b/i.test(name || "");
}

function parseCsv(csv) {
  const rows = [];
  let row = [];
  let value = "";
  let inQuotes = false;

  for (let index = 0; index < csv.length; index += 1) {
    const char = csv[index];
    const next = csv[index + 1];

    if (char === '"' && inQuotes && next === '"') {
      value += '"';
      index += 1;
    } else if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      row.push(value);
      value = "";
    } else if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && next === "\n") index += 1;
      row.push(value);
      if (row.some(cell => cell !== "")) rows.push(row);
      row = [];
      value = "";
    } else {
      value += char;
    }
  }

  row.push(value);
  if (row.some(cell => cell !== "")) rows.push(row);
  return rows;
}

function firstValue(...values) {
  return values.find(value => value && value.trim())?.trim();
}

function airportSortRank(airport) {
  if (airport.type === "large_airport") return 0;
  if (airport.type === "medium_airport") return 1;
  return 2;
}

function prepareFallbackAirports(sourceAirports) {
  return sourceAirports.map(airport => ({
    ...airport,
    ident: airport.ident || airport.code,
    country: airport.country || "",
    region: airport.region || "",
    type: airport.type || "large_airport",
    searchText: `${airport.code} ${airport.ident || ""} ${airport.name} ${airport.city} ${airport.region || ""} ${airport.country || ""}`.toLowerCase()
  }));
}

function toRad(degrees) {
  return degrees * Math.PI / 180;
}

function toDeg(radians) {
  return radians * 180 / Math.PI;
}

function destinationPoint(lat, lon, bearingDeg, distanceNm) {
  const angularDistance = distanceNm / earthRadiusNm;
  const bearing = toRad(bearingDeg);
  const lat1 = toRad(lat);
  const lon1 = toRad(lon);

  const lat2 = Math.asin(
    Math.sin(lat1) * Math.cos(angularDistance) +
    Math.cos(lat1) * Math.sin(angularDistance) * Math.cos(bearing)
  );

  const lon2 = lon1 + Math.atan2(
    Math.sin(bearing) * Math.sin(angularDistance) * Math.cos(lat1),
    Math.cos(angularDistance) - Math.sin(lat1) * Math.sin(lat2)
  );

  return {
    lat: toDeg(lat2),
    lon: ((toDeg(lon2) + 540) % 360) - 180
  };
}

function distanceNm(a, b) {
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * earthRadiusNm * Math.asin(Math.sqrt(h));
}

function addMapLayers() {
  map.addSource("range-fill", { type: "geojson", data: emptyFeatureCollection() });
  map.addSource("range-boundary", { type: "geojson", data: emptyFeatureCollection() });
  map.addSource("airports", { type: "geojson", data: emptyFeatureCollection() });
  map.addSource("origin", { type: "geojson", data: emptyFeatureCollection() });

  map.addLayer({
    id: "range-fill",
    type: "fill",
    source: "range-fill",
    paint: {
      "fill-color": "#4ecdc4",
      "fill-opacity": 0.16,
      "fill-antialias": false
    }
  });

  map.addLayer({
    id: "range-line",
    type: "line",
    source: "range-boundary",
    paint: {
      "line-color": "#00d8ff",
      "line-width": 4,
      "line-opacity": 1
    }
  });

  addAirportPointLayer("airport-points-hub", ["==", ["get", "tier"], 0], 0, 3.8, 0.78);
  addAirportPointLayer("airport-points-large", ["==", ["get", "tier"], 1], 2.7, 3.5, 0.72);
  addAirportPointLayer("airport-points-medium", ["==", ["get", "tier"], 2], 4.7, 3.2, 0.7);
  addAirportPointLayer("airport-points-small", ["==", ["get", "tier"], 3], 6.8, 3, 0.66);

  addAirportLabelLayer("airport-labels-hub", ["==", ["get", "tier"], 0], 1.8, 0.82);
  addAirportLabelLayer("airport-labels-large", ["==", ["get", "tier"], 1], 3.6, 0.78);
  addAirportLabelLayer("airport-labels-medium", ["==", ["get", "tier"], 2], 5.4, 0.74);
  addAirportLabelLayer("airport-labels-small", ["==", ["get", "tier"], 3], 7.6, 0.7);

  map.addLayer({
    id: "origin-point",
    type: "circle",
    source: "origin",
    paint: {
      "circle-radius": 8,
      "circle-color": "#f4b04c",
      "circle-stroke-color": "#081116",
      "circle-stroke-width": 3
    }
  });

  map.addLayer({
    id: "origin-label",
    type: "symbol",
    source: "origin",
    layout: {
      "text-field": ["get", "code"],
      "text-size": 13,
      "text-font": ["Noto Sans Bold"],
      "text-offset": [1, 0],
      "text-anchor": "left"
    },
    paint: {
      "text-color": "#f4b04c",
      "text-halo-color": "#081116",
      "text-halo-width": 1.8
    }
  });
}

function addAirportPointLayer(id, filter, minzoom, radius, opacity, color = "#eef7f9") {
  map.addLayer({
    id,
    type: "circle",
    source: "airports",
    minzoom,
    filter,
    paint: {
      "circle-radius": ["case", ["get", "reachable"], radius + 1.2, radius],
      "circle-color": ["case", ["get", "reachable"], "#4ecdc4", color],
      "circle-opacity": ["case", ["get", "reachable"], 0.95, opacity],
      "circle-stroke-color": "#081116",
      "circle-stroke-width": 1.5
    }
  });
}

function addAirportLabelLayer(id, filter, minzoom, opacity, color = "#eef7f9") {
  map.addLayer({
    id,
    type: "symbol",
    source: "airports",
    minzoom,
    filter,
    layout: {
      "text-field": ["get", "code"],
      "text-size": 11,
      "text-font": ["Noto Sans Bold"],
      "text-offset": [0.8, -0.8],
      "text-anchor": "left",
      "text-allow-overlap": false
    },
    paint: {
      "text-color": ["case", ["get", "reachable"], "#4ecdc4", color],
      "text-halo-color": "#081116",
      "text-halo-width": 1.5,
      "text-opacity": ["case", ["get", "reachable"], 0.95, opacity]
    }
  });
}

function buildCoverageFillFeatures(origin, rangeNm) {
  const features = [];
  const reachesNorthPole = canReachPole(origin, rangeNm, 90);
  const reachesSouthPole = canReachPole(origin, rangeNm, -90);

  if (!reachesNorthPole && !reachesSouthPole) {
    features.push(buildRangePolygonFeature(origin, rangeNm));
  }

  if (reachesNorthPole) {
    features.push(buildPolarCapFeature(origin, rangeNm, "north"));
  }

  if (reachesSouthPole) {
    features.push(buildPolarCapFeature(origin, rangeNm, "south"));
  }

  return {
    type: "FeatureCollection",
    features
  };
}

function buildRangePolygonFeature(origin, rangeNm) {
  const ring = [];
  for (let bearing = 0; bearing < 360; bearing += 2) {
    const point = destinationPoint(origin.lat, origin.lon, bearing, rangeNm);
    ring.push([point.lon, point.lat]);
  }
  ring.push(ring[0]);

  return {
    type: "Feature",
    properties: { rangeNm, part: "main" },
    geometry: {
      type: "Polygon",
      coordinates: [ring]
    }
  };
}

function canReachPole(origin, rangeNm, poleLat) {
  return distanceNm(origin, { lat: poleLat, lon: origin.lon }) <= rangeNm;
}

function buildPolarCapFeature(origin, rangeNm, pole) {
  const isNorth = pole === "north";
  const poleLat = isNorth ? 90 : -90;
  const longitudes = [];
  const boundary = [];

  for (let lon = -180; lon <= 180; lon += 2) {
    longitudes.push(lon);
    boundary.push([lon, findPolarBoundaryLat(origin, rangeNm, lon, isNorth)]);
  }

  const ring = isNorth
    ? [[-180, poleLat], [180, poleLat], ...boundary.reverse(), [-180, poleLat]]
    : [[-180, poleLat], [180, poleLat], ...boundary.reverse(), [-180, poleLat]];

  return {
    type: "Feature",
    properties: { rangeNm, part: pole },
    geometry: {
      type: "Polygon",
      coordinates: [ring]
    }
  };
}

function findPolarBoundaryLat(origin, rangeNm, lon, isNorth) {
  let low = -90;
  let high = 90;

  for (let index = 0; index < 24; index += 1) {
    const mid = (low + high) / 2;
    const inside = distanceNm(origin, { lat: mid, lon }) <= rangeNm;

    if (isNorth) {
      if (inside) high = mid;
      else low = mid;
    } else if (inside) {
      low = mid;
    } else {
      high = mid;
    }
  }

  return isNorth ? high : low;
}

function airportTier(airport) {
  if (globalHubCodes.has(airport.code)) return 0;
  if (airport.type === "large_airport") return 1;
  if (airport.type === "medium_airport") return 2;
  return 3;
}

function buildBoundaryFeature(origin, rangeNm) {
  return splitAntimeridianSegments(buildBoundaryCoordinates(origin, rangeNm, 2))
    .map((coordinates, index) => ({
      type: "Feature",
      properties: { rangeNm, segment: index },
      geometry: {
        type: "LineString",
        coordinates
      }
    }));
}

function buildBoundaryCoordinates(origin, rangeNm, stepDegrees) {
  const coordinates = [];
  let anchorLon = origin.lon;

  for (let bearing = 0; bearing <= 360; bearing += stepDegrees) {
    const point = destinationPoint(origin.lat, origin.lon, bearing, rangeNm);
    const lon = unwrapLon(point.lon, anchorLon);
    coordinates.push([lon, point.lat]);
    anchorLon = lon;
  }

  return coordinates;
}

function splitAntimeridianSegments(coordinates) {
  const segments = [];
  let segment = [];
  let previousRaw;
  let previousNormalized;

  coordinates.forEach((coord, index) => {
    const normalized = [normalizeLon(coord[0]), coord[1]];

    if (index > 0 && Math.abs(normalized[0] - previousNormalized[0]) > 180) {
      const crossingLon = coord[0] > previousRaw[0] ? 180 : -180;
      const wrappedCrossingLon = crossingLon === 180 ? -180 : 180;
      const t = (crossingLon - previousRaw[0]) / (coord[0] - previousRaw[0]);
      const crossingLat = previousRaw[1] + (coord[1] - previousRaw[1]) * t;

      segment.push([crossingLon, crossingLat]);
      if (segment.length > 1) segments.push(segment);
      segment = [[wrappedCrossingLon, crossingLat]];
    }

    segment.push(normalized);
    previousRaw = coord;
    previousNormalized = normalized;
  });

  if (segment.length > 1) segments.push(segment);
  return segments;
}

function unwrapLon(lon, anchorLon) {
  let adjusted = lon;
  while (adjusted - anchorLon > 180) adjusted -= 360;
  while (adjusted - anchorLon < -180) adjusted += 360;
  return adjusted;
}

function normalizeLon(lon) {
  return ((lon + 540) % 360) - 180;
}

function getOrigin() {
  if (customAirportToggle.checked) {
    return {
      code: "CUSTOM",
      name: "Custom point",
      city: `${Number(latInput.value).toFixed(4)}, ${Number(lonInput.value).toFixed(4)}`,
      lat: clamp(Number(latInput.value), -90, 90),
      lon: clamp(Number(lonInput.value), -180, 180)
    };
  }
  return airports[selectedAirportIndex] || airports[0];
}

function clamp(value, min, max) {
  if (Number.isNaN(value)) return 0;
  return Math.max(min, Math.min(max, value));
}

function render() {
  const jet = jets[Number(jetSelect.value)];
  const origin = getOrigin();
  const reachableAirports = airports
    .map(airport => ({ ...airport, distance: distanceNm(origin, airport) }))
    .filter(airport => airport.code !== origin.code && airport.distance <= jet.rangeNm)
    .sort((a, b) => a.distance - b.distance);

  document.querySelector("#rangeNm").textContent = `${jet.rangeNm.toLocaleString()} nm`;
  document.querySelector("#seats").textContent = jet.seats;
  document.querySelector("#cruise").textContent = `${jet.cruiseKt} kt`;
  document.querySelector("#originName").textContent = `${origin.code} - ${origin.name}`;
  document.querySelector("#coverageText").textContent = `${jet.rangeNm.toLocaleString()} nautical miles`;
  document.querySelector("#mapTitle").textContent = `${jet.name} from ${origin.code}`;
  updateCollapsedSummary(jet, origin);

  updateMap(jet, origin, reachableAirports);
  renderReachableList(reachableAirports);
}

function updateCollapsedSummary(jet, origin) {
  summaryJet.textContent = jet.name;
  summaryAirport.textContent = `${origin.code} ${origin.city || origin.name}`;
}

function updateMap(selectedJet, selectedOrigin, reachableAirports) {
  if (!mapReady) return;

  const jet = selectedJet || jets[Number(jetSelect.value)];
  const origin = selectedOrigin || getOrigin();
  const reachableCodes = new Set((reachableAirports || []).map(airport => airport.code));

  map.getSource("range-fill").setData(buildCoverageFillFeatures(origin, jet.rangeNm));
  map.getSource("range-boundary").setData({
    type: "FeatureCollection",
    features: buildBoundaryFeature(origin, jet.rangeNm)
  });

  map.getSource("airports").setData({
    type: "FeatureCollection",
    features: airports.map(airport => ({
      type: "Feature",
      properties: {
        code: airport.code,
        name: airport.name,
        city: airport.city,
        reachable: reachableCodes.has(airport.code),
        tier: airportTier(airport)
      },
      geometry: {
        type: "Point",
        coordinates: [airport.lon, airport.lat]
      }
    }))
  });

  map.getSource("origin").setData({
    type: "FeatureCollection",
    features: [{
      type: "Feature",
      properties: {
        code: origin.code,
        name: origin.name
      },
      geometry: {
        type: "Point",
        coordinates: [origin.lon, origin.lat]
      }
    }]
  });

  map.easeTo({
    center: [origin.lon, origin.lat],
    zoom: getRangeZoom(jet.rangeNm),
    pitch: 0,
    bearing: 0,
    duration: 700
  });
}

function getRangeZoom(rangeNm) {
  if (rangeNm >= 7000) return 1.15;
  if (rangeNm >= 5000) return 1.55;
  if (rangeNm >= 3500) return 2;
  if (rangeNm >= 2500) return 2.35;
  return 2.75;
}

function renderReachableList(reachableAirports) {
  const list = document.querySelector("#reachableList");
  const rows = reachableAirports.slice(0, 8).map(airport => {
    const li = document.createElement("li");
    const name = document.createElement("span");
    const distance = document.createElement("span");
    name.textContent = `${airport.code} ${airport.city}`;
    distance.textContent = `${Math.round(airport.distance).toLocaleString()} nm`;
    li.append(name, distance);
    return li;
  });

  if (!rows.length) {
    const li = document.createElement("li");
    li.textContent = "No sample airports are inside this range.";
    rows.push(li);
  }

  list.replaceChildren(...rows);
}

function updateAirportResults() {
  if (customAirportToggle.checked) {
    airportResults.hidden = true;
    return;
  }

  const query = airportSearch.value.trim().toLowerCase();
  const matches = searchAirports(query);

  airportResults.replaceChildren(...matches.map(airport => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "airport-result";
    button.innerHTML = `
      <span>
        <strong>${escapeHtml(airport.code)}</strong>
        ${escapeHtml(airport.name)}
      </span>
      <small>${escapeHtml(formatAirportMeta(airport))}</small>
    `;
    button.addEventListener("click", () => selectAirport(airport));
    return button;
  }));

  airportResults.hidden = !matches.length;
}

function searchAirports(query) {
  if (!query) {
    return airports.slice(0, 12);
  }

  const terms = query.split(/\s+/).filter(Boolean);
  return airports
    .filter(airport => terms.every(term => airport.searchText.includes(term)))
    .sort((a, b) => scoreAirportMatch(a, query) - scoreAirportMatch(b, query))
    .slice(0, 25);
}

function scoreAirportMatch(airport, query) {
  const normalizedCode = airport.code.toLowerCase();
  const normalizedIdent = (airport.ident || "").toLowerCase();
  let score = airportSortRank(airport) * 100;

  if (normalizedCode === query) score -= 80;
  else if (normalizedCode.startsWith(query)) score -= 60;
  if (normalizedIdent === query) score -= 50;
  if (airport.name.toLowerCase().startsWith(query)) score -= 25;
  if (airport.city.toLowerCase().startsWith(query)) score -= 20;

  return score;
}

function selectAirport(airport) {
  const nextIndex = airports.indexOf(airport);
  if (nextIndex === -1) return;

  selectedAirportIndex = nextIndex;
  setCustomInputsFromAirport();
  setSearchInputFromAirport();
  airportResults.hidden = true;
  render();
}

function setSearchInputFromAirport() {
  const airport = airports[selectedAirportIndex] || airports[0];
  airportSearch.value = `${airport.code} - ${airport.name}, ${airport.city}`;
}

function formatAirportMeta(airport) {
  const country = airport.country === "US" && airport.region ? airport.region.replace("US-", "") : airport.country;
  return [airport.city, country, airport.ident].filter(Boolean).join(" · ");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  }[char]));
}

function findAirportIndexByCode(code) {
  const index = airports.findIndex(airport => airport.code === code || airport.ident === code);
  return index === -1 ? 0 : index;
}

function emptyFeatureCollection() {
  return {
    type: "FeatureCollection",
    features: []
  };
}

function setCustomInputsFromAirport() {
  const airport = airports[selectedAirportIndex] || airports[0];
  latInput.value = airport.lat;
  lonInput.value = airport.lon;
}

jetSelect.addEventListener("change", render);
airportSearch.addEventListener("input", updateAirportResults);
airportSearch.addEventListener("focus", updateAirportResults);
airportSearch.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    const firstResult = airportResults.querySelector(".airport-result");
    if (firstResult) {
      event.preventDefault();
      firstResult.click();
    }
  }

  if (event.key === "Escape") {
    airportResults.hidden = true;
    setSearchInputFromAirport();
  }
});
customAirportToggle.addEventListener("change", () => {
  coordinateGrid.hidden = !customAirportToggle.checked;
  airportSearch.disabled = customAirportToggle.checked;
  airportResults.hidden = true;
  render();
});
latInput.addEventListener("input", render);
lonInput.addEventListener("input", render);
document.addEventListener("click", event => {
  if (!event.target.closest(".search-box")) {
    airportResults.hidden = true;
  }
});
panelToggle.addEventListener("click", () => {
  const isCollapsed = panel.classList.toggle("is-collapsed");
  panelToggle.setAttribute("aria-expanded", String(!isCollapsed));
  panelToggle.innerHTML = isCollapsed
    ? '<span class="icon" aria-hidden="true">+</span> Expand'
    : '<span class="icon" aria-hidden="true">−</span> Collapse';
  panelContent.hidden = isCollapsed;
  requestAnimationFrame(() => {
    if (map) map.resize();
  });
});

init();
