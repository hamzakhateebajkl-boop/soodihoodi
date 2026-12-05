// Builds weather.json: night lows for the biggest Saudi cities, for the
// floating weather strip on the site (js/weather.js).
// Data: MET Norway Locationforecast 2.0 (free, commercial use allowed,
// CC BY 4.0, credit shown on the site). Their terms ask for an identifying
// User-Agent and caching; the workflow runs this every 3 hours, so each
// visitor reads the cached file and never calls MET directly.
// Run: node .github/scripts/weather.mjs   (Node 20+, no packages)

import { writeFile } from "node:fs/promises";

const UA = "SoodiHoodiWeather/1.0 https://soodihoodi.com";
const OUT = new URL("../../weather.json", import.meta.url);
const TZ = 3 * 3600e3; // Saudi Arabia, UTC+3, no daylight saving
const NIGHTS = 7;

// main: the cities the bubble flips through for Saudi visitors whose own
// location is unknown (Anan's list, Tabuk first: "Tabuk is the coldest").
// The others exist so a visitor's IP location can be matched to a city
// near them (js/weather.js picks the nearest within 150 km).
const CITIES = [
  { id: "tabuk", ar: "تبوك", en: "Tabuk", lat: 28.3835, lon: 36.5662, main: true },
  { id: "abha", ar: "أبها", en: "Abha", lat: 18.2164, lon: 42.5053, main: true },
  { id: "riyadh", ar: "الرياض", en: "Riyadh", lat: 24.7136, lon: 46.6753, main: true },
  { id: "madinah", ar: "المدينة", en: "Madinah", lat: 24.5247, lon: 39.5692, main: true },
  { id: "dammam", ar: "الدمام", en: "Dammam", lat: 26.4207, lon: 50.0888, main: true },
  { id: "makkah", ar: "مكة", en: "Makkah", lat: 21.3891, lon: 39.8579, main: true },
  { id: "jeddah", ar: "جدة", en: "Jeddah", lat: 21.4858, lon: 39.1925, main: true },
  { id: "hail", ar: "حائل", en: "Hail", lat: 27.5114, lon: 41.7208 },
  { id: "buraydah", ar: "بريدة", en: "Buraydah", lat: 26.326, lon: 43.975 },
  { id: "sakaka", ar: "سكاكا", en: "Sakaka", lat: 29.9697, lon: 40.2064 },
  { id: "arar", ar: "عرعر", en: "Arar", lat: 30.9753, lon: 41.0381 },
  { id: "qurayyat", ar: "القريات", en: "Al Qurayyat", lat: 31.3317, lon: 37.3428 },
  { id: "hafar", ar: "حفر الباطن", en: "Hafar Al-Batin", lat: 28.4328, lon: 45.9708 },
  { id: "jubail", ar: "الجبيل", en: "Jubail", lat: 27.0046, lon: 49.646 },
  { id: "ahsa", ar: "الأحساء", en: "Al-Ahsa", lat: 25.3833, lon: 49.5867 },
  { id: "kharj", ar: "الخرج", en: "Al-Kharj", lat: 24.1556, lon: 47.312 },
  { id: "dawadmi", ar: "الدوادمي", en: "Dawadmi", lat: 24.5077, lon: 44.3924 },
  { id: "alula", ar: "العلا", en: "AlUla", lat: 26.6085, lon: 37.9232 },
  { id: "yanbu", ar: "ينبع", en: "Yanbu", lat: 24.089, lon: 38.0637 },
  { id: "taif", ar: "الطائف", en: "Taif", lat: 21.2703, lon: 40.4158 },
  { id: "baha", ar: "الباحة", en: "Al Baha", lat: 20.0129, lon: 41.4677 },
  { id: "bisha", ar: "بيشة", en: "Bisha", lat: 19.9837, lon: 42.6052 },
  { id: "najran", ar: "نجران", en: "Najran", lat: 17.4924, lon: 44.1277 },
  { id: "jazan", ar: "جازان", en: "Jazan", lat: 16.8892, lon: 42.5511 },
];

// Local calendar date (YYYY-MM-DD) of a UTC timestamp in Saudi time.
const localDay = (ms) => new Date(ms + TZ).toISOString().slice(0, 10);

// A "night" belongs to the evening it starts on: 18:00 that day to 09:00
// the next morning, local time.
function nightOf(ms) {
  const h = new Date(ms + TZ).getUTCHours();
  if (h >= 18) return localDay(ms);
  if (h < 9) return localDay(ms - 24 * 3600e3);
  return null;
}

async function fetchCity(c) {
  const url = `https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=${c.lat.toFixed(4)}&lon=${c.lon.toFixed(4)}`;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const r = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" } });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return await r.json();
    } catch (e) {
      if (attempt === 3) throw new Error(`${c.en}: ${e.message}`);
      await new Promise((ok) => setTimeout(ok, 2000 * attempt));
    }
  }
}

function nightLows(json, nowMs) {
  const lows = new Map();
  const add = (night, t) => {
    if (night == null || typeof t !== "number") return;
    const cur = lows.get(night);
    if (cur == null || t < cur) lows.set(night, t);
  };
  for (const step of json.properties.timeseries) {
    const ms = Date.parse(step.time);
    if (ms < nowMs - 3600e3) continue;
    add(nightOf(ms), step.data?.instant?.details?.air_temperature);
    // 6-hour minimum, only when the whole 6 hours sit inside one night.
    const min6 = step.data?.next_6_hours?.details?.air_temperature_min;
    const n = nightOf(ms);
    if (n != null && n === nightOf(ms + 6 * 3600e3 - 1)) add(n, min6);
  }
  const today = nightOf(nowMs) ?? localDay(nowMs);
  return [...lows.entries()]
    .filter(([d]) => d >= today)
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .slice(0, NIGHTS)
    .map(([d, t]) => ({ d, low: Math.round(t) }));
}

const now = Date.now();
const cities = [];
for (const c of CITIES) {
  const nights = nightLows(await fetchCity(c), now);
  if (nights.length < 3) throw new Error(`${c.en}: only ${nights.length} nights in forecast`);
  const coldest = nights.reduce((a, b) => (b.low < a.low ? b : a));
  cities.push({ id: c.id, ar: c.ar, en: c.en, lat: c.lat, lon: c.lon, main: !!c.main, tonight: nights[0].low, coldest, nights });
  await new Promise((ok) => setTimeout(ok, 250)); // be gentle with the free service
}

const out = {
  updated: new Date(now).toISOString(),
  source: "MET Norway",
  license: "CC BY 4.0",
  cities,
};
await writeFile(OUT, JSON.stringify(out, null, 1) + "\n");
console.log(cities.map((c) => `${c.en}: tonight ${c.tonight}°, coldest ${c.coldest.low}° (${c.coldest.d})`).join("\n"));
