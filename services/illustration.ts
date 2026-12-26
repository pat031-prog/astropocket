import type {Aspect, SkySnapshot, TransitSearch} from "../types.js";
import {aspectName,planetName} from "./astroDisplay.js";

export const geometry = {
  Conjunction:[0,"Dos temas se juntan","Si Venus y Mercurio coinciden, una charla puede ser el lugar donde expresar cariño."],
  Sextile:[60,"Una oportunidad para explorar","Como cuando te invitan a colaborar y dar el primer paso depende de vos."],
  Square:[90,"Dos direcciones en tensión","Imaginá que querés avanzar con un proyecto y también descansar. ¿Qué límite te permitiría sostener ambos?"],
  Trine:[120,"Dos recursos que se ayudan","Como cuando una habilidad que ya tenés facilita una tarea que parecía nueva."],
  Opposition:[180,"Dos extremos de un mismo eje","Imaginá un acuerdo entre tu tiempo personal y lo que compartís con alguien. ¿Qué necesita cada parte?"],
} as const;
export type Drawing =
  | {kind:"aspect"; type:Aspect["type"]; transit:string; natal:string; angle:number; date:string; example:boolean; source:"natal"|"sky"|"forecast"}
  | {kind:"moon"; phase:string; angle:number; date:string};

export const normalized=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
export function drawingFor(answer:string,question:string,skies:SkySnapshot[],windows:TransitSearch[],natal:Aspect[],example:boolean):Drawing|undefined{
  const words=normalized(answer);
  const ask=normalized(question);
  const data:Drawing[]=[];
  for (const window of windows)for(const a of window.events) data.push({kind:"aspect",type:a.type,angle:geometry[a.type][0],transit:planetName(a.transitingPlanet),natal:planetName(a.natalPlanet),source:"forecast",date:a.date,example});
  for(const sky of skies){
    if(sky.moon && words.includes(normalized(sky.moon.phase))){
      data.push({kind:"moon",phase:sky.moon.phase,angle:sky.moon.elongation,date:sky.date});
    }
    for(const a of sky.aspects)data.push({kind:"aspect",type:a.type,angle:a.angleDiff,transit:planetName(a.transitingPlanet),natal:planetName(a.natalPlanet),source:"sky",date:sky.date,example});
  }
  const natalOnly=/carta natal|aspectos natales|en mi carta/.test(ask)&&!/transito|hoy|semana|mes/.test(ask);
  const birth=natal.map((a):Drawing=>({kind:"aspect",type:a.type,angle:a.angleDiff,transit:planetName(a.transitingPlanet),natal:planetName(a.natalPlanet),source:"natal",date:"",example}));
  const sorted=natalOnly?birth:/transito|hoy|semana|proxim|manana/.test(ask)?data:[...data,...birth];
  for(const sentence of words.split(/[.!?\n]/)){
    const tokens=" "+sentence.replace(/[^a-z0-9]+/g," ")+" ";
    const matches=sorted.filter(d=>{
      if(d.kind==="moon")return sentence.includes(normalized(d.phase));
      const type=normalized(aspectName(d.type));
      if(!sentence.includes(type))return false;
      const has=(s:string)=>tokens.includes(" "+normalized(s)+" ");
      return has(d.transit)&&has(d.natal)&&(d.transit!==d.natal||tokens.split(" ").filter(t=>t===normalized(d.natal)).length>=2);
    });
    const unique=Array.from(new Map(matches.map(d=>[JSON.stringify(d),d])).values());
    if(!unique.length)continue;
    const datePattern=/\b(\d{1,2})[/-](\d{1,2})[/-](\d{4})\b/;
    const dates=unique.filter(d=>{
      if(!d.date)return false;
      const local=new Date(Date.parse(d.date)-3*3600000);
      const [day,month,year]=[local.getUTCDate(),local.getUTCMonth()+1,local.getUTCFullYear()];
      const numeric=sentence.match(datePattern);
      const name=local.toLocaleDateString("es-AR",{month:"long",timeZone:"UTC"});
      return numeric ? +numeric[1]===day&&+numeric[2]===month&&+numeric[3]===year :
        new RegExp("\\b0?"+day+" de "+name+"(?! de (?!"+year+")\\d{4})\\b").test(sentence);
    });
    if(dates.length===1)return dates[0];
    if(unique.length===1&&(!unique[0].date||!datePattern.test(sentence)&&!/\b\d{1,2} de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)\b/.test(sentence)))return unique[0];
  }
}
export function validDrawing(d:unknown):d is Drawing {
  if(!d||typeof d!=="object")return false;
  const value=d as Drawing;
  if(!Number.isFinite(value.angle)||typeof value.date!=="string")return false;
  if(value.date&&!Number.isFinite(Date.parse(value.date)))return false;
  return value.kind==="moon"?!!value.date&&typeof value.phase==="string"&&value.angle>=0&&value.angle<=360:
    value.kind==="aspect"&&typeof value.type==="string"&&Object.hasOwn(geometry,value.type)&&typeof value.transit==="string"&&typeof value.natal==="string"&&
    typeof value.example==="boolean"&&(value.source==="natal"?!value.date:!!value.date)&&
    ["sky","forecast","natal"].includes(value.source)&&value.angle>=0&&value.angle<=180;
}
