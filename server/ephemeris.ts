import { createSwissEph, houseOf, Body, type SwissEph } from "@kuntay/swisseph";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import {
  BODIES,
  calculateAspects,
  normalizeAngle,
  signedAngle,
  refineCrossing,
  searchContacts as findCrossings,
  validDate,
} from "../services/astroMath.js";
import { SIGNS } from "../services/astroDisplay.js";
import type { MoonCycle, NatalChart, TransitPlanet, TransitEvent } from "../types";

export const ENGINE = {
  name: "Swiss Ephemeris",
  version: "2.10.03",
  zodiac: "tropical",
  frame: "geocéntrico aparente · equinoccio de fecha",
  range: "1900–2100",
  dataset: "DE441 · archivos locales .se1",
  reference:
    "https://horoscopes.astro-seek.com/jpl-de431-ephemeris-astrology-online-tables",
};
const require = createRequire(import.meta.url);
// All requests use the same immutable tropical/geocentric settings. No caller can set sidereal or topocentric state.
let failure = "";
const loaded: Promise<SwissEph | null> = (async () => {
  const manifest = JSON.parse(
    await readFile(
      require.resolve("@kuntay/swisseph-data/manifest.json"),
      "utf8",
    ),
  );
  const files: Record<string, Uint8Array> = {};
  for (const file of ["sepl_18.se1", "semo_18.se1", "seas_18.se1"]) {
    const bytes = await readFile(
      require.resolve("@kuntay/swisseph-data/" + file),
    );
    const expected = manifest.files.find(
      (entry: { file: string }) => entry.file === file,
    );
    if (
      !expected ||
      createHash("sha256").update(bytes).digest("hex") !== expected.sha256
    )
      throw new Error("Archivo de efemérides inválido.");
    files[file] = bytes;
  }
  const swe = await createSwissEph({ files });
  if (swe.calc(swe.julianDay(2026, 1, 1, 12), Body.Sun).ephemeris !== "swiss")
    throw new Error("No se cargaron las efemérides completas.");
  return swe;
})().catch((error) => {
  failure =
    error instanceof Error ? error.message : "No se pudo cargar el motor.";
  return null;
});
export async function getEphemeris() {
  const swe = await loaded;
  if (!swe) throw new Error("Efemérides locales no disponibles. " + failure);
  return swe;
}
const julianDay = (date: Date) => date.getTime() / 86400000 + 2440587.5;
function position(swe: SwissEph, name: string, date: Date) {
  if (!BODIES.includes(name as (typeof BODIES)[number]))
    throw new Error("Planeta no soportado.");
  const value = swe.calc(julianDay(date), Body[name as keyof typeof Body]);
  if (value.ephemeris !== "swiss" || value.warning)
    throw new Error(
      "La posición no pudo calcularse con las efemérides locales completas.",
    );
  return value;
}
// Primary phases are roots of the apparent Moon − Sun longitude difference.
// https://aa.usno.navy.mil/faq/moon_phases
function lunarCycle(swe:SwissEph, instant:Date, elongation:number):MoonCycle {
  const phases = ["Luna nueva","Creciente","Cuarto creciente","Gibosa creciente",
    "Luna llena","Gibosa menguante","Cuarto menguante","Menguante"];
  const upcoming: MoonCycle["upcoming"] = [];
  const separation = (t:number) => {
    const d = new Date(t);
    return normalizeAngle(position(swe,"Moon",d).longitude-position(swe,"Sun",d).longitude);
  };
  let a = instant.getTime(), previous = elongation;
  const end = Math.min(Date.UTC(2101,0,1)-1, a+34*86400000);
  while (a<end && upcoming.length<4) {
    const b = Math.min(a+2*86400000,end);
    const next = separation(b);
    if (Math.floor(previous/90)!==Math.floor(next/90)) {
      const angle = Math.floor(next/90)*90;
      const time = refineCrossing(a,b,t=>signedAngle(separation(t)-angle));
      const d = new Date(time);
      const lon = position(swe,"Moon",d).longitude;
      upcoming.push({date:d.toISOString(),phase:phases[angle/45],angle,
        sign:SIGNS[Math.floor(lon/30)],signDegree:lon%30});
    }
    previous=next;
    a=b;
  }
  return {elongation, phase:phases[Math.round(elongation/45)%8], upcoming};
}

export async function snapshot(date: string, natal: NatalChart, cusps?: number[] | null) {
  const swe = await getEphemeris();
  const instant = validDate(date);
  const transits: TransitPlanet[] = BODIES.map((name) => {
    const value = position(swe, name, instant);
    return {
      name,
      longitude: value.longitude,
      sign: SIGNS[Math.floor(value.longitude / 30)],
      signDegree: value.longitude % 30,
      isRetrograde: value.longitudeSpeed < 0,
      speed: value.longitudeSpeed,
      ...(cusps?.length === 12 ? {natalHouse:houseOf(value.longitude,cusps)} : {}),
    };
  });
  return {
    date: instant.toISOString(),
    engine: ENGINE,
    transits,
    aspects: calculateAspects(transits, natal),
    moon: lunarCycle(swe,instant,normalizeAngle(transits[1].longitude-transits[0].longitude)),
    limitations: [
      ...(cusps?.length === 12 ? [] : ["Sin cúspides natales verificadas. No inferir casas de tránsito."]),
    ],
  };
}
export async function searchTransits(
  natal: NatalChart,
  from: string,
  to: string,
  planets?: string[],
  signal?: AbortSignal,
  onAll?: (events:TransitEvent[])=>void,
) {
  const swe = await getEphemeris();
  // Each sample asks for longitude and instantaneous velocity at the same instant.
  let latest: { planet:string; time:number; value:ReturnType<typeof position> } | undefined;
  function read(planet:string,date:Date) {
    const time=date.getTime();
    if (!latest || latest.planet!==planet || latest.time!==time)
      latest={planet,time,value:position(swe,planet,date)};
    return latest.value;
  }
  return findCrossings(
    natal,
    from,
    to,
    planets,
    signal,
    (name, date) => read(name,date).longitude,
    (name, date) => read(name,date).longitudeSpeed,
    onAll,
  );
}
export async function housesAt(
  date: string,
  latitude: number,
  longitude: number,
  system: "P" | "W" | "E",
) {
  const swe = await getEphemeris();
  return swe.houses(julianDay(validDate(date)), latitude, longitude, system);
}
