import type {Aspect,ChatMessage,NatalChart,SkySnapshot,TransitEvent,TraditionMode} from "../types.js";
import {ASPECTS,natalLongitude,BODIES} from "./astroMath.js";
import {aspectName,planetName,signIndex,SIGNS} from "./astroDisplay.js";
import {topics as houses,hellenistic} from "./tradition.js";

export const threads={
  interview:{label:"Entrevista",match:/\b(entrevistas?|reclutador\w*|proceso de seleccion|busqueda laboral|buscar laburo|buscar trabajo|mandar cv)\b/,points:["MC","Mercurio","Saturno","Sol"],houses:[3,6,10]},
  exam:{label:"Examen",match:/\b(exam\w*|parciales?|rendir|rindo|rindiendo|tesis|finales de la facu)\b/,points:["Mercurio","Jupiter","Saturno"],houses:[3,9]},
  move:{label:"Mudanza",match:/\b(mudanza\w*|mudarm\w*|mudarn\w*|mudo|mudamos|cambiar de casa|cambiar de ciudad|irme a vivir)\b/,points:["Luna","Jupiter","Saturno"],houses:[4,9]},
  breakup:{label:"Separación",match:/\b(ruptura|separacion|separamos|me dejo|cortamos|mi ex|terminar la relacion)\b/,points:["Venus","Luna","Saturno"],houses:[7,12]},
  work:{label:"Trabajo",match:/\b(trabaj\w*|labur\w*|proyect\w*|profesion\w*|carrera|jef[ea]|entrevista\w*|empleo|negocio\w*|vocacion|laboral\w*|emprend\w*|cv|renunci\w*|ascenso)\b/,points:["MC","Saturno","Marte","Sol"],houses:[6,10]},
  love:{label:"Vínculos",match:/\b(am[oó]r\w*|vincul\w*|pareja\w*|chic[oa]|novi[oa]|relacion\w*|enamor\w*|ex|cita\w*|separ\w*|ruptura|amistad\w*|amig[ao]s?|me gusta alguien|conocer a alguien)\b/,points:["Venus","Luna","Marte"],houses:[5,7,11]},
  funds:{label:"Dinero",match:/\b(dinero|deuda\w*|sueldo|cobr\w*|plata|ahorr\w*|gastos?|econom\w*|finanz\w*|ingresos|presupuesto|alquiler)\b/,points:["Venus","Jupiter","Saturno"],houses:[2,8]},
  home:{label:"Hogar",match:/\b(mud\w*|vivienda|hogar|familia\w*|mama|papa|herman[oa]s?|hij[oa]s?|mi casa|cambiar de casa|conviv\w*)\b/,points:["Luna","Saturno","Sol"],houses:[4]},
  voice:{label:"Conversaciones",match:/\b(hablar\w*|mensaj\w*|escrib\w*|charl\w*|decir\w*|convers\w*|comunic\w*|discut\w*|contar\w*)\b/,points:["Mercurio","Luna","Venus"],houses:[3,7]},
  path:{label:"Nuevos rumbos",match:/\b(viaj\w*|estudi\w*|curs[oa]\w*|facultad|examen\w*|aprend\w*|creativ\w*|crear|artist\w*|universi\w*|exterior)\b/,points:["Jupiter","Mercurio","Sol"],houses:[3,5,9]},
  rest:{label:"Descanso",match:/\b(dorm\w*|cans\w*|ansie\w*|ansios\w*|triste\w*|agob\w*|descans\w*|preocup\w*|miedo\w*|angust\w*|agot\w*|estres\w*|duelo|tranquil\w*)\b/,points:["Luna","Asc","Saturno"],houses:[1,6,12]},
  open:{label:"Cielo de hoy",match:/$^/,points:[] as string[],houses:[] as number[]},
};
export type Thread=keyof typeof threads;
export const threadIds=Object.keys(threads) as Thread[];
type Line=Pick<ChatMessage,"role"|"content">;
const clean=(s:string)=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
export const names=["Sol","Luna","Mercurio","Venus","Marte","Jupiter","Saturno","Urano","Neptuno","Pluton"];
const classic=names.slice(0,7);
const primary=["Sol","Luna","Asc","MC"];
export function threadFor(messages:Line[]){
  const recent=messages.filter(m=>m.role==="user"&&!/^En la misión de /.test(m.content)).slice(-8).reverse();
  for(const m of recent){
    const s=clean(m.content).replace(/\b(?:mi )?casa\s+(?:[1-9]|1[0-2]|[ivx]+|primera|segunda|tercera|cuarta|quinta|sexta|septima|octava|novena|decima|onceava|doceava)\b/g,"");
    const matches=threadIds.filter(k=>k!=="open"&&threads[k].match.test(s));
    const id=matches.find(k=>k!=="voice")??matches[0];
    if(id)return id;
  }
  return "open";
}
const angles=ASPECTS.map(a=>a.type);
export function askedBodies(messages:Line[]){
  const text=clean(messages.filter(m=>m.role==="user").at(-1)?.content||"");
  return BODIES.filter((_,i)=>new RegExp("\\b"+clean(names[i])+"\\b").test(text));
}
type Pair=Pick<Aspect,"transitingPlanet"|"natalPlanet"|"type">;
const inSpanish=(body:string)=>names[BODIES.indexOf(body as typeof BODIES[number])]||body;
export type Context={thread:Thread;mode:TraditionMode;asked?:readonly string[];guide?:string};
export function relevance(pair:Pair,ctx:Context,house?:number){
  const moving=inSpanish(pair.transitingPlanet);
  const n=pair.natalPlanet;
  const focus=threads[ctx.thread];
  const preferred=ctx.mode==="HELLENISTIC";
  return (ctx.asked?.includes(pair.transitingPlanet)?12:0)
    +(ctx.asked?.some(a=>inSpanish(a)===n)?3:0)
    +(moving===inSpanish(ctx.guide||"")?1.4:0)
    +(focus.points.includes(n)?4:0)+(focus.points.includes(moving)?2:0)
    +(house&&focus.houses.includes(house)?2:0)
    +(primary.includes(n)?2:0)
    +(pair.type==="Conjunction"?1.8:pair.type==="Sextile"?0:1)
    +(moving==="Luna"?.1:["Saturno","Jupiter","Urano","Neptuno","Pluton"].includes(moving)?2.5:1)
    -(preferred&&!classic.includes(moving)?6:0)
    -(preferred&&!classic.includes(n)&&!primary.includes(n)?5:0);
}
export const titleFor=(a:Pair)=>planetName(a.transitingPlanet)+" en "+aspectName(a.type).toLowerCase()+" a "+planetName(a.natalPlanet)+" natal";
export const phaseText={applying:"se acerca al aspecto",separating:"se aleja del aspecto",exact:"contacto exacto",stationary:"en estación"};
export const angleOf=(type:Aspect["type"])=>ASPECTS.find(a=>a.type===type)!.angle;
export const symbols={
  Conjunction:["Unir","Dos asuntos se juntan. Elegí cuál querés atender primero."],
  Square:["Ajustar","Hay dos ritmos en tensión. Probá cambiar una condición antes de insistir."],
  Opposition:["Negociar","Dos necesidades piden lugar. Probá nombrarlas sin decidir todavía."],
  Sextile:["Probar","La oportunidad necesita un gesto. Hacé una prueba chica y mirá qué cambia."],
  Trine:["Aprovechar","Podés apoyarte en algo que ya te sale bien. ¿Dónde volverías a usarlo?"],
} as const;
const meaning:Record<string,string>={Sol:"tu dirección",Luna:"tu necesidad de cuidado",Mercurio:"tu forma de comunicarte",Venus:"lo que valorás",Marte:"tu iniciativa",Jupiter:"tus expectativas",Saturno:"tus límites",Asc:"tu forma de presentarte",MC:"tu rumbo profesional",Urano:"tu independencia",Pluton:"tu relación con el control",Neptuno:"tu imaginación"};
const motion=["el deseo de mostrarte","el ritmo emocional","una conversación","el deseo de acercarte","el impulso de actuar","el deseo de crecer","una responsabilidad","un cambio de planes","una ilusión","una transformación"];
export function readingLine(a:Pair){
  const drive=motion[BODIES.indexOf(a.transitingPlanet as typeof BODIES[number])]||"un cambio";
  const point=meaning[a.natalPlanet]||"lo que asociás a "+planetName(a.natalPlanet);
  const verb={Square:"entre en tensión con",Opposition:"te pida hacerle lugar también a",Conjunction:"ponga el foco en",Sextile:"abra una puerta para",Trine:"acompañe"}[a.type];
  return "Podría ser que "+drive+" "+verb+" "+point+".";
}
const prompts:Record<Thread,[string,string]>={
  interview:["¿Qué condición del puesto preferís aclarar antes de avanzar?","¿Qué ejemplo tuyo muestra mejor lo que sabés hacer?"],
  move:["¿Qué costo de la mudanza todavía no pusiste en la balanza?","¿Qué aspecto de tu rutina mejoraría con el cambio?"],
  breakup:["¿Qué límite te daría un poco de aire?","¿Qué parte de tu vida querés recuperar para vos?"],
  exam:["¿Qué tema te cuesta explicar sin apuntes?","¿En qué ejercicio ya notaste progreso?"],
  work:["¿Qué plazo o responsabilidad podrías renegociar?","¿Qué avance concreto podrías mostrar?"],
  love:["¿Qué necesitás pedir sin adivinar lo que el otro siente?","¿Qué gesto de acercamiento sería bienvenido?"],
  funds:["¿Qué compromiso necesita números más claros?","¿Qué recurso te está resultando útil?"],
  home:["¿Qué tarea en casa necesita un acuerdo más claro?","¿Qué rincón te gustaría hacer más propio?"],
  voice:["¿Qué parte de la conversación pide una pausa?","¿Qué pregunta podría abrir la charla?"],
  path:["¿Qué obstáculo podrías comprobar en vez de imaginar?","¿Qué te gustaría aprender con esta experiencia?"],
  rest:["¿Qué exigencia podrías soltar por hoy?","¿Qué te está ayudando a descansar?"],
  open:["¿Dónde sentís que hay dos prioridades en tensión?","¿Qué cambio chico valdría la pena observar?"]
};
export function reflection(thread:Thread,type:Aspect["type"]){
  return prompts[thread][type==="Square"||type==="Opposition"?0:1];
}
export function focusFor(sky:SkySnapshot,ctx:Context,example:boolean){
  const score=(a:Aspect)=>relevance(a,ctx,sky.transits.find(t=>t.name===a.transitingPlanet)?.natalHouse)-a.orb*2+(a.phase==="applying"?1:0);
  const contact=example?undefined:sky.aspects.filter(a=>a.orb<=3&&[...names,"Asc","MC"].includes(a.natalPlanet))
    .sort((a,b)=>score(b)-score(a))[0];
  const body=sky.transits.find(t=>t.name===(contact?.transitingPlanet||ctx.asked?.[0]||ctx.guide))||sky.transits[0];
  if(!body)return;
  return {date:sky.date,body:body.name,sign:signIndex(body.sign),retro:body.isRetrograde,house:example?undefined:body.natalHouse,contact,thread:ctx.thread};
}
export type Focus=NonNullable<ReturnType<typeof focusFor>>;
export function validFocus(v:unknown):v is Focus{
  if(!v||typeof v!=="object")return false;
  const f=v as Focus,a=f.contact;
  return Number.isFinite(Date.parse(f.date))&&BODIES.some(n=>n===f.body)&&threadIds.includes(f.thread)
    &&Number.isInteger(f.sign)&&f.sign>=0&&f.sign<12&&(!a||(a.transitingPlanet===f.body&&typeof a.natalPlanet==="string"&&angles.includes(a.type)&&Number.isFinite(a.orb)&&a.orb>=0&&a.orb<=3));
}
export function focusLabel(f:Focus){
  return f.contact?titleFor(f.contact):planetName(f.body)+" en "+SIGNS[f.sign];
}
export function facts(f:Focus){
  const a=f.contact;
  return [a&&planetName(f.body)+" en "+SIGNS[f.sign],f.retro?"retrógrado":"",f.house?"Casa "+f.house+" · "+houses[f.house-1]:"",a?"orbe "+a.orb.toFixed(2)+"°":"",a?.phase&&phaseText[a.phase]].filter(Boolean).join(" · ");
}
export type Milestone={title:string;dates:string[];retro:boolean[];type:Aspect["type"];body:string;point:string;sign:string;interpretation:string;house?:number;topic?:string;ruler?:string;rulerHouse?:number};
export function validMilestones(items:unknown):items is Milestone[]{
  return Array.isArray(items)&&items.length<=4&&items.every(m=>m&&typeof m.title==="string"&&typeof m.interpretation==="string"&&typeof m.body==="string"&&typeof m.point==="string"&&angles.includes(m.type)&&Array.isArray(m.dates)&&m.dates.length&&m.dates.length<=8&&m.dates.every((d:unknown)=>typeof d==="string"&&Number.isFinite(Date.parse(d)))&&Array.isArray(m.retro)&&m.retro.length===m.dates.length);
}
// A repeated contact must be on the same arm of a trine, sextile or square.
export function rankWindow(events:TransitEvent[],ctx:Context,chart:NatalChart,reliable:boolean){
  const whole=ctx.mode==="HELLENISTIC"&&reliable?hellenistic(chart):null;
  const groups=new Map<string,TransitEvent[]>();
  for(const event of events){
    const n=chart[event.natalPlanet];
    if(!n)continue;
    const angle=angleOf(event.type);
    const side=angle===0||angle===180?0:Math.sign(Math.sin((event.longitude-natalLongitude(n.sign,n.deg))*Math.PI/180));
    const key=JSON.stringify([event.transitingPlanet,event.natalPlanet,event.type,side]);
    const group=groups.get(key)||[];
    if(!group.some(e=>Math.abs(Date.parse(e.date)-Date.parse(event.date))<1000))group.push(event);
    groups.set(key,group);
  }
  const scored=[...groups.values()].map(group=>{
    group.sort((a,b)=>a.date.localeCompare(b.date));
    const e=group[0],sign=SIGNS[Math.floor(e.longitude/30)];
    const h=whole?.houses.find(h=>h.sign===sign);
    const score=relevance(e,ctx,h?.house)+Math.min(2,group.length-1)*1.2;
    const m:Milestone={title:titleFor(e),type:e.type,body:e.transitingPlanet,point:e.natalPlanet,sign,
      dates:group.slice(0,8).map(g=>g.date),retro:group.slice(0,8).map(g=>g.retrograde),interpretation:readingLine(e),
      ...(h?{house:h.house,topic:h.topic,ruler:h.ruler,rulerHouse:h.rulerHouse}:{})};
    return {m,score};
  }).sort((a,b)=>b.score-a.score);
  const selected:Milestone[]=[];
  for(const {m} of scored){
    if(selected.some(s=>s.body===m.body))continue;
    selected.push(m);
    if(selected.length===3)break;
  }
  for(const {m} of scored){
    if(selected.length===3)break;
    if(!selected.includes(m))selected.push(m);
  }
  const sorted=selected.sort((a,b)=>a.dates[0].localeCompare(b.dates[0]));
  if(sorted.length)sorted[0].interpretation+=" "+reflection(ctx.thread,sorted[0].type);
  return sorted;
}
