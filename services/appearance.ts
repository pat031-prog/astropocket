export const THEMES = [
  { id: "nebula", name: "Nebulosa", place:"Puerto orbital", label: "01 / PUERTO ORBITAL", note: "Cristal violeta, neón y cielo de algodón.", colors: ["#7665fe", "#f99bd4", "#83f4ff"] },
  { id: "garden", name: "Jardín LCD", place:"Lago Esmeralda", label: "02 / LAGO ESMERALDA", note: "Verde bosque, lima y luciérnagas.", colors: ["#12493d", "#b6ec6d", "#69e4c8"] },
  { id: "observatory", name: "Observatorio", place:"Sierra del Cobre", label: "03 / SIERRA DEL COBRE", note: "Latón, tinta azul y roca volcánica.", colors: ["#173450", "#ffa15b", "#79ccc9"] },
  { id: "bloom", name: "Club Floral", place:"Bahía Dalia", label: "04 / BAHÍA DALIA", note: "Celeste, vainilla y rosa de verano.", colors: ["#a6d5fc", "#ffe58c", "#ff9fba", "#126642"] },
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
