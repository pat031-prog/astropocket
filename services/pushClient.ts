import {natalLongitude} from "./astroMath";
import type {NatalChart} from "../types";
export function lightsFor(chart:NatalChart):[number,number]|undefined{
  try{
    const read=(id:string)=>natalLongitude(chart[id].sign,chart[id].deg);
    if(chart.Sol&&chart.Luna)return [read("Sol"),read("Luna")];
  }catch{}
}
export async function requestPush(action:string,subscription?:PushSubscription,settings?:object){
  const res=await fetch("/api/push/"+action,subscription?{
    method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({subscription,settings}),
  }:{cache:"no-store"});
  const info=await res.json();
  if(!res.ok)throw Error(info.error||"Probá de nuevo en unos segundos.");
  return info;
}
// A chart change must never silently opt the next person into sharing their chart.
export async function clearPersonalPush(){
  if(!("serviceWorker" in navigator)||!("PushManager" in window))return false;
  const reg=await navigator.serviceWorker.getRegistration("/");
  const sub=await reg?.pushManager.getSubscription();
  if(!sub)return false;
  const state=await requestPush("status",sub);
  if(!state.personal)return false;
  await requestPush("subscribe",sub,{mission:state.mission,transits:state.transits});
  return true;
}
