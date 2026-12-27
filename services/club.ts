import {artDay,companions,profiles,type Companion} from "./personality.js";
import {restoreWins,type Wins} from "./growth.js";
import {aspectName,planetName,signName,SIGNS} from "./astroDisplay.js";
import {calculateAspects,natalLongitude} from "./astroMath.js";
import type {Aspect,NatalChart,SkyChange,SkySnapshot,TransitEvent} from "../types";

export const inner=["Sol","Luna","Mercurio","Venus","Marte"] as const;
export type Pass={code:string;design:Companion;chart:NatalChart;example:boolean};
export type Friend={code:string;alias:string};
export type Beacon={date:string;title:string;kind:"moon"|"contact"|"change";example?:boolean};
export type Marked=Beacon&{lead:number;seen:boolean};
export const leads=[0,15,60,1440];
export const stamp=(date:string)=>new Date(date).toLocaleString("es-AR",{timeZone:"Etc/GMT+3",day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit",hour12:false})+" ART";
export const eventKey=(e:Beacon)=>[e.kind,e.date,e.title].join("|");
export const ringAt=(a:Marked)=>Date.parse(a.date)-a.lead*60000;
export const isDue=(a:Marked,ms:number)=>!a.seen&&ringAt(a)<=ms;
export const moonEvent=(item:NonNullable<SkySnapshot["moon"]>["upcoming"][number]):Beacon=>({kind:"moon",date:item.date,title:item.phase+" en "+signName(item.sign)});
export const transitEvent=(a:TransitEvent,example=false):Beacon=>({date:a.date,kind:"contact",example,title:planetName(a.transitingPlanet)+" en "+aspectName(a.type).toLowerCase()+" a "+planetName(a.natalPlanet)+" natal"});
export const changeEvent=(c:SkyChange):Beacon=>({date:c.date,kind:"change",title:planetName(c.planet)+(c.kind==="station"?(c.retrograde?" inicia retrogradación":" vuelve directo")+" en ":(c.retrograde?" retrocede a ":" entra en "))+signName(c.sign)});
export function followEvent(list:Marked[],event:Beacon,lead:number,now:number):Marked[]{
  if(!leads.includes(lead)||!Number.isFinite(Date.parse(event.date))||Date.parse(event.date)<=now)throw Error("Elegí un evento futuro.");
  const next={...event,lead,seen:false};
  if(ringAt(next)<now)throw Error("Ese aviso ya pasó. Elegí menos anticipación.");
  return [...list.filter(a=>eventKey(a)!==eventKey(event)),next].sort((a,b)=>ringAt(a)-ringAt(b));
}
export function clubLink(code:string,base:string){
  const url=new URL(base);
  return url.origin+url.pathname+"#orbita="+code;
}
// Only five rounded longitudes, an avatar and a sample bit. The code is public, not a secret.
export function encodePass(chart:NatalChart,design:Companion,example:boolean):string|null{
  if(!inner.every(k=>chart[k]))return null;
  try{
    return "A"+companions.indexOf(design)+Number(example)+"-"+inner.map(k=>{
      const p=chart[k];
      return (Math.round(natalLongitude(p.sign,p.deg)*10)%3600).toString(36).padStart(3,"0");
    }).join("");
  }catch{return null;}
}
export function decodePass(input:string):Pass|null{
  const code=input.trim().split("#orbita=").at(-1)!;
  if(!/^A[0-5][01]-[a-z0-9]{15}$/.test(code))return null;
  const chart:NatalChart={};
  for(const [i,key] of inner.entries()){
    const units=parseInt(code.slice(4+3*i,7+3*i),36);
    if(units>=3600)return null;
    chart[key]={sign:SIGNS[Math.floor(units/300)],deg:(units%300)/10};
  }
  return {chart,code,design:companions[Number(code[1])],example:code[2]==="1"};
}
export function comparePasses(own:Pass,other:Pass) {
  const planets=inner.map(name=>{
    const {sign,deg}=own.chart[name];
    return {name,longitude:natalLongitude(sign,deg),sign,signDegree:deg,isRetrograde:false};
  });
  return calculateAspects(planets,other.chart).filter(a=>a.orb<=4);
}
// The other person's pass stays on this device. Only the local chart is used
// for the forecast. The second contact is tested at each returned longitude.
export function pairedEvents(events:TransitEvent[],other:Pass,example:boolean):Beacon[]{
  const dates=new Set<string>();
  const shared:Beacon[]=[];
  for(const e of events){
    const transit={name:e.transitingPlanet,longitude:e.longitude,sign:SIGNS[Math.floor(e.longitude/30)],signDegree:e.longitude%30,isRetrograde:e.retrograde};
    const hit=calculateAspects([transit],other.chart)[0];
    if(!hit||hit.orb>2||dates.has(artDay(e.date)))continue;
    dates.add(artDay(e.date));
    shared.push({kind:"contact",date:e.date,example:example||other.example,
      title:planetName(e.transitingPlanet)+" · "+aspectName(e.type).toLowerCase()+" a tu "+e.natalPlanet+" y "+aspectName(hit.type).toLowerCase()+" a su "+hit.natalPlanet+" (≈"+hit.orb.toFixed(1)+"°)"});
  }
  return shared;
}
export function sharedSky(own:Pass,other:Pass,sky:SkySnapshot|null){
  if(!sky)return null;
  const left=calculateAspects(sky.transits,own.chart);
  const right=calculateAspects(sky.transits,other.chart);
  return left.flatMap(a=>right.filter(b=>a.transitingPlanet===b.transitingPlanet&&a.orb<=2&&b.orb<=2)
    .map(b=>({a,b}))).sort((p,q)=>p.a.orb+p.b.orb-q.a.orb-q.b.orb)[0]||null;
}
export const ideas:Record<Aspect["type"],string>={
  Conjunction:"Dos temas coinciden. ¿Qué les dan ganas de empezar juntos?",
  Sextile:"Una invitación puede abrir algo. ¿Quién propone un plan esta vez?",
  Trine:"¿Qué les resulta tan fácil compartir que a veces lo dan por hecho?",
  Square:"Cuando quieren cosas distintas, ¿qué acuerdo chico les dejaría espacio a ambos?",
  Opposition:"Prueben intercambiar roles. ¿Qué cambia si cada uno cuenta la versión del otro?",
};
export const missions={
  classic:["Antena","Una señal clara","Escribí en una frase eso que querés que alguien entienda.","¿Qué palabras me ayudarían a decir lo que necesito?"],
  mimo:["Brote","Un gesto de cuidado","Pensá en alguien y elegí un gesto pequeño que le haría bien.","¿Qué forma de dar y recibir cariño podría explorar?"],
  pocket:["Rayo","El primer paso","Elegí una tarea postergada y probá dedicarle cinco minutos.","¿Dónde conviene usar mi energía hoy sin exigirme de más?"],
  orbit:["Corona","Tiempo propio","Reservá diez minutos del día para algo que decidís vos.","¿Qué compromiso necesita un límite más claro?"],
  bit:["Portal","Otro punto de vista","Buscá una segunda explicación para algo que dabas por hecho.","¿Qué estoy imaginando y qué podría comprobar?"],
  luma:["Marea","Bajar un cambio","Identificá una cosa del entorno que te haría sentir más a gusto.","¿Qué parte de mi rutina necesita un poco más de cuidado?"],
} as const;
export function dailyMission(iso:string,sky:SkySnapshot|null,example:boolean){
  const day=artDay(iso);
  const index=Math.floor(Date.parse(day)/86400000);
  const design=companions[((index%6)+6)%6];
  const guide=profiles[design];
  const planet=sky?.transits.find(t=>t.name===guide.planet);
  const contact=example?undefined:sky?.aspects.filter(a=>a.transitingPlanet===guide.planet&&a.orb<=3).sort((a,b)=>a.orb-b.orb)[0];
  const label=planet?planetName(planet.name)+" en "+signName(planet.sign):"";
  const detail=contact?aspectName(contact.type)+" a "+planetName(contact.natalPlanet)+" natal · orbe "+contact.orb.toFixed(2)+"°":
    sky?.moon?.phase||"";
  const [pin,title,action,question]=missions[design];
  return {day,design,guide,label,detail,pin,title,action,
    prompt:"Miremos el cielo de hoy"+(label?" con "+label:"")+(contact?" en "+aspectName(contact.type).toLowerCase()+" a mi "+planetName(contact.natalPlanet)+" natal":"")+". "+question+" Dame un ejemplo concreto."};
}
export type ClubBook={friends:Friend[];log:string[];wins:Wins;alerts:Marked[];opened:string;pin?:Companion};
export const defaultBook=():ClubBook=>({friends:[],log:[],wins:{},alerts:[],opened:""});
export function readBook(json:string|null):ClubBook{
  try{
    const raw=JSON.parse(json||"{}");
    const list=(v:unknown):any[]=>Array.isArray(v)?v:[];
    const log=[...new Set<string>(list(raw.log).filter(d=>typeof d==="string"&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))))].slice(-3660);
    return {
      friends:list(raw.friends).filter(f=>typeof f?.code==="string"&&decodePass(f.code)&&typeof f.alias==="string"&&f.alias.length<=28).slice(0,20),
      log,wins:restoreWins(raw.wins,log),
      alerts:list(raw.alerts).filter(a=>typeof a?.title==="string"&&a.title.length<=140&&typeof a.date==="string"&&Number.isFinite(Date.parse(a.date))&&leads.includes(a.lead)&&["moon","contact","change"].includes(a.kind)&&typeof a.seen==="boolean").slice(-300),
      opened:typeof raw.opened==="string"?raw.opened:"",
      pin:companions.find(id=>id===raw.pin),
    };
  }catch{return defaultBook();}
}
