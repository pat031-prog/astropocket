import type {NatalChart,TraditionMode,TransitEvent} from "../types.js";
import {askedBodies,rankWindow,threadFor,threads,threadIds,type Context} from "../services/skyFocus.js";
import {searchTransits} from "./ephemeris.js";
import {artDay} from "../services/personality.js";
type Reading={natal:NatalChart;example?:boolean;mode:TraditionMode;natalContext?:{cusps?:number[]|null;warning?:string};messages:{role:"user"|"model";content:string}[]};
const day=86400000;
const iso=(ms:number)=>new Date(ms).toISOString();
const normal=(text:string)=>text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
export function readingWindow(question:string,now:string){
  const s=normal(question);
  // Only infer explicit intervals. Other calendar expressions stay with the agent's tools.
  const wholeYear=s.match(/\b(?:durante|todo|para|en|del|ano)\s+(?:el\s+)?(20[0-9]{2})\b/);
  const year=Number(wholeYear?.[1]);
  if(wholeYear&&!/\b(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|mes|semana|trimestre|semestre|desde|hasta|entre)\b/.test(s)&&!/\d+[/-]\d+/.test(s)&&s.match(/\b20\d\d\b/g)?.length===1)
    return {from:iso(Date.UTC(year,0,1,3)),to:iso(Date.UTC(year+1,0,1,3)-1)};
  const mission=s.startsWith("en la mision de ");
  if(!mission&&/\b(desde|hasta|entre|a partir|pasad\w*|anterior\w*|ayer|20\d\d)\b|\d+[/-]\d+/.test(s))return;
  const midnight=Date.parse(artDay(now)+"T03:00:00Z");
  if(/\b(la semana que viene|la proxima semana|semana proxima)\b/.test(s)){
    const start=midnight+(7-(new Date(midnight).getUTCDay()+6)%7)*day;
    return {from:iso(start),to:iso(start+7*day-1)};
  }
  if(/\b(el mes que viene|el proximo mes|mes proximo)\b/.test(s)){
    const d=new Date(midnight);
    return {from:iso(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1,3)),to:iso(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+2,1,3)-1)};
  }
  const n=s.match(/\b(?:proxim[ao]s|siguientes)\s+(\d{1,3})\s+(dias|semanas|meses)\b/);
  const annual=/\b(?:proximos doce meses|proximos 12 meses)\b/.test(s);
  if(!n&&!annual)return;
  const amount=Number(n?.[1]||12);
  if(amount<1)return;
  const from=Date.parse(now);
  let end=from+day*amount*(n?.[2]==="semanas"?7:1);
  if(annual||n?.[2]==="meses"){
    if(amount>12)return;
    const d=new Date(from-3*3600000),last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+amount+1,0));
    d.setUTCMonth(d.getUTCMonth()+amount,Math.min(last.getUTCDate(),d.getUTCDate()));
    end=d.getTime()+3*3600000;
  }
  if(end-from<=366*day)return {from:iso(from),to:iso(end)};
}
export function readingLens(req:Reading):Context{
  const recent=req.messages.at(-1)?.content||"";
  const chosen=recent.startsWith("En la misión de ")?threadIds.find(id=>recent.includes(" sobre "+threads[id].label.toLowerCase()+" elegí")):undefined;
  return {thread:chosen??threadFor(req.messages),mode:req.mode,asked:askedBodies(req.messages)};
}
export function priorityPlanets(ctx:Context,span:number){
  const slow=ctx.mode==="HELLENISTIC"?["Jupiter","Saturn"]:["Jupiter","Saturn","Uranus","Neptune","Pluto"];
  const quick=span<=31*day?["Sun","Moon","Mercury","Venus","Mars"]:["Mars","Venus","Mercury","Sun"];
  return [...new Set([...(ctx.asked||[]).filter(p=>p!=="Moon"||span<=31*day),...slow,...quick])];
}
export async function windowData(req:Reading,range:{from:string;to:string;planets?:string[]},signal?:AbortSignal){
  const ctx=readingLens(req);
  let all:TransitEvent[]=[];
  const search=await searchTransits(req.natal,range.from,range.to,range.planets,signal,events=>{all=events;});
  const highlights=req.example?[]:rankWindow(all,ctx,req.natal,!!req.natalContext?.cusps);
  const result={...search,highlights};
  return {result,all};
}
export const forecastStyle="En predicciones, distinguí el ciclo de fondo del disparador rápido. Elegí por la pregunta, no por el orden de la lista. Cuando haya varias pasadas del mismo contacto, mostrá sus fechas por orden y el movimiento directo o retrógrado. No deduzcas una fecha exacta del orbe ni un desenlace del simbolismo. Usá las fechas del buscador y convertí UTC a hora argentina. Si el listado se cortó, los destacados sí contemplan todo el intervalo. Si la carta es de muestra, omití predicciones personales. Si la hora natal es desconocida, advertí sobre la incertidumbre de la Luna natal. Separá el papel del planeta en tránsito y el punto natal. Para la pregunta concreta, proponé una situación posible, una alternativa y una señal observable para distinguirlas. Si la persona dice que no le resonó, revisá la hipótesis sin forzarla. Sin evidencia de un contacto nuevo, decilo. En una charla simple no impongas esta estructura.";
export function priorities(req:Reading){
  return {temaOrientativo:threads[readingLens(req).thread].label,consigna:"La pregunta más reciente manda. Usá el tema solo si coincide. Retomá un detalle literal de la conversación cuando sea útil. Si el usuario comparte una misión, explorá la acción que eligió y su balance. No presupongas que la hizo. Si el contacto de la misión no llega a ser exacto en la ventana, distinguí cualquier otra fecha sugerida de la fecha de ese contacto."};
}
