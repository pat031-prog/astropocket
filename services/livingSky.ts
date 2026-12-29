import type {Aspect,SkySnapshot,TransitPlanet} from "../types.js";
import {angularDistance,ASPECTS,illuminatedPercent,normalizeAngle} from "./astroMath.js";
import {aspectName,planetName,signIndex,signName} from "./astroDisplay.js";
import {type Companion,profiles} from "./personality.js";

const ramp=(value:number)=>Math.min(1,Math.max(0,value));
/** A local clock, not sunrise at a presumed location. The UI light setting is independent. */
export function daylight(local:Date) {
  const h=local.getHours()+local.getMinutes()/60;
  const day=ramp(Math.min((h-5)/3,(20-h)/3));
  const warm=ramp(1-Math.min(Math.abs(h-6.5),Math.abs(h-18.5))/2);
  const period=h<5||h>=20?"Noche":h<8?"Amanecer":h<12?"Mañana":h<17?"Tarde":"Atardecer";
  const clock=local.toTimeString().slice(0,5);
  return {period,day,warm,clock,arc:Math.sin(ramp((h-5)/15)*Math.PI),evening:h>=12};
}

// Shared by the landscape, the date viewer and the reading room.
// Project the terminator as half an ellipse. Keep the same schematic orientation everywhere.
export function lunarLight(degrees:number){
  const angle=normalizeAngle(degrees);
  const cos=Math.cos(angle*Math.PI/180);
  const side=angle<=180?1:0;
  const edge=Number((20*Math.abs(cos)).toFixed(4));
  const path="M24 4 A20 20 0 0 "+side+" 24 44 A"+edge+" 20 0 0 "+(cos<0?side:1-side)+" 24 4Z";
  return {path,percent:illuminatedPercent(angle)};
}

export type SceneEvent="flow"|"tension"|"meet"|"return"|"orbit";
export const weather={
  flow:"Aurora",tension:"Estrellas fugaces",meet:"Luces gemelas",return:"Contracorriente",orbit:"Polvo de estrellas"
};
const hues=["#ffae7e","#c7f485","#9df3ff","#b9abff"];
type Contact=Pick<Aspect,"type"|"orb"|"transitingPlanet"> & {other:string;personal:boolean};
function generalContact(bodies:TransitPlanet[],guide:string){
  const pairs:Contact[]=[];
  bodies.forEach((a,i)=>{
    for(const b of bodies.slice(i+1)){
      const separation=angularDistance(a.longitude,b.longitude);
      for(const {type,angle} of ASPECTS){
        const orb=Math.abs(separation-angle);
        if(orb<=3)pairs.push({type,orb,transitingPlanet:a.name,other:b.name,personal:false});
      }
    }
  });
  const rank=(c:Contact)=>Number(c.transitingPlanet!==guide&&c.other!==guide);
  return pairs.sort((a,b)=>rank(a)-rank(b)||a.orb-b.orb)[0];
}

/** A companion notices its own contacts first, then the closest transit within 3°. */
export function skyScene(design:Companion,sky:SkySnapshot|null,example:boolean){
  if(!sky)return null;
  const guide=profiles[design].planet;
  const bodies=sky.transits.filter(b=>Number.isFinite(b.longitude)&&signIndex(b.sign)>=0);
  const moon=bodies.find(b=>b.name==="Moon");
  const body=bodies.find(b=>b.name===guide)??moon??bodies[0];
  if(!body)return null;
  const natal=example?undefined:sky.aspects.filter(a=>a.orb>=0&&a.orb<=3&&bodies.some(b=>b.name===a.transitingPlanet))
    .sort((a,b)=>Number(b.transitingPlanet===guide)-Number(a.transitingPlanet===guide)||a.orb-b.orb)[0];
  const contact:Contact|undefined=natal?{...natal,other:natal.natalPlanet,personal:true}:generalContact(bodies,guide);
  const kind:SceneEvent=contact?(contact.type==="Conjunction"?"meet":contact.type==="Sextile"||contact.type==="Trine"?"flow":"tension"):
    body.isRetrograde?"return":"orbit";
  const transit=contact?planetName(contact.transitingPlanet)+" en "+aspectName(contact.type).toLowerCase()+
    " con "+planetName(contact.other)+(contact.personal?" natal":""):planetName(body.name)+(body.isRetrograde?" retrógrado":"")+" en "+signName(body.sign);
  const label=transit+(contact?" · orbe "+contact.orb.toFixed(2)+"°":"");
  const phase=sky.moon&&Number.isFinite(sky.moon.elongation)?{
    ...lunarLight(sky.moon.elongation),name:sky.moon.phase,sign:moon?signName(moon.sign):""
  }:null;
  const color=hues[signIndex((moon??body).sign)%4];
  const energy=contact?1-contact.orb/3:.22;
  const question="Hoy veo "+label+"."+(phase?" La fase es "+phase.name+".":"")+
    (contact?.personal?" ¿Cómo se relaciona con mi carta y lo que venimos hablando?":" ¿Cómo lo leo como clima general del día?")+
    " Separá los datos de la interpretación y dame un ejemplo concreto.";
  return {kind,color,energy,phase,label,question,personal:!!contact?.personal,retro:body.isRetrograde};
}
export type SkyScene=NonNullable<ReturnType<typeof skyScene>>;
