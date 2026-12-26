export const THEMES = [
  { id: "nebula", name: "Nebulosa", label: "LA SEÑAL ORIGINAL", note: "Violeta profundo, cian y vidrio de nave.", colors: ["#100b19", "#deb5fa", "#83d4e8"] },
  { id: "garden", name: "Jardín LCD", label: "UNA CONSOLA AL SOL", note: "Marfil, verde bosque y memoria de bolsillo.", colors: ["#f3f0e4", "#245346", "#c7d6b7"] },
  { id: "observatory", name: "Observatorio", label: "TURNO DE NOCHE", note: "Grafito, ámbar y un cielo de cobre.", colors: ["#15191a", "#f3c180", "#8fc9c2"] },
  { id: "bloom", name: "Club Floral", label: "EDICIÓN DE VERANO", note: "Celeste, vainilla, rosa y verde cancha.", colors: ["#a6d5fc", "#ffe58c", "#ff9fba", "#126642"] },
] as const;
export type AppTheme = (typeof THEMES)[number]["id"];
export type ReadingSize = "comfortable" | "large" | "extra";
export type AppearancePanel = "nova" | "theme" | "reading";
export type LightMode = "light"|"dark";
export interface Appearance { theme: AppTheme; reading: ReadingSize; calm: boolean; light:LightMode }
export function normalizeAppearance(saved?:Partial<Appearance>|null):Appearance {
  const theme=THEMES.find(t => t.id===saved?.theme)?.id || "nebula";
  return {
    theme,
    light:saved?.light==="light"||saved?.light==="dark" ? saved.light :
      theme==="garden"||theme==="bloom" ? "light":"dark",
    reading:saved?.reading==="large"||saved?.reading==="extra" ? saved.reading:"comfortable",
    calm:saved?.calm===true,
  };
}
export function restoreAppearance(): Appearance {
  try {
    const saved = JSON.parse(localStorage.getItem("astropocket.appearance.v1") || "null");
    return normalizeAppearance(saved);
  } catch { return normalizeAppearance(); }
}
