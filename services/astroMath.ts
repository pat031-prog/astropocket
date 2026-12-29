import type {Aspect,NatalChart,TransitEvent,TransitPlanet,TransitSearch,SkyChange} from "../types.js";
import {SIGNS,signIndex} from "./astroDisplay.js";

export const BODIES = [
  "Sun",
  "Moon",
  "Mercury",
  "Venus",
  "Mars",
  "Jupiter",
  "Saturn",
  "Uranus",
  "Neptune",
  "Pluto",
] as const;
export const ASPECTS: {
  type: Aspect["type"];
  angle: number;
  orb: number;
  nature: Aspect["nature"];
}[] = [
  { type: "Conjunction", angle: 0, orb: 8, nature: "Neutral" },
  { type: "Sextile", angle: 60, orb: 4, nature: "Soft" },
  { type: "Square", angle: 90, orb: 7, nature: "Hard" },
  { type: "Trine", angle: 120, orb: 7, nature: "Soft" },
  { type: "Opposition", angle: 180, orb: 8, nature: "Hard" },
];
export const normalizeAngle = (angle: number) => ((angle % 360) + 360) % 360;

// Approximation from the geocentric Moon–Sun longitude difference.
export function illuminatedPercent(angle:number){
  return Math.round(50*(1-Math.cos(normalizeAngle(angle)*Math.PI/180)));
}
export function lunarPhase(degrees:number){
  const angle=normalizeAngle(degrees);
  const percent=illuminatedPercent(angle);
  if(percent===0)return "Luna nueva";
  if(percent===100)return "Luna llena";
  if(percent===50)return angle<180?"Cuarto creciente":"Cuarto menguante";
  if(percent>50)return angle<180?"Gibosa creciente":"Gibosa menguante";
  return angle<180?"Creciente":"Menguante";
}
export const signedAngle = (angle: number) => normalizeAngle(angle + 180) - 180;
export const angularDistance = (a: number, b: number) =>
  Math.abs(signedAngle(a - b));
export function validDate(value: Date | string) {
  const date = new Date(value);
  if (
    !Number.isFinite(date.getTime()) ||
    date.getUTCFullYear() < 1900 ||
    date.getUTCFullYear() > 2100
  )
    throw new Error("Elegí una fecha entre 1900 y 2100.");
  return date;
}
export function natalLongitude(sign: string, degree: number) {
  const index = signIndex(sign);
  if (index < 0 || !Number.isFinite(degree) || degree < 0 || degree >= 30)
    throw new Error("Posición natal inválida.");
  return index * 30 + degree;
}
export function calculateAspects(
  transits: TransitPlanet[],
  natal: NatalChart,
): Aspect[] {
  const result: Aspect[] = [];
  for (const transit of transits)
    for (const [name, position] of Object.entries(natal)) {
      const longitude = natalLongitude(position.sign, position.deg);
      const distance = angularDistance(transit.longitude, longitude);
      for (const definition of ASPECTS) {
        const orb = Math.abs(distance - definition.angle);
        if (orb <= definition.orb) {
          // Instantaneous derivative of | |Δλ| − aspect |, including the 0° seam.
          const speed = transit.speed;
          const direction = Math.sign(signedAngle(transit.longitude - longitude));
          const phase = orb < 1e-5 ? "exact" : speed == null ? undefined :
            Math.abs(speed) < 1e-7 ? "stationary" :
            (distance - definition.angle) * direction * speed < 0 ? "applying" : "separating";
          result.push({
            transitingPlanet: transit.name,
            natalPlanet: name,
            type: definition.type,
            orb: Number(orb.toFixed(4)),
            nature: definition.nature,
            angleDiff: distance,
            ...(phase ? {phase} : {}),
            ...(phase === "applying" || phase === "separating" ? {applying:phase === "applying"} : {}),
          });
          break;
        }
      }
    }
  return result.sort((a, b) => a.orb - b.orb);
}

export function natalAspects(natal: NatalChart) {
  const entries = Object.entries(natal);
  return entries.flatMap(([name,p],i) => calculateAspects([{
    name, sign:p.sign, signDegree:p.deg, longitude:natalLongitude(p.sign,p.deg),
    isRetrograde:!!p.retrograde,
  }], Object.fromEntries(entries.slice(i + 1)))).sort((a,b)=>a.orb-b.orb);
}

// The caller supplies a bracket containing a single continuous crossing.
export function refineCrossing(a:number, b:number, value:(time:number)=>number) {
  const start = value(a);
  if (start === 0) return a;
  if (value(b) === 0) return b;
  while (b-a > 100) {
    const mid = Math.floor((a+b)/2);
    if (start * value(mid) <= 0) b = mid;
    else a = mid;
  }
  return Math.round((a+b)/2);
}

export async function searchContacts(
  natal: NatalChart,
  from: string,
  to: string,
  planets: string[] = ["Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"],
  signal: AbortSignal | undefined,
  longitudeAt: (name: string, date: Date) => number,
  speedAt?: (name: string, date: Date) => number,
  onAll?: (events:TransitEvent[])=>void,
): Promise<TransitSearch> {
  const first = validDate(from).getTime();
  const last = validDate(to).getTime();
  if (last <= first || last - first > 366 * 86400000)
    throw new Error("El intervalo debe ser de 1 a 366 días.");
  if (
    !planets.length ||
    planets.length > 10 ||
    planets.some((name) => !BODIES.includes(name as (typeof BODIES)[number]))
  )
    throw new Error("Selección de planetas inválida.");
  if (planets.includes("Moon") && last - first > 31 * 86400000)
    throw new Error("Buscá la Luna en intervalos de hasta 31 días.");
  const natalPoints = Object.entries(natal).map(([name, p]) => ({
    name,
    longitude: natalLongitude(p.sign, p.deg),
  }));
  const events: TransitEvent[] = [];
  const changes: SkyChange[] = [];
  const step = 6 * 3600000;
  for (const planet of new Set(planets)) {
    const longitude = (time:number) => longitudeAt(planet,new Date(time));
    const speed = (time:number) => speedAt ? speedAt(planet,new Date(time)) :
      signedAngle(longitude(time+60000)-longitude(time-60000))*720;
    const samples: { time: number; longitude: number }[] = [];
    let previousSpeed = speed(first);
    for (let time = first; time <= last + step; time += step) {
      if (signal?.aborted) throw new DOMException("Cancelado", "AbortError");
      const instant = Math.min(last, time);
      const currentSpeed = instant === first ? previousSpeed : speed(instant);
      const previous = samples.at(-1);
      if (previous && (previousSpeed * currentSpeed < 0 || (currentSpeed === 0 && previousSpeed !== 0))) {
        const station = refineCrossing(previous.time, instant, speed);
        const lon = longitude(station);
        // Split the interval here so two passages on opposite sides of a station survive.
        if (station > previous.time && station < instant) samples.push({time:station,longitude:lon});
        changes.push({date:new Date(station).toISOString(),planet,kind:"station",longitude:lon,
          sign:SIGNS[Math.floor(lon/30)],retrograde:previousSpeed > 0});
      }
      previousSpeed = currentSpeed;
      samples.push({time:instant,longitude:longitude(instant)});
      if (instant === last) break;
      if (samples.length % 120 === 0)
        await new Promise((resolve) => setTimeout(resolve, 0));
    }
    for (let i=1; i<samples.length; i++) {
      const a = samples[i-1], b = samples[i];
      const before = Math.floor(a.longitude/30), after = Math.floor(b.longitude/30);
      if (before === after) continue;
      const retrograde = signedAngle(b.longitude-a.longitude)<0;
      const boundary = (retrograde ? before : after)*30;
      const ingress = refineCrossing(a.time,b.time,t=>signedAngle(longitude(t)-boundary));
      changes.push({date:new Date(ingress).toISOString(), planet, kind:"ingress",
        sign:SIGNS[after], retrograde, longitude:boundary});
    }
    for (const natalPoint of natalPoints)
      for (const definition of ASPECTS) {
        const targets =
          definition.angle === 0 || definition.angle === 180
            ? [definition.angle]
            : [definition.angle, -definition.angle];
        for (const target of targets)
          for (let i = 1; i < samples.length; i++) {
            const error = (longitude: number) =>
              signedAngle(longitude - natalPoint.longitude - target);
            const a = samples[i - 1].time;
            const b = samples[i].time;
            const ea = error(samples[i - 1].longitude);
            const eb = error(samples[i].longitude);
            if (ea * eb > 0 || Math.abs(ea - eb) > 180) continue;
            const time = refineCrossing(a,b,t=>error(longitudeAt(planet,new Date(t))));
            if (
              events.some(
                (event) =>
                  event.transitingPlanet === planet &&
                  event.natalPlanet === natalPoint.name &&
                  event.type === definition.type &&
                  Date.parse(event.date) === time,
              )
            )
              continue;
            const longitude = longitudeAt(planet, new Date(time));
            const velocity = speed(time);
            events.push({
              id: `${planet}-${natalPoint.name}-${definition.type}-${time}`,
              date: new Date(time).toISOString(),
              transitingPlanet: planet,
              natalPlanet: natalPoint.name,
              type: definition.type,
              longitude,
              retrograde: velocity < 0,
              orb: Math.abs(error(longitude)),
            });
          }
      }
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  events.sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
  onAll?.(events);
  return {
    from: new Date(first).toISOString(),
    to: new Date(last).toISOString(),
    planets: [...new Set(planets)],
    events: events.slice(0, 100),
    total: events.length,
    truncated: events.length > 100,
    changes: changes.sort((a,b)=>Date.parse(a.date)-Date.parse(b.date)),
  };
}
