import type { ChatMessage, NatalChart, NatalProfile, SkySnapshot, TraditionMode } from "../types.js";
import {formatDegree,planetName,signIndex,signName} from "./astroDisplay.js";
import {askedBodies,focusFor,focusLabel,facts,readingLine,reflection,threadFor,threads} from "./skyFocus.js";
import {hellenistic,topics} from "./tradition.js";
import {profiles,type Companion} from "./personality.js";

const elements = [
  ["Fuego","dar el primer paso","iniciativa"],
  ["Tierra","hacer algo concreto","estabilidad"],
  ["Aire","ponerlo en palabras","intercambio"],
  ["Agua","dar lugar a lo que sentís","contención"],
];
const titles={today:"Hoy",natal:"Sol y Luna",lord:"Regente",moon:"Ciclo lunar"};
export type Perspective=keyof typeof titles;
export const perspectives=Object.entries(titles) as [Perspective,string][];
type Input={chart:NatalChart;profile:NatalProfile|null;sky:SkySnapshot|null;example:boolean;mode:TraditionMode;messages:ChatMessage[];design:Companion};
export type Reading={
  heading:string; fact:string; detail:string; thought:string; prompt?:string; map:"natal"|"sky"; angle?:number;
};
const position=(p:NatalChart[string])=>signName(p.sign)+" · "+formatDegree(p.deg);

export function perspective(page:Perspective,{chart,profile,sky,example,mode,messages,design}:Input):Reading {
  const sample=example?"Con la carta de ejemplo, ":"Con mi carta, ";
  if(page==="natal"){
    const sun=chart.Sol, moon=chart.Luna;
    const a=sun&&elements[signIndex(sun.sign)%4], b=moon&&elements[signIndex(moon.sign)%4];
    if(!a||!b)return {heading:"Sol y Luna",fact:"Faltan posiciones",detail:"Calculá la carta para leer ambos puntos.",thought:"",map:"natal"};
    const detail="Sol en "+position(sun)+" · Luna en "+position(moon);
    return {heading:"Sol y Luna",fact:a===b?"Doble "+a[0].toLowerCase():a[0]+" y "+b[0].toLowerCase(),detail,
      thought:"El Sol en "+signName(sun.sign)+" invita a "+a[1]+". La Luna en "+signName(moon.sign)+" busca "+b[2]+
        (a===b?". ¿Cuándo te sirve ese ritmo y cuándo te conviene probar otro?":". ¿Cómo les darías lugar a los dos en una decisión cotidiana?"),
      prompt:sample+"ayudame a comparar el Sol y la Luna desde una mirada psicológica. "+detail+". Dame un ejemplo de una decisión concreta y otra interpretación posible.",
      map:"natal"};
  }
  if(page==="lord"){
    const whole=profile?.birth.timeKnown&&profile.cusps&&chart.Asc?hellenistic(chart,profile.sect):null;
    if(!whole)return {heading:"Astrología helenística",fact:"Regente del Ascendente",detail:"Hace falta una hora de nacimiento confirmada para ubicar la casa del regente.",
      thought:"En signos enteros, el signo que asciende ocupa toda la primera casa. El planeta que rige ese signo da una pista sobre el rumbo de la carta.",map:"natal"};
    const lord=whole.ascendantRuler,house=whole.houses[0].rulerHouse;
    const sect=profile?.sect;
    const detail="Ascendente en "+whole.houses[0].sign+" · Signos enteros"+
      (sect&&!sect.borderline?(sect.sect==="day"?" · Carta diurna":" · Carta nocturna"):"");
    const fact=planetName(lord)+(house?" en casa "+house:" rige el Ascendente");
    return {heading:"Regente del Ascendente",fact,detail,
      thought:house?"El regente conecta la primera casa con un tema de la casa "+house+" — "+topics[house-1].toLowerCase()+". ¿Qué decisión reciente lleva tu firma en ese ámbito?":"Falta la posición del regente para ubicarlo en una casa.",
      prompt:house?sample+"miremos el regente del Ascendente con signos enteros. "+detail+". "+fact+". ¿Cómo trabajan juntas esas casas? Usá la secta sólo si está confirmada.":undefined,map:"natal"};
  }
  const waiting:Reading={heading:titles[page],fact:"Cielo por calcular",detail:"Todavía no hay posiciones para esta hora. Podés revisar el estado en Cielo.",thought:"",map:"sky"};
  if(!sky)return waiting;
  if(page==="moon"){
    const cycle=sky.moon;
    if(!cycle)return waiting;
    const next=cycle.upcoming.filter(p=>Date.parse(p.date)>Date.parse(sky.date)).sort((a,b)=>Date.parse(a.date)-Date.parse(b.date))[0];
    const future=next?next.phase+" en "+signName(next.sign)+" · "+new Date(next.date).toLocaleString("es-AR",{timeZone:"Etc/GMT+3",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit",hour12:false})+" ART":"";
    const angle=(cycle.elongation%360+360)%360;
    return {heading:"Ciclo lunar",fact:cycle.phase,angle,detail:future?"Próxima fase · "+future:"Separación Sol–Luna · "+angle.toFixed(1)+"°",
      thought:angle<180?"La parte iluminada crece. Elegí algo pequeño para empezar y un cambio que te gustaría observar en la próxima fase.":"La parte iluminada se achica. ¿Qué te gustaría terminar antes de volver a empezar?",
      prompt:"La fase actual es "+cycle.phase+". "+(future?"La próxima es "+future+". ":"")+"¿Cómo puedo usar este ciclo para revisar algo de lo que venimos hablando? Separá los datos de la interpretación.",map:"sky"};
  }
  const thread=threadFor(messages);
  const f=focusFor(sky,{mode,thread,asked:askedBodies(messages),guide:profiles[design].planet},example);
  if(!f)return waiting;
  const contact=f.contact, body=sky.transits.find(t=>t.name===f.body)!;
  const label=focusLabel(f);
  const detail=contact?facts(f):formatDegree(body.signDegree)+(f.retro?" · Retrógrado":"");
  const thought=contact?readingLine(contact)+" "+reflection(thread,contact.type):
    "Miremos "+(f.body==="Luna"?"la ":f.body==="Sol"?"el ":"")+planetName(f.body)+". "+profiles[design].nudge;
  return {heading:thread==="open"?"El cielo de hoy":"Hoy · "+threads[thread].label,fact:label,detail,thought,
    prompt:(example?"Sin atribuirme la carta de ejemplo, ":"")+"hablemos de "+label+" hoy. "+detail+". "+
      (thread==="open"?"¿Qué conviene observar?":"Relacioná esta lectura con lo que te conté sobre "+threads[thread].label.toLowerCase()+".")+" Dame un ejemplo sin dar nada por hecho.",map:"sky"};
}
