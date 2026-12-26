import {sessionHeaders} from "./session";
export const NATURAL_VOICES=[{id:"rio",name:"Río · rioplatense · DeepInfra"},{id:"ef_dora",name:"Dora · suave · local"},{id:"em_alex",name:"Alex · grave · local"}] as const;
export type NaturalVoice=(typeof NATURAL_VOICES)[number]["id"];
export function preferredVoice():NaturalVoice{try{return NATURAL_VOICES.find(v=>v.id===localStorage.getItem("astropocket.voice"))?.id||"rio";}catch{return"rio";}}
export async function naturalSpeech(text:string,voice:NaturalVoice,signal:AbortSignal,progress:(label:string)=>void){
  progress("Preparando voz natural…");
  const response=await fetch("/api/voice",{method:"POST",headers:{"Content-Type":"application/json",...sessionHeaders()},body:JSON.stringify({text,voice}),signal});
  if(!response.ok){const result=await response.json().catch(()=>({}));throw new Error(result.error||"No se pudo preparar la voz natural.");}
  return response.blob();
}
