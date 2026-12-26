import React from "react";
import {Charm, type Mark} from "./Charm";

export const emotes = [
  ["✨","Qué lindo","spark"],["💗","Cariño","heart"],["🥹","Me emociona","bubble"],["😴","Descanso","rest"],
  ["🤔","Lo estoy pensando","question"],["⚡","Energía","bolt"],["🌼","Gracias","flower"],["🪐","El cielo","planet"],
] as const;
const pattern=/(✨|💗|🥹|😴|🤔|⚡️?|🌼|🪐)/gu;
function Face({mark}:{mark:Mark}){
  if(mark==="heart")return <path d="M7 14q3-6 6 0m6 0q3-6 6 0m-12 3q3 6 6 0Z"/>;
  if(mark==="rest")return <path d="M7 13q3 5 6 0m6 0q3 5 6 0m-4 4h2"/>;
  if(mark==="question")return <path d="m9 10 4-1m7 0 4 2m-13 3v2m11-2v2m-8 4q2-2 5-1"/>;
  if(mark==="bubble")return <><circle cx="10" cy="14" r="2.3"/><circle cx="22" cy="14" r="2.3"/><path d="M14 18q2 3 4 0"/><path d="M10 17q-4 6 0 6t0-6M22 17q-4 6 0 6t0-6" fill="#9df3ff" strokeWidth="1"/></>;
  if(mark==="bolt")return <path d="m9 12 4 2-4 2m14-4-4 2 4 2m-9 2q2 6 5 0Z"/>;
  return <path d="M10 12v3m12-3v3m-9 2q3 4 6 0"/>;
}

export function Emote({index}:{index:number}){
  const [,label,mark]=emotes[index];
  return <span role="img" aria-label={label} className={"emote emote-"+mark}>
    <svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="var(--night-ink)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 8Q10 3 16 5c11-2 16 8 13 16-1 4-7 7-13 7S5 26 3 21Q0 13 5 8Z" fill="currentColor"/>
      <path d="M6 11q2-4 6-4" stroke="#fff" opacity=".8"/>
      <path d="M6 18h3m14 0h3" stroke="#db5365" strokeWidth="2.4" opacity=".62"/>
      <Face mark={mark}/>
    </svg>
    <Charm name={mark} size={16}/>
  </span>;
}
export function decorateText(children:React.ReactNode){
  return React.Children.map(children,child=>{
    if(typeof child!=="string")return child;
    return child.split(pattern).map((part,i)=>{
      if(i%2===0)return part;
      const index=emotes.findIndex(([key])=>key===part.replace("\uFE0F",""));
      return index>=0?<Emote key={i} index={index}/>:part;
    });
  });
}
