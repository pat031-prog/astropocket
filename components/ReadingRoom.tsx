import React,{useState} from "react";
import {Charm,type Mark} from "./Charm";
import type {ClubProps} from "./OrbitClub";
import {perspective,perspectives,type Perspective} from "../services/perspectives";
import {profiles} from "../services/personality";

const marks:Record<Perspective,Mark>={today:"planet",natal:"sun",lord:"eye",moon:"rest"};
function LensArt({page,angle}:{page:Perspective;angle?:number}){
  const phase=(angle??0)*Math.PI/180;
  const edge=Math.abs(Math.cos(phase))*25;
  return <svg viewBox="0 0 140 116" className="lens-art" fill="none" aria-hidden="true">
    <circle cx="70" cy="58" r="48" stroke="currentColor" strokeDasharray="1 5.28" strokeWidth="3"/>
    <circle cx="70" cy="58" r="41" stroke="currentColor" opacity=".48"/>
    {page==="moon" && angle!==undefined?<g>
      <circle cx="70" cy="58" r="25" fill="#28234e" stroke="currentColor"/>
      <path fill="#fff2b4" d={`M70 33 A25 25 0 0 ${phase<Math.PI?1:0} 70 83 A${edge} 25 0 0 ${(phase<Math.PI)===(Math.cos(phase)<0)?1:0} 70 33`}/>
    </g>:page==="natal"?<g>
      <circle cx="55" cy="53" r="16" fill="#ffd884"/>
      <path d="M86 43A21 21 0 1 0 98 81A26 26 0 0 1 86 43" fill="#eee5ff"/>
      <circle cx="55" cy="53" r="21" stroke="#ffd884" strokeDasharray="2 4"/>
    </g>:page==="lord"?<g stroke="currentColor" strokeWidth="1.6">
      {Array.from({length:6},(_,i)=><path key={i} transform={"rotate("+30*i+" 70 58)"} d="M70 17V99"/>)}
      <path d="M29 58A41 41 0 0 0 34.49 78.5L70 58Z" fill="#ffce81"/>
      <circle cx="70" cy="58" r="11" fill="var(--night-ink)"/>
      <path d="M70 51L72 56 77 58 72 60 70 65 68 60 63 58 68 56Z" fill="#fff4cb"/>
    </g>:<g transform="rotate(-25 70 58)">
      <circle cx="70" cy="58" r="23" fill="#b694ff"/>
      <path d="M47 60a23 23 0 0 0 46 0q-15 20-46 0" fill="#6755ad"/>
      <path d="M48 50C4 50 4 69 70 69S136 50 92 50" stroke="#ffdc91" strokeWidth="4"/>
      <circle cx="77" cy="69" r="4" fill="#fffad2"/>
    </g>}
    <path d="M22 20l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM117 74l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#fff2ce"/>
  </svg>;
}

export default function ReadingRoom(props:ClubProps){
  const [page,read]=useState<Perspective>("today");
  const item=perspective(page,props);
  return <div className="club-page reading-room">
    <div className="room-switch" role="group" aria-label="Tipo de lectura">
      {perspectives.map(([id,label])=><button key={id} aria-pressed={page===id} onClick={()=>read(id)}>
        <Charm name={marks[id]} size={18}/>{label}
      </button>)}
    </div>
    <div className="room-page" key={page} aria-live="polite">
      <div className="room-plate">
        <LensArt page={page} angle={item.angle}/>
        <div><small>{item.heading}</small><h3>{item.fact}</h3></div>
      </div>
      <div className="room-text">
        <strong>{item.detail}</strong>
        {item.thought&&<p>{item.thought}</p>}
        <small>{props.example&&page!=="moon"?"Carta de ejemplo · ":""}Lectura simbólica · Sin gasto de IA</small>
      </div>
    </div>
    {item.prompt&&<button className="club-primary" onClick={()=>props.onAsk(item.prompt!)}><Charm name="bubble"/>Preparar pregunta para {profiles[props.design].name}<Charm name="right"/></button>}
    <div className="room-maps">
      <button onClick={()=>props.onMap("natal")}><Charm name="sun"/>Carta natal</button>
      <button onClick={()=>props.onMap("sky")}><Charm name="planet"/>Cielo y fechas</button>
    </div>
  </div>;
}
