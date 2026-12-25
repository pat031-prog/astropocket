import type { TransitPlanet } from "../types";
import { formatDegree, planetName, signName } from "./astroDisplay";

export type NovaActivity = "idle" | "listening" | "scanning" | "speaking" | "success" | "warning";
export type NovaGesture = "happy" | "star" | "recovering";
export type NovaMood = NovaActivity | NovaGesture | "sleeping" | "dragging" | "curious";
export const GESTURE_MS = { happy: 1450, star: 2450, recovering: 750 };
export const HOLD_MS = 520;

export function moodFor(activity: NovaActivity, gesture: NovaGesture | null, dragging: boolean, rest: "idle" | "curious" | "sleeping"): NovaMood {
  if (dragging) return "dragging";
  if (gesture) return gesture;
  return activity === "idle" ? rest : activity;
}

export function planetSignal(nova: {planet: string; question: string}, sky?: TransitPlanet[]) {
  const body = sky?.find(planet => planet.name === nova.planet);
  if (!body || !Number.isFinite(body.signDegree)) return null;
  const name = planetName(body.name);
  const position = `${name} en ${signName(body.sign)} · ${formatDegree(body.signDegree)}${body.isRetrograde ? " ℞" : ""}`;
  return {
    name, position,
    prompt: `Mirá el tránsito de ${name === "Luna" ? "la Luna" : name} en la fecha del visor y sus contactos con mi carta. ${nova.question}`,
  };
}
