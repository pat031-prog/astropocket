import React,{useEffect,useState} from "react";
import type {ClubProps} from "./OrbitClub";
import {angleOf,focusLabel,facts,readingLine,reflection,threads,type Focus} from "../services/skyFocus";
import {stamp,transitEvent} from "../services/club";
import {requestForecast} from "../services/terminalApi";
import {aspectName,planetName} from "../services/astroDisplay";
import type {TransitEvent} from "../types";
import {Charm} from "./Charm";
export function AspectSeal({angle}:{angle:number}){
  const x=30+21*Math.sin(angle*Math.PI/180),y=30-21*Math.cos(angle*Math.PI/180);
  return <svg width="52" height="52" viewBox="0 0 60 60" fill="none" aria-hidden="true">
    <circle cx="30" cy="30" r="28" fill="#211c42" stroke="#8073ac"/>
    <circle cx="30" cy="30" r="21" stroke="#b7b7ef" strokeWidth="2.7" strokeDasharray="1 4.5"/>
    <path d={"M30 9V30L"+x+" "+y+"Z"} fill="#a4faff28" stroke="#b0ebff" strokeWidth="1.6"/>
    <circle cx="30" cy="30" r="2.5" fill="#ffb4d9"/>
    <circle cx="30" cy="9" r={angle===0?7:5} fill="#ffc869"/>
    <circle cx={x} cy={y} r="4" fill="#b1f4ff" stroke="#231f49" strokeWidth="1.2"/>
  </svg>;
}
export function Anchor({f,example}:{f:Focus;example:boolean}){
  const a=f.contact;
  return <div className="mission-anchor">
    {a?<AspectSeal angle={angleOf(a.type)}/>:<Charm name="planet" size={33}/>}
    <div><small>{threads[f.thread].label} · {a?"Tu carta":example?"Cielo general · Ejemplo":"Cielo general"}</small>
      <strong>{focusLabel(f)}</strong><small>{facts(f)||"Posición tropical del momento"}</small></div>
  </div>;
}
export function ReturnDate({focus,chart,onObserve,state}:Pick<ClubProps,"chart"|"onObserve"|"state">&{focus:Focus}){
  const a=focus.contact,point=a&&chart[a.natalPlanet];
  const [hits,setHits]=useState<TransitEvent[]|null>(null);
  const [error,fail]=useState(false);
  useEffect(()=>{
    if(!a||!point)return;
    const cancel=new AbortController();
    const end=new Date(Date.parse(focus.date)+14*86400000).toISOString();
    setHits(null);fail(false);
    void requestForecast({[a.natalPlanet]:point},focus.date,end,[a.transitingPlanet],cancel.signal)
      .then(result=>{if(!cancel.signal.aborted)setHits(result.events.filter(e=>e.type===a.type&&e.date>focus.date));})
      .catch(()=>{if(!cancel.signal.aborted)fail(true);});
    return ()=>cancel.abort();
  },[focus.date,a,point]);
  if(!a||!point)return null;
  const first=hits?.[0];
  const upcoming=first&&Date.parse(first.date)>Date.now();
  return <section className="return-date">
    <strong>Tu contacto · 14 días desde la partida</strong>
    <p>{readingLine(a)} {reflection(focus.thread,a.type)}</p>
    {first?<><small>{planetName(a.transitingPlanet)} · {aspectName(a.type)} · contacto exacto · {first.retrograde?"retrógrado":"directo"}</small>
      <time>{stamp(first.date)}</time>
      <div><button onClick={()=>onObserve(transitEvent(first))}>Ver en Cielo</button>
        {upcoming&&<button onClick={()=>state.open("alerts",transitEvent(first))}><Charm name="bell" size={16}/>Agendar</button>}</div></>:
      <small>{error?"No pude comprobar la fecha. Volvé a abrir la misión.":hits?"Sin un contacto exacto de ese tipo en estos 14 días. El orbe indica cercanía en grados, no una fecha.":"Buscando el contacto exacto…"}</small>}
  </section>;
}
