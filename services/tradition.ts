import type { NatalChart, NatalProfile, TraditionMode } from "../types";
import { SIGNS, signIndex } from "./astroDisplay.js";
import { natalLongitude, normalizeAngle } from "./astroMath.js";

// Traditional domiciles in zodiac order. The MC is an independent point, even outside X.
const rulers = ["Marte","Venus","Mercurio","Luna","Sol","Mercurio",
  "Venus","Marte","Jupiter","Saturno","Saturno","Jupiter"];
export const topics = ["Identidad y cuerpo","Recursos","Entorno y aprendizaje","Hogar y raíces",
  "Creatividad y disfrute","Rutinas y trabajo","Vínculos y acuerdos","Recursos compartidos",
  "Viajes y creencias","Vocación y acción","Amistades y alianzas","Retiro y límites"];
export function wholeSigns(natal:NatalChart) {
  if (!natal.Asc) return null;
  const first = signIndex(natal.Asc.sign);
  const cusps = Array.from({length:12},(_,i)=>((first+i)%12)*30);
  const chart:NatalChart = Object.fromEntries(Object.entries(natal).map(([key,value])=>
    [key,{...value, house:1+(signIndex(value.sign)-first+12)%12}]));
  return {chart,cusps};
}

export function chartForLens(chart:NatalChart, profile:NatalProfile|null, mode:TraditionMode) {
  const whole = mode==="HELLENISTIC" && profile?.birth.timeKnown && profile.cusps && wholeSigns(chart);
  return whole ? {...whole, system:"W" as const} :
    {chart, cusps:profile?.cusps || null, system:profile?.birth.houseSystem};
}

export function hellenistic(chart:NatalChart, sect?:NatalProfile["sect"]) {
  const whole = wholeSigns(chart);
  if (!whole) return null;
  const houses = whole.cusps.map((longitude,i)=>{
    const sign = longitude/30;
    const ruler = rulers[sign];
    return {house:i+1,sign:SIGNS[sign],topic:topics[i],ruler,rulerHouse:whole.chart[ruler]?.house,
      occupants:Object.keys(whole.chart).filter(name=>whole.chart[name].house===i+1)};
  });
  const base = {houses,ascendantRuler:houses[0].ruler,sect};
  if (!sect || sect.borderline || !chart.Sol || !chart.Luna) return {...base,lots:null};
  const lon = (key:string)=>natalLongitude(chart[key].sign,chart[key].deg);
  const delta = (lon("Luna")-lon("Sol"))*(sect.sect==="day"?1:-1);
  const lot = (offset:number)=>{
    const value=normalizeAngle(lon("Asc")+offset);
    const i=Math.floor(value/30);
    return {sign:SIGNS[i],degree:value%30,house:1+(i-whole.cusps[0]/30+12)%12,ruler:rulers[i]};
  };
  return {...base,lots:{fortuna:lot(delta),espiritu:lot(-delta)}};
}
