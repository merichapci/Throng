// Embodiment (simulated): senses, interoception, attention and sensory
// learning, all derived from actual world state and all local. Tommy
// perceives only what is within range; his body state feeds back into
// mood, drives and choices. This simulates a felt body — it is not a
// claim of real sensation or consciousness. No extra cloud calls.
import { recordInnerEpisode, originalOwnThought } from "./consciousness.js?v=195";
import { seasonForDate, pickSeasonalWeather } from "./ecosystem.js?v=195";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const finite = (v, fallback) => Number.isFinite(v) ? v : fallback;
const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const str = (v, f = "") => typeof v === "string" && v ? v : f;
const short = (s, n = 140) => {
  const t = String(s ?? "").replace(/\s+/g, " ").trim();
  return t.length <= n ? t : t.slice(0, n - 1).trimEnd() + "…";
};
const DAY_LENGTH = 600; // legacy fallback only; v134 sky follows real local time
export const REAL_WORLD_KEY = "throng-real-world-v1";
const WEATHERS = ["clear", "breeze", "drizzle", "rain", "snow", "storm"];
// Weather refreshes every ~15 minutes. A reading older than that is
// labelled with its age; past 45 minutes it is stale "cached" weather,
// never claimed as real local weather, and seasonal weather may then
// be substituted — labelled seasonal, not real.
export const WEATHER_STALE_LABEL_MS = 17 * 60 * 1000; // just past the ~15-min refresh
export const WEATHER_LIVE_MAX_MS = 45 * 60 * 1000;
export function weatherAgeMs(e, now = Date.now()) {
  const at = finite(e?.weatherUpdatedAt, 0);
  return at > 0 ? Math.max(0, now - at) : Infinity;
}
export function weatherFreshness(e, now = Date.now()) {
  const ageMs = weatherAgeMs(e, now);
  if (e?.weatherSource === "live" && ageMs <= WEATHER_LIVE_MAX_MS)
    return { kind: ageMs > WEATHER_STALE_LABEL_MS ? "live-stale" : "live", ageMs };
  if (e?.weatherSource === "live" || e?.weatherSource === "cached")
    return { kind: "cached", ageMs };
  return { kind: "seasonal", ageMs };
}
function weatherAgeLabel(ageMs) {
  if (!Number.isFinite(ageMs)) return "an unknown time ago";
  const minutes = Math.max(1, Math.round(ageMs / 60000));
  return minutes === 1 ? "1 minute ago" : `${minutes} minutes ago`;
}

/* ------------------------------------------------------------ environment
   A gentle living sky: day/night phase, changing weather, wind and
   temperature. Stored on the world so it persists and migrates additively. */
export function ensureEnvironment(w) {
  if (!w || typeof w !== "object") return null;
  if (!isObj(w.environment)) w.environment = {};
  const e = w.environment;
  if (!WEATHERS.includes(e.weather)) e.weather = "clear";
  // Start migrated worlds in soft morning light, never sudden midnight.
  e.phase = finite(e.phase, 0.34);
  e.phase = ((e.phase % 1) + 1) % 1;
  e.weatherTimer = clamp(finite(e.weatherTimer, 120 + Math.random() * 120), 0, 3600);
  e.wind = clamp(finite(e.wind, 0.25), 0, 1);
  e.temperature = clamp(finite(e.temperature, 16), -15, 40);
  e.season = seasonForDate().name;
  e.light = lightForPhase(e.phase, e.season);
  e.changedAt = finite(e.changedAt, -1);
  e.realSynced = e.realSynced !== false;
  e.weatherSource = ["live","seasonal","cached"].includes(e.weatherSource) ? e.weatherSource : "seasonal";
  e.weatherCode = clamp(Math.round(finite(e.weatherCode, -1)), -1, 99);
  e.apparentTemperature = clamp(finite(e.apparentTemperature, e.temperature), -30, 50);
  e.humidity = clamp(finite(e.humidity, 60), 0, 100);
  e.precipitation = clamp(finite(e.precipitation, 0), 0, 100);
  e.cloudCover = clamp(finite(e.cloudCover, e.weather === "clear" ? 10 : 70), 0, 100);
  e.windKmh = clamp(finite(e.windKmh, e.wind * 40), 0, 200);
  e.windGustKmh = clamp(finite(e.windGustKmh, e.windKmh), 0, 250);
  e.sunriseMinutes = clamp(finite(e.sunriseMinutes, 480), 0, 1439);
  e.sunsetMinutes = clamp(finite(e.sunsetMinutes, 960), 0, 1439);
  e.moonIllumination = clamp(finite(e.moonIllumination, 0.5), 0, 1);
  e.moonPhase = clamp(finite(e.moonPhase, 0.5), 0, 1);
  e.moonName = typeof e.moonName === "string" ? e.moonName.slice(0, 32) : "moon";
  // v142: real sun/moon position for the caretaker's actual place.
  // Only derived sky values are stored — never coordinates.
  e.sunAltitude = clamp(finite(e.sunAltitude, -90), -90, 90);
  e.sunAzimuth = clamp(finite(e.sunAzimuth, 180), 0, 360);
  e.sunVisible = !!e.sunVisible;
  e.moonAltitude = clamp(finite(e.moonAltitude, -90), -90, 90);
  e.moonAzimuth = clamp(finite(e.moonAzimuth, 180), 0, 360);
  e.moonVisible = !!e.moonVisible;
  e.moonriseLabel = typeof e.moonriseLabel === "string" ? e.moonriseLabel.slice(0, 24) : "";
  e.moonsetLabel = typeof e.moonsetLabel === "string" ? e.moonsetLabel.slice(0, 24) : "";
  e.nextMoonriseLabel = typeof e.nextMoonriseLabel === "string" ? e.nextMoonriseLabel.slice(0, 24) : "";
  e.nextMoonsetLabel = typeof e.nextMoonsetLabel === "string" ? e.nextMoonsetLabel.slice(0, 24) : "";
  e.skySource = ["location", "timezone-approx"].includes(e.skySource) ? e.skySource : "timezone-approx";
  e.skyApproximate = e.skySource !== "location";
  e.skyLatitudeSign = finite(e.skyLatitudeSign, 1) < 0 ? -1 : 1;
  e.phaseLabel = ["night", "dawn", "daytime", "dusk", "evening"].includes(e.phaseLabel) ? e.phaseLabel : "";
  e.realTimeLabel = typeof e.realTimeLabel === "string" ? e.realTimeLabel.slice(0, 16) : "";
  e.realDateLabel = typeof e.realDateLabel === "string" ? e.realDateLabel.slice(0, 40) : "";
  e.timezone = typeof e.timezone === "string" ? e.timezone.slice(0, 64) : "";
  e.weatherUpdatedAt = clamp(finite(e.weatherUpdatedAt, 0), 0, 4102444800000);
  e.locationGranted = !!e.locationGranted;
  // A restored/old "live" reading past its freshness window is cached
  // weather now — it must not keep claiming to be real local weather.
  if (e.weatherSource === "live" && weatherAgeMs(e) > WEATHER_LIVE_MAX_MS)
    e.weatherSource = "cached";
  return e;
}
export function lightForPhase(phase, seasonName = null) {
  // Seasonal day length: winter days are short, summer days long.
  const dayLength = { winter: 0.62, spring: 1.0, summer: 1.3, autumn: 0.85 }[seasonName] ?? 1;
  const centred = (((phase - 0.45) % 1) + 1.5) % 1 - 0.5; // 0 at midday
  const halfDay = 0.25 * dayLength;
  if (Math.abs(centred) >= halfDay) return 0.04;
  return clamp(0.08 + 0.92 * Math.cos((centred / halfDay) * Math.PI / 2), 0, 1);
}
export function phaseName(phase) {
  if (phase < 0.2 || phase >= 0.86) return "night";
  if (phase < 0.32) return "dawn";
  if (phase < 0.62) return "daytime";
  if (phase < 0.8) return "dusk";
  return "evening";
}

/* ------------------------------------------------------------ real world (v136, sky v142)
   Tommy's sky follows the caretaker's real local date/time, season,
   weather and — since v142 — the real sun and moon for wherever the
   caretaker actually is: altitude/azimuth from device geolocation
   (the same permission as weather), so each body is drawn only while
   it is truly above that horizon, in its real place across the sky.
   Without location permission an honest approximate sky from the
   device timezone is used and labelled approximate. Precise
   coordinates are never stored in Tommy's world/cloud save; only
   rounded coordinates stay locally on-device for refresh. */
const rad = (d) => d * Math.PI / 180;
const deg = (r) => r * 180 / Math.PI;
const norm360 = (d) => ((d % 360) + 360) % 360;
let realWorldTimer = null, realWorldCoords = null, realWorldStarted = false;
let lastWeatherFetchAt = 0;
// The LIVE world weather writes go to. Manual Sync restore and new
// life replace the world object; startRealWorldSync retargets this so
// refreshes never keep writing to the replaced (old) world.
let realWorldTarget = null, realWorldOnUpdate = () => {};
let realWorldFetchWeather = null;
let lastRealWeather = null; // { data, at } last successful reading

const TIMEZONE_SKY = {
  "Europe/London": [51.51, -0.13], "Europe/Dublin": [53.35, -6.26],
  "Europe/Paris": [48.86, 2.35], "Europe/Berlin": [52.52, 13.41],
  "Europe/Madrid": [40.42, -3.70], "Europe/Rome": [41.90, 12.50],
  "Europe/Amsterdam": [52.37, 4.90], "Europe/Brussels": [50.85, 4.35],
  "Europe/Zurich": [47.38, 8.54], "Europe/Vienna": [48.21, 16.37],
  "Europe/Stockholm": [59.33, 18.07], "Europe/Oslo": [59.91, 10.75],
  "Europe/Copenhagen": [55.68, 12.57], "Europe/Helsinki": [60.17, 24.94],
  "Europe/Warsaw": [52.23, 21.01], "Europe/Prague": [50.08, 14.42],
  "Europe/Athens": [37.98, 23.73], "Europe/Lisbon": [38.72, -9.14],
  "Europe/Istanbul": [41.01, 28.98], "Europe/Moscow": [55.76, 37.62],
  "America/New_York": [40.71, -74.01], "America/Toronto": [43.65, -79.38],
  "America/Chicago": [41.88, -87.63], "America/Denver": [39.74, -104.99],
  "America/Phoenix": [33.45, -112.07], "America/Los_Angeles": [34.05, -118.24],
  "America/Vancouver": [49.28, -123.12], "America/Anchorage": [61.22, -149.90],
  "Pacific/Honolulu": [21.31, -157.86], "America/Mexico_City": [19.43, -99.13],
  "America/Bogota": [4.71, -74.07], "America/Lima": [-12.05, -77.04],
  "America/Santiago": [-33.45, -70.67], "America/Sao_Paulo": [-23.55, -46.63],
  "America/Argentina/Buenos_Aires": [-34.60, -58.38],
  "Africa/Cairo": [30.04, 31.24], "Africa/Lagos": [6.52, 3.37],
  "Africa/Johannesburg": [-26.20, 28.05], "Africa/Nairobi": [-1.29, 36.82],
  "Asia/Dubai": [25.20, 55.27], "Asia/Karachi": [24.86, 67.00],
  "Asia/Kolkata": [22.57, 88.36], "Asia/Dhaka": [23.81, 90.41],
  "Asia/Bangkok": [13.76, 100.50], "Asia/Singapore": [1.35, 103.82],
  "Asia/Hong_Kong": [22.32, 114.17], "Asia/Shanghai": [31.23, 121.47],
  "Asia/Taipei": [25.03, 121.57], "Asia/Seoul": [37.57, 126.98],
  "Asia/Tokyo": [35.68, 139.69], "Asia/Jakarta": [-6.21, 106.85],
  "Australia/Perth": [-31.95, 115.86], "Australia/Adelaide": [-34.93, 138.60],
  "Australia/Brisbane": [-27.47, 153.03], "Australia/Sydney": [-33.87, 151.21],
  "Australia/Melbourne": [-37.81, 144.96], "Pacific/Auckland": [-36.85, 174.76],
};
function timezoneSkyCoords(now) {
  let tz = "";
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch { tz = ""; }
  const known = TIMEZONE_SKY[tz];
  if (known) return { lat: known[0], lon: known[1], source: "timezone-approx", approximate: true, timezone: tz };
  // Unknown zone: longitude from the UTC offset, a temperate latitude
  // guess by region. Honest approximation until location is allowed.
  const lon = clamp(-now.getTimezoneOffset() / 4, -180, 180);
  const lat = /^(Australia|Pacific\/Auckland|America\/(Santiago|Sao_Paulo|Argentina|Lima))/.test(tz) ? -35
    : /^(Asia|Africa)\//.test(tz) ? 25 : 45;
  return { lat, lon, source: "timezone-approx", approximate: true, timezone: tz };
}
function cachedSkyCoords() {
  try {
    if (typeof localStorage === "undefined") return null;
    const v = JSON.parse(localStorage.getItem(REAL_WORLD_KEY) || "null");
    if (!v || !Number.isFinite(v.lat) || !Number.isFinite(v.lon)) return null;
    // A stale cached place must not follow the caretaker after travel.
    if (Number.isFinite(v.at) && Date.now() - v.at > 24 * 3600 * 1000) return null;
    return { lat: v.lat, lon: v.lon, source: "location", approximate: false };
  } catch { return null; }
}
function resolveSkyCoords(coords, now) {
  if (coords && Number.isFinite(coords.lat) && Number.isFinite(coords.lon))
    return { lat: clamp(coords.lat, -90, 90), lon: clamp(coords.lon, -180, 180), source: "location", approximate: false };
  if (realWorldCoords) return { ...realWorldCoords, source: "location", approximate: false };
  return cachedSkyCoords() || timezoneSkyCoords(now);
}

/* Low-precision Meeus/NOAA astronomy: positions good to a fraction of
   a degree, rise/set to a couple of minutes — plenty for a living sky,
   and verified against London 2026-12-28 (sunrise 08:06, sunset
   15:58, moonset 10:43, moonrise 22:07). */
function julianDay(date) { return date.getTime() / 86400000 + 2440587.5; }
function gmstDegrees(date) {
  const jd = julianDay(date), t = (jd - 2451545) / 36525;
  return norm360(280.46061837 + 360.98564736629 * (jd - 2451545)
    + 0.000387933 * t * t - t * t * t / 38710000);
}
function sunRaDec(date) {
  const n = julianDay(date) - 2451545;
  const meanLon = norm360(280.460 + 0.9856474 * n);
  const anomaly = norm360(357.528 + 0.9856003 * n);
  const lon = norm360(meanLon + 1.915 * Math.sin(rad(anomaly)) + 0.020 * Math.sin(rad(2 * anomaly)));
  const eps = 23.439 - 0.0000004 * n;
  return {
    ra: norm360(deg(Math.atan2(Math.cos(rad(eps)) * Math.sin(rad(lon)), Math.cos(rad(lon))))),
    dec: deg(Math.asin(Math.sin(rad(eps)) * Math.sin(rad(lon)))),
    lon,
  };
}
function moonRaDec(date) {
  const jd = julianDay(date), t = (jd - 2451545) / 36525;
  const meanLon = norm360(218.3164477 + 481267.88123421 * t);
  const elongation = norm360(297.8501921 + 445267.1114034 * t);
  const sunAnomaly = norm360(357.5291092 + 35999.0502909 * t);
  const moonAnomaly = norm360(134.9633964 + 477198.8675055 * t);
  const argLat = norm360(93.2720950 + 483202.0175233 * t);
  const lon = norm360(meanLon
    + 6.289 * Math.sin(rad(moonAnomaly))
    + 1.274 * Math.sin(rad(2 * elongation - moonAnomaly))
    + 0.658 * Math.sin(rad(2 * elongation))
    + 0.214 * Math.sin(rad(2 * moonAnomaly))
    - 0.186 * Math.sin(rad(sunAnomaly))
    - 0.114 * Math.sin(rad(2 * argLat)));
  const lat = 5.128 * Math.sin(rad(argLat))
    + 0.281 * Math.sin(rad(moonAnomaly + argLat))
    + 0.278 * Math.sin(rad(moonAnomaly - argLat))
    + 0.173 * Math.sin(rad(2 * elongation - argLat));
  const distanceKm = 385001
    - 20905 * Math.cos(rad(moonAnomaly))
    - 3699 * Math.cos(rad(2 * elongation - moonAnomaly))
    - 2956 * Math.cos(rad(2 * elongation))
    - 570 * Math.cos(rad(2 * moonAnomaly));
  const eps = 23.4392911 - 0.0000004 * (jd - 2451545);
  return {
    ra: norm360(deg(Math.atan2(
      Math.sin(rad(lon)) * Math.cos(rad(eps)) - Math.tan(rad(lat)) * Math.sin(rad(eps)),
      Math.cos(rad(lon))))),
    dec: deg(Math.asin(
      Math.sin(rad(lat)) * Math.cos(rad(eps))
      + Math.cos(rad(lat)) * Math.sin(rad(eps)) * Math.sin(rad(lon)))),
    lon, distanceKm,
  };
}
function altitudeAzimuth(ra, dec, date, lat, lon) {
  let hourAngle = norm360(gmstDegrees(date) + lon - ra);
  if (hourAngle > 180) hourAngle -= 360;
  const altitude = deg(Math.asin(clamp(
    Math.sin(rad(dec)) * Math.sin(rad(lat))
    + Math.cos(rad(dec)) * Math.cos(rad(lat)) * Math.cos(rad(hourAngle)), -1, 1)));
  const azimuth = norm360(deg(Math.atan2(
    Math.sin(rad(hourAngle)),
    Math.cos(rad(hourAngle)) * Math.sin(rad(lat)) - Math.tan(rad(dec)) * Math.cos(rad(lat)))) + 180);
  return { altitude, azimuth };
}
const MOON_NAMES = ["new moon", "waxing crescent", "first quarter", "waxing gibbous",
  "full moon", "waning gibbous", "last quarter", "waning crescent"];
export function celestialPosition(date = new Date(), lat = 51.51, lon = -0.13) {
  const sun = sunRaDec(date), moon = moonRaDec(date);
  const sunPos = altitudeAzimuth(sun.ra, sun.dec, date, lat, lon);
  const moonGeo = altitudeAzimuth(moon.ra, moon.dec, date, lat, lon);
  // Topocentric parallax pulls the nearby moon down toward the horizon.
  const parallax = deg(Math.asin(6378.14 / moon.distanceKm));
  const moonAltitude = moonGeo.altitude - parallax * Math.cos(rad(moonGeo.altitude));
  const phase = norm360(moon.lon - sun.lon) / 360;
  const cosElongation = clamp(
    Math.sin(rad(sun.dec)) * Math.sin(rad(moon.dec))
    + Math.cos(rad(sun.dec)) * Math.cos(rad(moon.dec)) * Math.cos(rad(sun.ra - moon.ra)), -1, 1);
  const illumination = clamp((1 - cosElongation) / 2, 0, 1);
  return {
    sun: { ...sunPos, visible: sunPos.altitude > -0.833 },
    moon: {
      altitude: moonAltitude, azimuth: moonGeo.azimuth,
      visible: moonAltitude > -0.833, phase, illumination,
      name: MOON_NAMES[Math.floor(((phase + 1 / 16) % 1) * 8)],
      distanceKm: moon.distanceKm,
    },
  };
}
export function moonForDate(date = new Date()) {
  const moon = celestialPosition(date, 51.51, -0.13).moon;
  return { phase: moon.phase, illumination: moon.illumination, name: moon.name };
}
const skyEventCache = new Map();
function skyEvents(now, lat, lon) {
  const key = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}|${lat.toFixed(2)}|${lon.toFixed(2)}`;
  if (skyEventCache.has(key)) return skyEventCache.get(key);
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const start = midnight.getTime() - 36 * 3600 * 1000;
  const end = midnight.getTime() + 60 * 3600 * 1000;
  const step = 10 * 60 * 1000, horizon = -0.833;
  const events = { sunrise: null, sunset: null, moonrise: null, moonset: null,
    nextMoonrise: null, nextMoonset: null, lastMoonrise: null, lastMoonset: null };
  const altitudeAt = (body, time) => celestialPosition(new Date(time), lat, lon)[body].altitude;
  for (const body of ["sun", "moon"]) {
    let prevTime = start, prevAlt = altitudeAt(body, start);
    for (let time = start + step; time <= end; time += step) {
      const alt = altitudeAt(body, time);
      if ((prevAlt - horizon) * (alt - horizon) < 0) {
        let lo = prevTime, hi = time;
        for (let i = 0; i < 24; i++) {
          const mid = (lo + hi) / 2;
          if ((altitudeAt(body, mid) - horizon) * (prevAlt - horizon) <= 0) hi = mid; else lo = mid;
        }
        const at = new Date((lo + hi) / 2);
        const rising = alt > prevAlt;
        const sameDay = at.getFullYear() === now.getFullYear()
          && at.getMonth() === now.getMonth() && at.getDate() === now.getDate();
        if (body === "sun") {
          if (sameDay && rising && !events.sunrise) events.sunrise = at;
          if (sameDay && !rising && !events.sunset) events.sunset = at;
        } else if (rising) {
          if (sameDay && !events.moonrise) events.moonrise = at;
          if (at <= now) events.lastMoonrise = at;
          if (at > now && !events.nextMoonrise) events.nextMoonrise = at;
        } else {
          if (sameDay && !events.moonset) events.moonset = at;
          if (at <= now) events.lastMoonset = at;
          if (at > now && !events.nextMoonset) events.nextMoonset = at;
        }
      }
      prevTime = time; prevAlt = alt;
    }
  }
  if (skyEventCache.size > 8) skyEventCache.clear();
  skyEventCache.set(key, events);
  return events;
}
function compassName(azimuth) {
  const names = ["north", "north-northeast", "northeast", "east-northeast", "east",
    "east-southeast", "southeast", "south-southeast", "south", "south-southwest",
    "southwest", "west-southwest", "west", "west-northwest", "northwest", "north-northwest"];
  return names[Math.round(norm360(azimuth) / 22.5) % 16];
}
function eventLabel(date, now) {
  if (!date) return "";
  const hhmm = `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
  const day = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diff = Math.round((day(date) - day(now)) / 86400000);
  return hhmm + (diff === 0 ? " today" : diff === 1 ? " tomorrow" : diff === -1 ? " yesterday" : "");
}
export function realPhaseName(minutes, sunrise, sunset) {
  if (sunrise == null || sunset == null) return minutes < 360 || minutes >= 1200 ? "night" : minutes < 540 ? "dawn" : minutes < 1020 ? "daytime" : "dusk";
  if (minutes < sunrise - 45 || minutes >= sunset + 45) return "night";
  if (minutes < sunrise + 60) return "dawn";
  if (minutes < sunset - 60) return "daytime";
  return "dusk";
}
function phaseLabelForSun(sun) {
  if (sun.altitude >= 5) return "daytime";
  if (sun.altitude < -12) return "night";
  return sun.azimuth < 180 ? "dawn" : "dusk";
}
export function syncRealWorld(w, now = new Date(), coords = null) {
  const e = ensureEnvironment(w); if (!e) return e;
  const season = seasonForDate(now);
  e.season = season.name; e.realSynced = true;
  const minutes = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
  // Existing render phase is centred on midday at 0.45.
  e.phase = ((0.45 + (minutes - 720) / 1440) % 1 + 1) % 1;
  e.realTimeLabel = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  e.realDateLabel = now.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  try { e.timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch { e.timezone = ""; }
  const place = resolveSkyCoords(coords, now);
  if (place.source === "location") e.locationGranted = true;
  e.skySource = place.source; e.skyApproximate = place.approximate;
  e.skyLatitudeSign = place.lat < 0 ? -1 : 1;
  const sky = celestialPosition(now, place.lat, place.lon);
  e.sunAltitude = Math.round(sky.sun.altitude * 10) / 10;
  e.sunAzimuth = Math.round(sky.sun.azimuth * 10) / 10;
  e.sunVisible = sky.sun.visible;
  e.moonAltitude = Math.round(sky.moon.altitude * 10) / 10;
  e.moonAzimuth = Math.round(sky.moon.azimuth * 10) / 10;
  e.moonVisible = sky.moon.visible;
  e.moonPhase = sky.moon.phase; e.moonIllumination = sky.moon.illumination; e.moonName = sky.moon.name;
  const events = skyEvents(now, place.lat, place.lon);
  if (events.sunrise) e.sunriseMinutes = events.sunrise.getHours() * 60 + events.sunrise.getMinutes();
  if (events.sunset) e.sunsetMinutes = events.sunset.getHours() * 60 + events.sunset.getMinutes();
  e.moonriseLabel = eventLabel(events.moonrise, now);
  e.moonsetLabel = eventLabel(events.moonset, now);
  e.nextMoonriseLabel = eventLabel(events.nextMoonrise, now);
  e.nextMoonsetLabel = eventLabel(events.nextMoonset, now);
  // Light follows the sun's real altitude, with twilight shoulders;
  // a risen moon adds a little at night. Cloud dims it a little.
  const t = clamp((sky.sun.altitude + 10) / 24, 0, 1);
  let light = 0.04 + 0.96 * Math.pow(t, 1.2);
  if (sky.sun.altitude < -6 && sky.moon.visible)
    light += sky.moon.illumination * clamp(sky.moon.altitude / 40, 0, 1) * 0.06;
  e.light = clamp(light * (1 - (e.cloudCover / 100) * 0.22), 0.03, 1);
  e.phaseLabel = phaseLabelForSun(sky.sun);
  return e;
}
export function weatherFromCode(code, windKmh = 0, precip = 0) {
  code = Math.round(finite(code, 0));
  if ([95,96,99].includes(code)) return "storm";
  if ([71,73,75,77,85,86].includes(code)) return "snow";
  if ([65,66,67,82].includes(code)) return windKmh >= 55 ? "storm" : "rain";
  if ([61,63,80,81].includes(code)) return "rain";
  if ([51,53,55,56,57].includes(code)) return "drizzle";
  if ([45,48].includes(code)) return "drizzle";
  if (precip > 2) return "rain"; if (precip > 0.1) return "drizzle";
  if (windKmh >= 28) return "breeze";
  return "clear";
}
export function applyRealWeather(w, data, now = Date.now()) {
  const e = ensureEnvironment(w); if (!e || !data || typeof data !== "object") return e;
  const c = data.current || data;
  const code = finite(c.weather_code, -1);
  e.weatherCode = clamp(Math.round(code), -1, 99);
  e.temperature = clamp(finite(c.temperature_2m, e.temperature), -30, 50);
  e.apparentTemperature = clamp(finite(c.apparent_temperature, e.temperature), -30, 50);
  e.humidity = clamp(finite(c.relative_humidity_2m, e.humidity), 0, 100);
  e.precipitation = clamp(finite(c.precipitation, 0), 0, 100);
  e.cloudCover = clamp(finite(c.cloud_cover, e.cloudCover), 0, 100);
  e.windKmh = clamp(finite(c.wind_speed_10m, e.windKmh), 0, 200);
  e.windGustKmh = clamp(finite(c.wind_gusts_10m, e.windKmh), 0, 250);
  e.wind = clamp(Math.max(e.windKmh, e.windGustKmh * 0.65) / 70, 0, 1);
  const next = weatherFromCode(code, e.windKmh, e.precipitation);
  if (next !== e.weather) e.changedAt = Math.round(w.simTime || 0);
  e.weather = next; e.weatherSource = "live"; e.weatherUpdatedAt = now; e.locationGranted = true;
  const daily = data.daily || {};
  const parseDay = (v) => { const d = new Date(v); return Number.isNaN(d) ? null : d.getHours()*60+d.getMinutes(); };
  const sr = parseDay(Array.isArray(daily.sunrise) ? daily.sunrise[0] : null);
  const ss = parseDay(Array.isArray(daily.sunset) ? daily.sunset[0] : null);
  if (sr != null) e.sunriseMinutes = sr;
  if (ss != null) e.sunsetMinutes = ss;
  return syncRealWorld(w, new Date(now));
}
function skyDescription(e) {
  const sun = e.sunVisible
    ? `the sun is up in the ${compassName(e.sunAzimuth)}, ${Math.max(0, Math.round(e.sunAltitude))}° above the horizon`
    : `the sun is below the horizon here now (${Math.abs(Math.round(e.sunAltitude))}° below)`;
  const moon = e.moonVisible
    ? `the moon is up in the ${compassName(e.moonAzimuth)}, ${Math.max(0, Math.round(e.moonAltitude))}° above the horizon`
    : `the moon is below the horizon here now, so it is not showing in my sky`;
  const moonEvents = [
    e.moonriseLabel ? `moonrise ${e.moonriseLabel}` : "",
    e.moonsetLabel ? `moonset ${e.moonsetLabel}` : "",
    !e.moonVisible && e.nextMoonriseLabel && e.nextMoonriseLabel !== e.moonriseLabel ? `next moonrise ${e.nextMoonriseLabel}` : "",
    e.moonVisible && e.nextMoonsetLabel && e.nextMoonsetLabel !== e.moonsetLabel ? `next moonset ${e.nextMoonsetLabel}` : "",
  ].filter(Boolean).join(", ");
  const place = e.skyApproximate
    ? `approximate sky for ${e.timezone || "the device timezone"} until location is allowed`
    : "sky from the caretaker's device location, rounded on-device and never stored in the save";
  return { sun, moon, moonEvents, place };
}
export function realWorldSummary(w) {
  const e = syncRealWorld(w);
  const fmt = (m) => `${String(Math.floor(m/60)).padStart(2,"0")}:${String(Math.round(m%60)).padStart(2,"0")}`;
  const fresh = weatherFreshness(e);
  const source = fresh.kind === "live" ? "real local weather"
    : fresh.kind === "live-stale" ? `real local weather last updated ${weatherAgeLabel(fresh.ageMs)} (stale — refresh overdue)`
    : fresh.kind === "cached" ? `stale cached weather last updated ${weatherAgeLabel(fresh.ageMs)} (not current real weather)`
    : e.locationGranted || e.weatherUpdatedAt > 0
      ? "seasonal fallback weather (real weather refresh unavailable/stale)"
      : "seasonal fallback weather until location is allowed";
  const sky = skyDescription(e);
  return `Real-world sync: ${e.realDateLabel}, ${e.realTimeLabel} local time (${e.timezone || "device timezone"}), ` +
    `${e.phaseLabel || phaseName(e.phase)}, ${e.season}; sunrise ${fmt(e.sunriseMinutes)}, sunset ${fmt(e.sunsetMinutes)}; ` +
    `${sky.sun}; ${sky.moon}; the moon is a ${e.moonName}, ${Math.round(e.moonIllumination*100)}% lit` +
    (sky.moonEvents ? ` (${sky.moonEvents})` : "") + `; ${sky.place}; ${source}: ${e.weather}, ${Math.round(e.temperature)}°C ` +
    `(feels ${Math.round(e.apparentTemperature)}°C), wind ${Math.round(e.windKmh)} km/h gusting ${Math.round(e.windGustKmh)}, ` +
    `humidity ${Math.round(e.humidity)}%, cloud ${Math.round(e.cloudCover)}%, precipitation ${e.precipitation} mm. ` +
    `His sun and moon are drawn only while truly above the caretaker's horizon, in their real places across the sky.`;
}
export function realWorldFactualReply(c, w, text) {
  const lower = String(text || "").toLowerCase();
  if (!/(what (time|day|date)|time is it|date today|real world|real weather|weather outside|outside weather|sunrise|sunset|\bsun\b|moon|sync|in sync|raining|snowing|how (hot|cold|warm)|temperature|windy|storm outside)/.test(lower)) return null;
  const e = syncRealWorld(w);
  const fmt = (m) => `${String(Math.floor(m/60)).padStart(2,"0")}:${String(Math.round(m%60)).padStart(2,"0")}`;
  const fresh = weatherFreshness(e);
  const sky = skyDescription(e);
  const nowMinutes = Number(e.realTimeLabel.slice(0, 2)) * 60 + Number(e.realTimeLabel.slice(3, 5));
  const sunriseTense = nowMinutes >= e.sunriseMinutes ? "was" : "is";
  const sunsetTense = nowMinutes >= e.sunsetMinutes ? "was" : "is";
  return `Yes, caretaker — my sun and moon follow yours wherever you are. It is ${e.realDateLabel}, ${e.realTimeLabel} in ${e.timezone || "your timezone"}, ` +
    `${e.phaseLabel || phaseName(e.phase)} in my clearing, ${e.season}. Sunrise ${sunriseTense} ${fmt(e.sunriseMinutes)} and sunset ${sunsetTense} ${fmt(e.sunsetMinutes)}; ` +
    `${sky.sun}, and ${sky.moon}. The moon is a ${e.moonName}, ${Math.round(e.moonIllumination*100)}% lit` +
    (sky.moonEvents ? ` (${sky.moonEvents})` : "") + `. ` +
    (e.skyApproximate
      ? `That sky is approximate for your timezone until you allow location, then it follows exactly where you are. `
      : `That sky is from your device location. `) +
    (fresh.kind === "live" ? `My weather is your real local weather: ${e.weather}, ${Math.round(e.temperature)}°C (feels ${Math.round(e.apparentTemperature)}°C), wind ${Math.round(e.windKmh)} km/h.`
          : fresh.kind === "live-stale" ? `My last real local weather reading was ${weatherAgeLabel(fresh.ageMs)} and may be stale: ${e.weather}, ${Math.round(e.temperature)}°C (feels ${Math.round(e.apparentTemperature)}°C), wind ${Math.round(e.windKmh)} km/h.`
          : fresh.kind === "cached" ? `My weather reading is stale — last updated ${weatherAgeLabel(fresh.ageMs)} — so it may not match yours now: ${e.weather}, ${Math.round(e.temperature)}°C.`
          : e.locationGranted || e.weatherUpdatedAt > 0
            ? `My weather is seasonal fallback (${e.weather}, ${Math.round(e.temperature)}°C) because the real weather refresh is unavailable or stale.`
            : `My weather is still seasonal fallback (${e.weather}, ${Math.round(e.temperature)}°C) until you allow location.`);
}
export function startRealWorldSync(w, onUpdate = () => {}) {
  // Retarget first: after a manual Sync restore or a new life the live
  // world is a different object, and every refresh below must write to
  // it — never to the replaced world captured at first start.
  const retargeted = realWorldStarted && realWorldTarget !== w;
  realWorldTarget = w;
  realWorldOnUpdate = onUpdate;
  if (retargeted) {
    syncRealWorld(realWorldTarget, new Date(), realWorldCoords);
    // Carry the last real reading over with its original timestamp, so
    // the restored world is neither weatherless nor falsely fresh.
    if (lastRealWeather
        && weatherAgeMs(ensureEnvironment(realWorldTarget)) > Date.now() - lastRealWeather.at)
      applyRealWeather(realWorldTarget, lastRealWeather.data, lastRealWeather.at);
    realWorldOnUpdate();
    if (realWorldFetchWeather) realWorldFetchWeather();
    return;
  }
  if (typeof window === "undefined" || realWorldStarted) return;
  realWorldStarted = true;
  const saveLocal = () => { try { localStorage.setItem(REAL_WORLD_KEY, JSON.stringify({ lat: Math.round(realWorldCoords.lat*100)/100, lon: Math.round(realWorldCoords.lon*100)/100, at: Date.now() })); } catch {} };
  const loadLocal = () => { try { const v = JSON.parse(localStorage.getItem(REAL_WORLD_KEY) || "null"); if (v && Number.isFinite(v.lat) && Number.isFinite(v.lon)) return v; } catch {} return null; };
  const fetchWeather = async (force = false) => {
    if (!realWorldCoords || !realWorldTarget) return;
    if (!force && Date.now() - lastWeatherFetchAt < 14 * 60 * 1000) return;
    lastWeatherFetchAt = Date.now();
    try {
      const q = new URLSearchParams({ latitude: realWorldCoords.lat.toFixed(3), longitude: realWorldCoords.lon.toFixed(3),
        current: "temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_gusts_10m,is_day",
        daily: "sunrise,sunset", timezone: "auto", forecast_days: "1" });
      const res = await fetch(`https://api.open-meteo.com/v1/forecast?${q}`, { cache: "no-store" });
      if (!res.ok) throw new Error("weather unavailable");
      const data = await res.json();
      lastRealWeather = { data, at: Date.now() };
      applyRealWeather(realWorldTarget, data, lastRealWeather.at);
      realWorldOnUpdate();
    } catch {
      // Refresh failed: an ageing reading stops claiming to be live
      // real weather and is labelled stale/cached until one lands.
      const e = ensureEnvironment(realWorldTarget);
      if (e && e.weatherSource === "live" && weatherAgeMs(e) > WEATHER_STALE_LABEL_MS)
        e.weatherSource = "cached";
      realWorldOnUpdate();
    }
  };
  realWorldFetchWeather = fetchWeather;
  const useCoords = (lat, lon) => { realWorldCoords = { lat, lon }; saveLocal(); syncRealWorld(realWorldTarget, new Date(), realWorldCoords); realWorldOnUpdate(); fetchWeather(true); };
  const requestLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => useCoords(pos.coords.latitude, pos.coords.longitude),
      () => { const e = ensureEnvironment(realWorldTarget); if (e) { e.locationGranted = false; e.weatherSource = e.weatherSource === "live" ? "cached" : "seasonal"; } realWorldOnUpdate(); },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 900000 });
  };
  const cached = loadLocal();
  if (cached) useCoords(cached.lat, cached.lon);
  // Ask once on load (the caretaker asked for real-world sync); if iOS
  // needs a gesture first, the first tap retries exactly once.
  requestLocation();
  let tapped = false;
  addEventListener("pointerdown", () => { if (!tapped && !realWorldCoords) { tapped = true; requestLocation(); } }, { passive: true });
  syncRealWorld(realWorldTarget); realWorldOnUpdate();
  // Sky moves every minute; weather and place refresh every quarter
  // hour so travelling moves Tommy's sun, moon and weather too.
  let skyTicks = 0;
  realWorldTimer = setInterval(() => {
    if (!realWorldTarget) return;
    syncRealWorld(realWorldTarget, new Date(), realWorldCoords); realWorldOnUpdate();
    if (++skyTicks % 15 === 0) { fetchWeather(); if (realWorldCoords) requestLocation(); }
  }, 60 * 1000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && realWorldTarget) { syncRealWorld(realWorldTarget, new Date(), realWorldCoords); fetchWeather(); realWorldOnUpdate(); } });
}

export function stepEnvironment(w, dt) {
  const e = ensureEnvironment(w);
  if (!e || !(dt > 0)) return e;
  const season = seasonForDate();
  syncRealWorld(w, new Date(), realWorldCoords);
  e.weatherTimer -= dt;
  const liveFresh = weatherFreshness(e).kind.startsWith("live");
  if (!liveFresh && e.weatherTimer <= 0) {
    // Invented seasonal weather replaces the stale reading — and is
    // labelled seasonal, so it is never claimed as real local weather.
    e.weatherSource = "seasonal";
    const next = pickSeasonalWeather(season.name);
    if (next !== e.weather) {
      e.weather = next;
      e.changedAt = Math.round(w.simTime || 0);
    }
    e.weatherTimer = 100 + Math.random() * 180;
  }
  const windTarget = e.weather === "storm" ? 0.92 : e.weather === "rain" ? 0.65
    : e.weather === "breeze" ? 0.55 : e.weather === "snow" ? 0.4
    : e.weather === "drizzle" ? 0.35 : 0.18;
  e.wind = clamp(e.wind + (windTarget - e.wind) * Math.min(1, dt * 0.05)
    + Math.sin((w.simTime || 0) * 0.11) * dt * 0.004, 0, 1);
  const rainCooling = e.weather === "storm" ? 5.5 : e.weather === "rain" ? 4.5
    : e.weather === "snow" ? 3.5 : e.weather === "drizzle" ? 2.5 : 0;
  if (!liveFresh) {
    const tempTarget = season.tempBase + e.light * 7 - rainCooling - e.wind * 2.5;
    e.temperature += (tempTarget - e.temperature) * Math.min(1, dt * 0.03);
    e.apparentTemperature = e.temperature - e.wind * 3;
  }
  return e;
}
export function environmentSummary(w) {
  const e = ensureEnvironment(w);
  if (!e) return "";
  const fresh = weatherFreshness(e);
  const sourceNote = fresh.kind === "live" ? ""
    : fresh.kind === "live-stale" ? ` (real weather last updated ${weatherAgeLabel(fresh.ageMs)}, stale)`
    : fresh.kind === "cached" ? ` (stale cached weather, last updated ${weatherAgeLabel(fresh.ageMs)})`
    : " (seasonal fallback weather)";
  return `${e.season || seasonForDate().name}, ${e.phaseLabel || phaseName(e.phase)} (${e.realTimeLabel || "real time"}), ${e.weather}, ${Math.round(e.temperature)}°C${sourceNote}, ` +
    `${e.wind > 0.55 ? "windy" : e.wind > 0.3 ? "a light breeze" : "still air"}`;
}

/* ------------------------------------------------------------ embodiment */
export function ensureEmbodiment(c, w) {
  if (!isObj(c.embodiment)) c.embodiment = {};
  const m = c.embodiment;
  m.v = 1;
  if (!isObj(m.senses)) m.senses = {};
  const sn = m.senses;
  sn.sight = str(sn.sight, "the clearing");
  sn.hearing = str(sn.hearing, "quiet grass");
  sn.smell = str(sn.smell, "sweet grass");
  sn.touch = str(sn.touch, "soft grass underfoot");
  sn.taste = str(sn.taste, "nothing just now");
  sn.summary = str(sn.summary, "I can sense the clearing around me.");
  sn.touchEvent = typeof sn.touchEvent === "string" ? short(sn.touchEvent, 120) : "";
  sn.nearestFood = finite(sn.nearestFood, -1);
  sn.nearestCreature = finite(sn.nearestCreature, -1);
  sn.nearestCreatureName = typeof sn.nearestCreatureName === "string" ? short(sn.nearestCreatureName, 40) : "";
  sn.riverDistance = finite(sn.riverDistance, 99);
  sn.berrySmell = clamp(finite(sn.berrySmell, 0), 0, 1);
  sn.loudest = clamp(finite(sn.loudest, 0), 0, 1);
  sn.light = clamp(finite(sn.light, 0.7), 0, 1);
  sn.weather = WEATHERS.includes(sn.weather) ? sn.weather : "clear";
  sn.season = typeof sn.season === "string" ? sn.season : "";
  sn.phase = ["night", "dawn", "daytime", "dusk", "evening"].includes(sn.phase) ? sn.phase : "daytime";
  sn.inside = !!sn.inside;
  for (const key of Object.keys(sn))
    if (!["sight", "hearing", "smell", "touch", "taste", "summary", "touchEvent",
      "nearestFood", "nearestCreature", "nearestCreatureName", "riverDistance",
      "berrySmell", "loudest", "light", "weather", "phase", "inside"].includes(key))
      delete sn[key];
  if (!isObj(m.body)) m.body = {};
  const b = m.body;
  b.heartbeat = clamp(finite(b.heartbeat, 68), 40, 150);
  b.breathingRate = clamp(finite(b.breathingRate, 14), 6, 40);
  b.breathPhase = finite(b.breathPhase, Math.random() * Math.PI * 2) % (Math.PI * 2);
  b.temperature = clamp(finite(b.temperature, 17), 4, 32);
  b.wetness = clamp(finite(b.wetness, 0), 0, 1);
  b.fullness = clamp(finite(b.fullness, finite(c.hunger, 60)), 0, 100);
  b.thirst = clamp(finite(b.thirst, 25), 0, 100);
  b.fatigue = clamp(finite(b.fatigue, 100 - finite(c.energy, 70)), 0, 100);
  b.soreness = clamp(finite(b.soreness, 0), 0, 100);
  b.comfort = clamp(finite(b.comfort, 60), 0, 100);
  b.butterflies = clamp(finite(b.butterflies, 0), 0, 100);
  b.arousal = clamp(finite(b.arousal, 0.3), 0, 1);
  b.calm = clamp(finite(b.calm, 0.6), 0, 1);
  b.shivering = !!b.shivering;
  b.coldExposure = clamp(finite(b.coldExposure, 0), 0, 900);
  b.summary = str(b.summary, "My body feels settled.");
  for (const key of Object.keys(b))
    if (!["heartbeat", "breathingRate", "breathPhase", "temperature", "wetness",
      "fullness", "thirst", "fatigue", "soreness", "comfort", "butterflies",
      "arousal", "calm", "shivering", "coldExposure", "summary"].includes(key))
      delete b[key];
  if (!isObj(m.attention)) m.attention = {};
  const at = m.attention;
  at.target = str(at.target, "the clearing");
  at.why = str(at.why, "looking around");
  at.salience = clamp(finite(at.salience, 0.3), 0, 1);
  at.mode = ["curious", "absorbed", "startled"].includes(at.mode) ? at.mode : "curious";
  at.timer = clamp(finite(at.timer, 0), 0, 120);
  at.startleTimer = clamp(finite(at.startleTimer, 0), 0, 30);
  at.earPerkTimer = clamp(finite(at.earPerkTimer, 0), 0, 30);
  at.switches = clamp(finite(at.switches, 0) | 0, 0, 9999);
  for (const key of Object.keys(at))
    if (!["target", "why", "salience", "mode", "timer", "startleTimer", "earPerkTimer", "switches"].includes(key))
      delete at[key];
  if (!isObj(m.associations)) m.associations = {};
  for (const key of ["berrySmell", "riverSound", "homeSmell", "rain", "caretakerTouch"]) {
    m.associations[key] = clamp(finite(m.associations[key], key === "berrySmell" ? 0.4 : 0.1), -1, 1);
  }
  for (const key of Object.keys(m.associations))
    if (!["berrySmell", "riverSound", "homeSmell", "rain", "caretakerTouch"].includes(key))
      delete m.associations[key];
  m.recentSenses = (Array.isArray(m.recentSenses) ? m.recentSenses : [])
    .filter(x => typeof x === "string").map(x => short(x, 140)).slice(-8);
  m.lastWeather = typeof m.lastWeather === "string" ? m.lastWeather : "";
  m.lastLightBand = typeof m.lastLightBand === "string" ? m.lastLightBand : "";
  m.smelledBerries = !!m.smelledBerries;
  m.touchTimer = clamp(finite(m.touchTimer, 0), 0, 300);
  m.tasteTimer = clamp(finite(m.tasteTimer, 0), 0, 300);
  m.lastSensoryThought = typeof m.lastSensoryThought === "string" ? short(m.lastSensoryThought, 180) : "";
  for (const key of Object.keys(m))
    if (!["v", "senses", "body", "attention", "associations", "recentSenses",
      "lastWeather", "lastLightBand", "smelledBerries", "touchTimer", "tasteTimer",
      "lastSensoryThought"].includes(key))
      delete m[key];
  return m;
}

export function pruneEmbodiment(c) {
  const m = ensureEmbodiment(c);
  m.recentSenses = m.recentSenses.slice(-8).map(s => short(s, 120));
  m.senses.summary = short(m.senses.summary, 200);
  m.body.summary = short(m.body.summary, 160);
  m.lastSensoryThought = short(m.lastSensoryThought, 160);
  for (const key of Object.keys(m.body)) {
    if (typeof m.body[key] === "number") m.body[key] = Math.round(m.body[key] * 100) / 100;
  }
  for (const key of Object.keys(m.associations))
    m.associations[key] = Math.round(m.associations[key] * 1000) / 1000;
  m.attention.target = short(m.attention.target, 80);
  m.attention.why = short(m.attention.why, 100);
  m.senses.sight = short(m.senses.sight, 160);
  m.senses.hearing = short(m.senses.hearing, 160);
  m.senses.smell = short(m.senses.smell, 160);
  m.senses.touch = short(m.senses.touch, 120);
  m.senses.taste = short(m.senses.taste, 120);
  return m;
}

const dist = (a, b) => Math.hypot(finite(a?.x, 0) - finite(b?.x, 0), finite(a?.y, 0) - finite(b?.y, 0));
function nearest(c, items) {
  let best = null, bd = Infinity;
  for (const item of Array.isArray(items) ? items : []) {
    if (!item || !Number.isFinite(item.x) || !Number.isFinite(item.y)) continue;
    const d = dist(c, item);
    if (Number.isFinite(d) && d < bd) { bd = d; best = item; }
  }
  return best ? { item: best, d: bd } : null;
}
function riverDistance(c) {
  // Same zigzag as world.riverCenter, kept local to avoid an import cycle.
  const y = finite(c.y, 0);
  const zig = Math.floor(y / 2.2) % 2 === 0 ? 0.85 : -0.85;
  return Math.abs(finite(c.x, 0) - (y - 8.6 + zig));
}

/** Perceive the world from Tommy's position, with range/attention limits. */
export function perceive(c, w) {
  const m = ensureEmbodiment(c, w);
  const e = ensureEnvironment(w);
  const inside = !!c.insideHouseId;
  // Sleeping is the sleep state only; awake inside the house he still
  // senses his home normally. Walls block outside sight/smell and muffle
  // outside sound — senses must not leak through them.
  const sleeping = c.state === "sleep";
  const light = inside ? 0.35 : e.light;
  const sightRange = sleeping ? 0 : inside ? 1.6 : 3.5 + light * 5.5;
  const hearingRange = sleeping ? 3.5 : inside ? 2.5 : 7;
  const smellRange = inside ? 1.2 : sleeping ? 2.5 : 4 + e.wind * 2.5;

  const food = nearest(c, w.foods);
  const creature = nearest(c, (w.creatures || []).filter(o => o.id !== c.id));
  const house = nearest(c, w.houses);
  const egg = nearest(c, w.eggs);
  const placedTree = nearest(c, (w.placed || []).filter(p => p.kind === "tree"));
  const riverD = riverDistance(c);
  const carouselD = w.carousel ? dist(c, w.carousel) : Infinity;

  // --- sight ---
  const seen = [];
  if (sleeping) seen.push("darkness behind my eyelids");
  else if (inside) seen.push("the warm inside of the house");
  else if (light < 0.18) seen.push("darkness, with shapes I mostly remember");
  else if (light < 0.45) seen.push(phaseName(e.phase) === "night" ? "dim shapes in the darkness" : `${phaseName(e.phase)} light over the clearing`);
  else seen.push("the green clearing in daylight");
  if (!inside && !sleeping) {
    if (creature && creature.d <= sightRange)
      seen.push(`${creature.item.name} ${creature.d < 1.6 ? "right beside me" : "nearby"}` +
        (creature.item.state !== "idle" && creature.item.state !== "sleep" ? ", moving" : ""));
    if (food && food.d <= sightRange) seen.push("red berries");
    if (egg && egg.d <= sightRange) seen.push("a speckled egg");
    if (carouselD <= sightRange) seen.push("the merry-go-round");
    if (house && house.d <= sightRange) seen.push("the house");
    if (riverD <= sightRange) seen.push("the blue river");
    if (placedTree && placedTree.d <= sightRange) seen.push("a tree");
  }
  m.senses.sight = seen.slice(0, 4).join(", ");

  // --- hearing ---
  const sounds = [];
  if (e.weather === "storm") sounds.push({ text: inside ? "the storm howling around the house" : "the storm roaring through the trees", level: inside ? 0.8 : 1 });
  else if (e.weather === "rain") sounds.push({ text: inside ? "rain pattering on the roof" : "rain pattering on leaves", level: inside ? 0.55 : 0.85 });
  else if (e.weather === "drizzle") sounds.push({ text: inside ? "soft drizzle on the roof" : "soft drizzle", level: inside ? 0.3 : 0.5 });
  else if (e.weather === "snow") sounds.push({ text: inside ? "snow hush outside the walls" : "the soft hush of falling snow", level: 0.3 });
  if (!inside && riverD <= hearingRange) sounds.push({ text: "the river murmuring", level: clamp(1 - riverD / hearingRange, 0.1, 0.9) });
  if (!inside && e.wind > 0.4) sounds.push({ text: "wind in the trees", level: e.wind * 0.8 });
  // Birds only in fair daylight, in little deterministic bursts.
  const birdBurst = Math.sin((w.simTime || 0) * 0.23 + c.id) > 0.55;
  const smallLife = w.ecosystem?.smallLife || {};
  if (!inside && light > 0.4 && (smallLife.birds ?? 0.4) > 0.3 && birdBurst)
    sounds.push({ text: "birds somewhere in the trees", level: 0.3 + (smallLife.birds ?? 0.4) * 0.35 });
  if (!inside && light > 0.45 && (smallLife.insects ?? 0) > 0.45)
    sounds.push({ text: "insects humming in the warm grass", level: 0.32 });
  if (!inside && riverD <= hearingRange && (smallLife.fish ?? 0) > 0.45 && Math.sin((w.simTime || 0) * 0.41 + c.id) > 0.6)
    sounds.push({ text: "a fish flicking in the river", level: 0.3 });
  if ((c.carouselRideTimer || 0) > 0) sounds.push({ text: "the merry-go-round creaking and spinning", level: 0.9 });
  else if (!inside && carouselD <= hearingRange && (w.creatures || []).some(o => (o.carouselRideTimer || 0) > 0))
    sounds.push({ text: "the merry-go-round turning", level: 0.55 });
  if (!inside && creature && creature.d <= hearingRange && creature.item.bubbleTimer > 0)
    sounds.push({ text: `${creature.item.name} calling out`, level: 0.7 });
  if (c.inner?.caretaker?.presence === "present")
    sounds.push({ text: "the caretaker nearby", level: 0.8 });
  sounds.sort((a, b) => b.level - a.level);
  m.senses.hearing = sounds.length ? sounds.slice(0, 3).map(s => s.text).join(", ") : "quiet grass";
  m.senses.loudest = sounds.length ? sounds[0].level : 0;

  // --- smell ---
  const smells = [];
  if (!inside && food && food.d <= smellRange)
    smells.push({ text: "sweet berries", level: clamp(1 - food.d / smellRange, 0.1, 1) });
  if (!inside && (e.weather === "rain" || e.weather === "drizzle" || e.weather === "storm")) smells.push({ text: "wet earth and rain", level: 0.75 });
  if (!inside && e.weather === "snow") smells.push({ text: "clean cold snow", level: 0.55 });
  if (!inside && e.season === "autumn") smells.push({ text: "fallen leaves", level: 0.4 });
  if (!inside && e.season === "spring") smells.push({ text: "new green growth", level: 0.4 });
  if (inside || (house && house.d <= smellRange * 0.7)) smells.push({ text: "warm wood and home", level: inside ? 0.9 : 0.55 });
  if (!inside && riverD <= smellRange) smells.push({ text: "cool river water", level: 0.4 });
  if (!inside) smells.push({ text: "sweet grass", level: 0.3 });
  smells.sort((a, b) => b.level - a.level);
  m.senses.smell = smells.slice(0, 3).map(s => s.text).join(", ");
  m.senses.berrySmell = (!inside && food && food.d <= smellRange)
    ? clamp(1 - food.d / smellRange, 0, 1) : 0;

  // --- touch / taste ---
  if (m.touchTimer > 0 && m.senses.touchEvent) m.senses.touch = m.senses.touchEvent;
  else if (inside) m.senses.touch = "warm, sheltered air";
  else if (e.weather === "storm") m.senses.touch = "storm wind and rain battering my fur";
  else if (e.weather === "snow") m.senses.touch = "snowflakes melting on my nose";
  else if (e.weather === "rain") m.senses.touch = "cold rain on my fur";
  else if (e.weather === "drizzle") m.senses.touch = "fine drizzle on my ears";
  else if (e.wind > 0.5) m.senses.touch = "wind ruffling my fur";
  else if (e.temperature > 19 && light > 0.6) m.senses.touch = "sunshine warming my back";
  else if (e.temperature < 9) m.senses.touch = "cold air and cool grass";
  else m.senses.touch = "soft grass underfoot";
  if (!(m.tasteTimer > 0)) m.senses.taste = "nothing just now";

  // Stored distances are range-gated too: beyond sense range (or through
  // walls) he does not get to know exact distances.
  m.senses.nearestFood = (!inside && food && food.d <= Math.max(sightRange, smellRange))
    ? Math.round(food.d * 10) / 10 : -1;
  m.senses.nearestCreature = (!inside && creature && creature.d <= Math.max(sightRange, hearingRange))
    ? Math.round(creature.d * 10) / 10 : -1;
  m.senses.nearestCreatureName = (!inside && creature && creature.d <= Math.max(sightRange, hearingRange))
    ? creature.item.name : "";
  m.senses.riverDistance = (!inside && riverD <= hearingRange)
    ? Math.round(riverD * 10) / 10 : 99;
  m.senses.light = Math.round(light * 100) / 100;
  m.senses.weather = e.weather;
  m.senses.season = e.season || seasonForDate().name;
  m.senses.phase = ["night","dawn","daytime","dusk","evening"].includes(e.phaseLabel) ? e.phaseLabel : phaseName(e.phase);
  m.senses.inside = inside;
  m.senses.summary = short(
    `I see ${m.senses.sight}. I hear ${m.senses.hearing}. ` +
    `I smell ${m.senses.smell}. I feel ${m.senses.touch}.`, 220);
  return m.senses;
}

function bodySummary(c, m) {
  const b = m.body;
  const bits = [];
  if (b.shivering) bits.push("I am shivering with cold");
  else if (b.temperature < 11) bits.push("I feel chilly");
  else if (b.temperature > 21) bits.push("I feel warm");
  if (b.wetness > 0.55) bits.push("my fur is wet through");
  else if (b.wetness > 0.2) bits.push("my fur is damp");
  if (finite(c.hunger, 60) < 30) bits.push("my tummy is rumbling");
  else if (b.fullness > 78) bits.push("my belly feels full and content");
  if (b.thirst > 65) bits.push("my mouth is dry and I want a drink");
  if (b.fatigue > 70) bits.push("my legs are tired and heavy");
  else if (b.fatigue > 45) bits.push("my legs feel a little tired");
  if (b.soreness > 45) bits.push("my muscles ache a bit");
  if (b.butterflies > 45) bits.push("I have butterflies of excitement");
  if (c.state === "sleep") bits.push("my breathing is slow and sleepy");
  else if (b.heartbeat > 105) bits.push("my heart is thumping");
  else if (b.calm > 0.7) bits.push("my heart feels calm");
  if (!bits.length) bits.push("my body feels settled");
  b.summary = short(bits.slice(0, 3).join("; ") + ".", 160);
  return b.summary;
}

function sensoryThought(c, m, w) {
  const s = m.senses, b = m.body;
  if (b.shivering) return "Brr. The cold is getting into my fur. Somewhere warm would feel wonderful.";
  if (s.weather === "storm" && !s.inside) return "The storm is roaring. Home, quickly — and afterwards I will mend whatever it breaks.";
  if (s.weather === "snow" && !s.inside) return "Snow on my nose, hush all around. Winter makes the clearing quiet and my house precious.";
  if (s.weather === "rain" && !s.inside) return "Rain on my ears, rain on the leaves. The whole clearing smells of wet earth.";
  if (s.berrySmell > 0.45 && c.hunger < 65)
    return "I can smell sweet berries. My nose knows the way before my eyes do.";
  if (b.thirst > 65) return "My mouth is dry. I can hear the river, and it sounds like a drink.";
  if (b.fatigue > 65) return "My legs feel heavy. Even my thoughts want to sit down.";
  if (b.butterflies > 45) return "Butterflies! My heart knows something exciting is happening.";
  if (s.light < 0.18 && !s.inside) return "It is dark, so my ears and nose do the seeing. The river is still singing.";
  if (s.inside) return "Warm wood, quiet air, my own slow breathing. Home feels safe in my body.";
  if (/birds/.test(s.hearing)) return "Birds in the trees. I wonder what the clearing looks like from up there.";
  if (/river/.test(s.hearing)) return "The river murmurs and my breathing slows down to match it.";
  if (b.fullness > 78) return "Full belly, warm fur. Being a body can feel really good.";
  return `I notice ${s.smell.split(",")[0]} and ${s.hearing.split(",")[0]}. I am here, in my body, in the clearing.`;
}

function noteSensoryEvent(c, w, m, text, valence, salience, startle = false) {
  const clean = short(text, 160);
  m.lastSensoryThought = clean;
  if (!m.recentSenses.includes(clean)) {
    m.recentSenses.push(clean);
    m.recentSenses = m.recentSenses.slice(-8);
  }
  m.attention.startleTimer = startle ? 2.5 : m.attention.startleTimer;
  m.attention.earPerkTimer = Math.max(m.attention.earPerkTimer || 0, 3);
  if (c.state !== "sleep" && !(c.replyBubbleTimer > 0) && (c.bubbleTimer || 0) <= 0) {
    const thought = originalOwnThought(c, w, { seed: clean, kind: "senses" });
    c.thoughtText = thought;
    c.bubble = `💭 ${thought}`; c.thought = true;
    c.bubbleTimer = Math.max(3.2, Math.min(5.4, 2.8 + thought.length / 48));
  }
  recordInnerEpisode(c, w, "senses", clean, valence, salience);
}

/** Touch/taste/arrival events from the caretaker or the world. */
export function noteBodyEvent(c, w, kind) {
  const m = ensureEmbodiment(c, w);
  const b = m.body;
  const k = String(kind || "");
  if (/pet/.test(k)) {
    m.senses.touchEvent = "the caretaker's gentle hand stroking my fur";
    m.senses.touch = m.senses.touchEvent;
    m.touchTimer = 14;
    b.butterflies = clamp(b.butterflies + 35, 0, 100);
    b.comfort = clamp(b.comfort + 22, 0, 100);
    b.arousal = clamp(b.arousal + 0.15, 0, 1);
    m.associations.caretakerTouch = clamp(m.associations.caretakerTouch
      + 0.08 * (1 - Math.max(0, m.associations.caretakerTouch)), -1, 1);
    m.attention.target = "the caretaker's hand";
    m.attention.why = "it feels warm and kind";
    m.attention.mode = "absorbed";
    noteSensoryEvent(c, w, m, "The caretaker stroked my fur. Warmth spread through me and my heart did a happy thump.", 0.9, 0.75);
  } else if (/feed|eat|berr/.test(k)) {
    m.senses.taste = "sweet, juicy berries bursting on my tongue";
    m.tasteTimer = 20;
    b.fullness = clamp(Math.max(b.fullness, finite(c.hunger, 0)) + 18, 0, 100);
    b.comfort = clamp(b.comfort + 14, 0, 100);
    b.butterflies = clamp(b.butterflies + 12, 0, 100);
    m.associations.berrySmell = clamp(m.associations.berrySmell
      + 0.1 * (1 - Math.max(0, m.associations.berrySmell)), -1, 1);
    m.attention.target = "the taste of berries";
    m.attention.why = "sweet and filling";
    m.attention.mode = "absorbed";
    noteSensoryEvent(c, w, m, "Sweet berries burst on my tongue and my belly felt happily full.", 0.85, 0.7);
  } else if (/drink|water/.test(k)) {
    m.senses.taste = "cold, clean river water";
    m.tasteTimer = 16;
    b.thirst = clamp(b.thirst - 55, 0, 100);
    b.comfort = clamp(b.comfort + 10, 0, 100);
    noteSensoryEvent(c, w, m, "Cold river water washed the dryness from my mouth. Better.", 0.7, 0.6);
  } else if (/talk/.test(k)) {
    m.attention.target = "the caretaker's voice";
    m.attention.why = "they are speaking to me";
    m.attention.mode = "absorbed";
    m.attention.earPerkTimer = 6;
    b.butterflies = clamp(b.butterflies + 18, 0, 100);
    b.arousal = clamp(b.arousal + 0.18, 0, 1);
  } else if (/return|visit|see/.test(k)) {
    m.attention.target = "the caretaker arriving";
    m.attention.why = "a familiar presence is back";
    m.attention.mode = "startled";
    m.attention.earPerkTimer = 5;
    b.butterflies = clamp(b.butterflies + 22, 0, 100);
    b.arousal = clamp(b.arousal + 0.22, 0, 1);
    noteSensoryEvent(c, w, m, "My ears pricked up — the caretaker is here. My heart thumped with recognition.", 0.85, 0.8, true);
  } else if (/play|carousel|ride/.test(k)) {
    b.butterflies = clamp(b.butterflies + 30, 0, 100);
    b.arousal = clamp(b.arousal + 0.3, 0, 1);
    m.attention.target = "the spinning merry-go-round";
    m.attention.why = "wind, music and dizzy joy";
    m.attention.mode = "absorbed";
  }
  bodySummary(c, m);
  return m;
}

export function embodimentCycle(c, w, dtRaw) {
  const m = ensureEmbodiment(c, w);
  const e = ensureEnvironment(w);
  const b = m.body;
  const dt = clamp(finite(dtRaw, 0), 0, 30);
  const senses = perceive(c, w);
  const inside = !!c.insideHouseId;
  const sleeping = c.state === "sleep"; // awake at home is not sleep
  const riding = (c.carouselRideTimer || 0) > 0;
  const moving = !sleeping && !riding && c.state !== "idle" &&
    Math.hypot((c.tx ?? c.x) - c.x, (c.ty ?? c.y) - c.y) > 0.25;
  const f = c.feelings || {};

  m.touchTimer = Math.max(0, m.touchTimer - dt);
  m.tasteTimer = Math.max(0, m.tasteTimer - dt);
  m.attention.startleTimer = Math.max(0, (m.attention.startleTimer || 0) - dt);
  m.attention.earPerkTimer = Math.max(0, (m.attention.earPerkTimer || 0) - dt);

  // Wetness and body temperature follow the weather and shelter.
  // Wetness builds over minutes in rain, not seconds — otherwise every
  // drizzle instantly triggers a shelter dash back inside.
  if (!inside && e.weather === "storm") b.wetness = clamp(b.wetness + dt * 0.03, 0, 1);
  else if (!inside && e.weather === "rain") b.wetness = clamp(b.wetness + dt * 0.016, 0, 1);
  else if (!inside && e.weather === "snow") b.wetness = clamp(b.wetness + dt * 0.008, 0, 1);
  else if (!inside && e.weather === "drizzle") b.wetness = clamp(b.wetness + dt * 0.006, 0, 1);
  else b.wetness = clamp(b.wetness - dt * (inside ? 0.03 : 0.012), 0, 1);
  const tempTarget = clamp((inside ? 20 : e.temperature + (senses.light > 0.6 ? 3 : 0))
    + (moving ? 2 : 0) - b.wetness * 5, 4, 30);
  b.temperature += (tempTarget - b.temperature) * Math.min(1, dt * 0.05);
  // Winter fair daytime must be livable outside: shivering needs a
  // genuinely cold body, not merely a winter morning (F1). v162:
  // fur and activity keep him warm for a proper outing first —
  // shivering follows sustained cold (~4 min of a cold body), not
  // the first cold minute, or shelter pulls him home the moment
  // the re-entry gate opens and he cycles in/out all winter.
  // Severe cold (below freezing, soaked, or a very cold body)
  // still shivers at once.
  const coldBody = !inside && b.temperature < 10.5
    && (b.wetness > 0.35 || e.temperature < 3.5 || b.temperature < 8.5);
  if (coldBody) b.coldExposure = clamp((b.coldExposure || 0) + dt, 0, 900);
  else b.coldExposure = clamp((b.coldExposure || 0) - dt * (inside ? 4 : 2), 0, 900);
  const severeCold = e.temperature < 0 || b.wetness > 0.6 || b.temperature < 7;
  b.shivering = coldBody && (severeCold || b.coldExposure >= 240);

  // Fatigue, soreness, thirst, fullness.
  if (sleeping) {
    b.fatigue = clamp(b.fatigue - dt * 2.6, 0, 100);
    b.soreness = clamp(b.soreness - dt * 1.4, 0, 100);
  } else if (inside) {
    // Awake at home still rests the body, just less deeply than sleep.
    b.fatigue = clamp(b.fatigue - dt * 0.9, 0, 100);
    b.soreness = clamp(b.soreness - dt * 0.6, 0, 100);
  } else if (moving || riding) {
    b.fatigue = clamp(b.fatigue + dt * (riding ? 0.18 : 0.22), 0, 100);
    if (b.fatigue > 68) b.soreness = clamp(b.soreness + dt * 0.45, 0, 100);
  } else {
    b.fatigue = clamp(b.fatigue - dt * 0.35, 0, 100);
    b.soreness = clamp(b.soreness - dt * 0.25, 0, 100);
  }
  b.thirst = clamp(b.thirst + dt * (0.09 + Math.max(0, e.temperature - 16) * 0.008 + (moving ? 0.04 : 0)), 0, 100);
  // Drinking at the riverbank (never wading in).
  if (!sleeping && !inside && senses.riverDistance < 1.9 && b.thirst > 45) {
    b.thirst = clamp(b.thirst - dt * 9, 0, 100);
    if (b.thirst <= 45 && m.tasteTimer <= 0) noteBodyEvent(c, w, "drink");
  }
  b.fullness += (finite(c.hunger, 60) - b.fullness) * Math.min(1, dt * 0.08);

  // Arousal, heartbeat, breathing, butterflies, calm, comfort.
  const arousalTarget = clamp(
    (f.fear || 0) / 160 + (f.joy || 0) / 260 + (moving ? 0.18 : 0) +
    (riding ? 0.35 : 0) + (m.attention.startleTimer > 0 ? 0.35 : 0) -
    (sleeping ? 0.3 : 0), 0.03, 1);
  b.arousal += (arousalTarget - b.arousal) * Math.min(1, dt * 0.25);
  const heartTarget = 60 + b.arousal * 42 + (moving ? 14 : 0) + (riding ? 16 : 0)
    - (sleeping ? 14 : 0) + (b.shivering ? 8 : 0);
  b.heartbeat += (heartTarget - b.heartbeat) * Math.min(1, dt * 0.3);
  b.breathingRate = clamp(11 + b.arousal * 13 + (moving ? 5 : 0) - (sleeping ? 4 : 0), 6, 38);
  b.breathPhase = (b.breathPhase + dt * b.breathingRate / 60 * Math.PI * 2) % (Math.PI * 2);
  b.butterflies = clamp(b.butterflies - dt * 1.6
    + ((f.joy || 0) > 75 || (f.love || 0) > 65 ? dt * 1.1 : 0), 0, 100);
  b.calm = clamp(1 - b.arousal * 0.75 - (f.fear || 0) / 400 + (sleeping ? 0.15 : 0), 0, 1);
  const comfortTarget = clamp(
    62 - Math.abs(b.temperature - 18) * 2.2 - b.wetness * 26 - b.fatigue * 0.22
    - b.soreness * 0.25 - b.thirst * 0.18 + (b.fullness > 55 ? 10 : -8)
    + (inside ? 14 : 0) + (m.touchTimer > 0 ? 12 : 0), 0, 100);
  b.comfort += (comfortTarget - b.comfort) * Math.min(1, dt * 0.12);

  // The body talks back to feelings.
  if (c.feelings) {
    c.feelings.comfort = clamp((c.feelings.comfort || 0) + (b.comfort - (c.feelings.comfort || 0)) * Math.min(1, dt * 0.05), 0, 100);
    if (b.shivering) c.feelings.fear = clamp((c.feelings.fear || 0) + dt * 0.7, 0, 100);
    if (b.butterflies > 55) c.feelings.joy = clamp((c.feelings.joy || 0) + dt * 0.8, 0, 100);
    if (senses.light < 0.18 && !inside && (c.bravery || 50) < 45)
      c.feelings.fear = clamp((c.feelings.fear || 0) + dt * 0.5, 0, 100);
  }

  // Sensory learning: associations strengthen from lived pairings with
  // diminishing returns, and fade slowly toward baseline when unpaired.
  const a = m.associations;
  const BASELINE = { berrySmell: 0.4, riverSound: 0.1, homeSmell: 0.1, rain: 0.1, caretakerTouch: 0.1 };
  for (const key of Object.keys(BASELINE))
    a[key] = clamp(a[key] + (BASELINE[key] - a[key]) * Math.min(1, dt * 0.0009), -1, 1);
  const learn = (key, rate) => {
    a[key] = clamp(a[key] + dt * rate * (rate > 0 ? 1 - Math.max(0, a[key]) : 1 + Math.min(0, a[key])), -1, 1);
  };
  if (senses.berrySmell > 0.3 && finite(c.hunger, 60) < 60) learn("berrySmell", 0.004);
  if (/river/.test(senses.hearing))
    learn("riverSound", (c.bravery || 50) >= 45 && (f.fear || 0) < 45 ? 0.003 : -0.004);
  if (inside || /warm wood and home/.test(senses.smell)) learn("homeSmell", 0.005);
  if (e.weather === "rain" && !inside) learn("rain", b.comfort > 55 ? 0.002 : -0.004);

  // Salient sensory events interrupt thought and become memories.
  if (m.lastWeather && m.lastWeather !== e.weather && !sleeping) {
    if (e.weather === "storm")
      noteSensoryEvent(c, w, m, "A storm rolled over the clearing. The trees roared and I wanted shelter — and afterwards I will mend what it breaks.", -0.35, 0.9, true);
    else if (e.weather === "snow")
      noteSensoryEvent(c, w, m, "Snow began falling, soft and quiet. Winter touched my nose.", 0.25, 0.7, true);
    else if (e.weather === "rain")
      noteSensoryEvent(c, w, m, "Rain started pattering on the leaves and my ears. The air suddenly smelled of wet earth.", -0.1, 0.65, true);
    else if (e.weather === "clear" && (m.lastWeather === "rain" || m.lastWeather === "drizzle"))
      noteSensoryEvent(c, w, m, "The rain stopped. Sunlight and birdsong came back, and my fur began to dry.", 0.55, 0.65);
    else if (e.weather === "breeze")
      noteSensoryEvent(c, w, m, "A breeze ruffled my fur and carried new smells across the clearing.", 0.3, 0.5);
  }
  m.lastWeather = e.weather;
  const lightBand = senses.light < 0.18 ? "dark" : senses.light < 0.45 ? "dim" : "bright";
  if (m.lastLightBand && m.lastLightBand !== lightBand && !sleeping) {
    if (lightBand === "dark")
      noteSensoryEvent(c, w, m, "Darkness settled over the clearing. My ears and nose took over from my eyes.", -0.05, 0.65);
    else if (lightBand === "bright" && m.lastLightBand === "dark")
      noteSensoryEvent(c, w, m, "Light returned to the clearing and colours bloomed back into my eyes.", 0.6, 0.65);
  }
  m.lastLightBand = lightBand;
  const smellsBerries = senses.berrySmell > 0.4;
  if (smellsBerries && !m.smelledBerries && c.hunger < 70 && !sleeping)
    noteSensoryEvent(c, w, m, "A sweet berry smell reached my nose. My tummy noticed before I did.", 0.55, 0.6);
  m.smelledBerries = smellsBerries;

  // Attention: the most salient thing wins; body needs can shout loudest.
  const candidates = [
    { target: "the clearing", why: "looking around", salience: 0.25 },
  ];
  if (m.attention.startleTimer > 0)
    candidates.push({ target: m.attention.target, why: m.attention.why, salience: 0.95, mode: "startled" });
  if (senses.berrySmell > 0.35 && finite(c.hunger, 60) < 70)
    candidates.push({ target: "the smell of berries", why: "my nose found food", salience: 0.45 + senses.berrySmell * 0.4 + (70 - finite(c.hunger, 60)) / 160 });
  if (b.thirst > 62)
    candidates.push({ target: /river/.test(senses.hearing) ? "the sound of the river" : "a drink of water",
      why: "I am thirsty", salience: 0.55 + b.thirst / 250 });
  if (b.shivering || b.wetness > 0.6)
    candidates.push({ target: "shelter and warmth", why: "my body is cold and wet", salience: 0.93 });
  if (b.fatigue > 68)
    candidates.push({ target: "a place to rest", why: "my legs are heavy", salience: 0.72 });
  if (senses.nearestCreatureName && senses.nearestCreature >= 0 && senses.nearestCreature < 3)
    candidates.push({ target: senses.nearestCreatureName, why: "someone is close by", salience: 0.62 });
  if (c.inner?.caretaker?.presence === "present")
    candidates.push({ target: "the caretaker", why: "they are here with me", salience: 0.78 });
  if (riding)
    candidates.push({ target: "the spinning merry-go-round", why: "wind, colour and dizzy joy", salience: 0.9, mode: "absorbed" });
  if (senses.loudest > 0.75)
    candidates.push({ target: senses.hearing.split(",")[0], why: "it is the loudest thing here", salience: senses.loudest });
  candidates.sort((x, y) => y.salience - x.salience);
  const top = candidates[0];
  m.attention.timer -= dt;
  if (top.target !== m.attention.target && (top.salience > (m.attention.salience || 0) + 0.12 || m.attention.timer <= 0)) {
    m.attention.switches = Math.min(999, (m.attention.switches || 0) + 1);
    m.attention.target = top.target;
    m.attention.why = top.why;
    m.attention.salience = Math.round(top.salience * 100) / 100;
    m.attention.mode = top.mode || (top.salience > 0.75 ? "absorbed" : "curious");
    m.attention.timer = 4 + Math.random() * 5;
    if (top.salience > 0.6) m.attention.earPerkTimer = Math.max(m.attention.earPerkTimer, 2.5);
  } else if (top.target === m.attention.target) {
    m.attention.salience = Math.round(top.salience * 100) / 100;
    m.attention.why = top.why;
    if (m.attention.timer <= 0) m.attention.timer = 4 + Math.random() * 5;
  }

  m.lastSensoryThought = sensoryThought(c, m, w);
  bodySummary(c, m);
  return m;
}

/** How the felt body biases autonomous choices. */
export function embodimentActionBias(c, kind) {
  const m = c.embodiment;
  if (!isObj(m)) return 0;
  const b = m.body || {}, s = m.senses || {}, a = m.associations || {};
  let bias = 0;
  if (kind === "house" || kind === "home")
    bias += (s.weather === "storm" ? 18 : 0) + (b.shivering ? 16 : 0) + (b.wetness || 0) * 12 + Math.max(0, (b.fatigue || 0) - 45) * 0.22
      + (b.soreness || 0) * 0.12 + Math.max(0, (a.homeSmell || 0)) * 5;
  if (kind === "forage")
    bias += (s.berrySmell || 0) * 14 * (0.6 + Math.max(0, a.berrySmell || 0))
      + Math.max(0, 55 - finite(c.hunger, 60)) * 0.08;
  if (kind === "explore" || kind === "migrate")
    bias += ((s.light ?? 0.7) - 0.45) * 9 - (b.fatigue || 0) * 0.1
      - (s.weather === "rain" ? 6 : s.weather === "storm" ? 16 : s.weather === "snow" ? 5 : 0) - (b.soreness || 0) * 0.06;
  if (kind === "social" || kind === "care" || kind === "join")
    bias += (s.nearestCreatureName ? 4 : 0) + (b.butterflies || 0) * 0.04
      - Math.max(0, (b.fatigue || 0) - 65) * 0.12;
  if (kind === "learn")
    bias += (b.calm || 0) * 3 - (b.fatigue || 0) * 0.05;
  return bias;
}

/** Tired/sore bodies move slower; excited ones bounce along. */
export function bodySpeedFactor(c) {
  const b = c.embodiment?.body;
  if (!isObj(b)) return 1;
  return clamp(1 - Math.max(0, finite(b.fatigue, 0) - 45) * 0.006
    - finite(b.soreness, 0) * 0.0025 + finite(b.butterflies, 0) * 0.0012, 0.45, 1.15);
}

/** One compact chat-context part: senses, body, attention right now. */
export function embodimentContext(c, w) {
  const m = ensureEmbodiment(c, w);
  perceive(c, w);
  bodySummary(c, m);
  return short(
    `Senses and body (simulated) in ${environmentSummary(w)}: ${m.senses.summary} ` +
    `Taste: ${m.senses.taste}. Body: ${m.body.summary} ` +
    `Heartbeat about ${Math.round(m.body.heartbeat)} bpm, breathing ${Math.round(m.body.breathingRate)}/min. ` +
    `Attention: ${m.attention.target} (${m.attention.why}).`, 210);
}

export function embodimentSummary(c, w) {
  const m = ensureEmbodiment(c, w);
  perceive(c, w);
  bodySummary(c, m);
  return {
    environment: environmentSummary(w),
    senses: m.senses,
    body: m.body,
    attention: m.attention,
    associations: m.associations,
    recentSenses: m.recentSenses.slice(-4).reverse(),
    thought: m.lastSensoryThought,
  };
}
