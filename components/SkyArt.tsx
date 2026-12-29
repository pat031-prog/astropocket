import React from "react";
import {type SkyScene,weather} from "../services/livingSky";
import type {Companion} from "../services/personality";
import {Charm} from "./Charm";

export function SkyWeather({scene}:{scene:SkyScene}){
  const count={flow:5,meet:2,tension:3,return:7,orbit:6}[scene.kind];
  return <span className={"sky-weather sky-"+scene.kind} data-reverse={scene.retro}>
    {Array.from({length:count},(_,i)=>
      <i key={i} style={scene.kind==="meet"?undefined:{left:(7+i*41%87)+"%",top:(8+i*23%34)+"%",
        animationDelay:-(i*4.37)+"s"}}/>)}
  </span>;
}

export function LunarDisc({phase}:{phase:NonNullable<SkyScene["phase"]>}){
  return <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <circle cx="24" cy="24" r="21" fill="#ffe8a9" opacity=".22"/>
    <circle cx="24" cy="24" r="20" fill="#2b295b"/>
    <path fill="#ffefb8" d={phase.path}/>
    <g fill="#a6788a" opacity=".21">
      <circle cx="14" cy="17" r="4"/><circle cx="19" cy="13" r="2.5"/>
      <circle cx="19" cy="24" r="2"/><circle cx="13" cy="30" r="3"/>
      <circle cx="33" cy="20" r="5"/><circle cx="31" cy="16" r="3"/>
      <circle cx="28" cy="34" r="3.6"/><circle cx="36" cy="30" r="1.5"/>
    </g>
    <circle cx="24" cy="24" r="20" stroke="#fff8cf" strokeWidth=".65"/>
  </svg>;
}

export const encounters:Record<Companion,string>={
  classic:"Hay una señal bajita. ¿La escuchás?",
  mimo:"Si nos quedamos quietos, se abren.",
  pocket:"Una más y llego hasta la otra orilla.",
  orbit:"El viento cambió de dirección.",
  bit:"Acá la gravedad a veces se olvida de mí.",
  luma:"Me gusta cuando el agua se queda en silencio."
};

// Only one small fragment moves into focus. The silhouettes reveal who stirred it.
function Detail({design}:{design:Companion}){
  switch(design){
    case "classic":return <path fill="#fff7b0" d="M7 2h2v4h2v1h3v2h-3v1H9v4H7v-4H5V9H2V7h3V6h2Z"/>;
    case "mimo":return <>
      <path fill="#29685c" d="M7 6h2v5h2V9h4v3h-3v2H9v2H7v-2H4v-2H2v-2h4v2h1Z"/>
      <path fill="#ffe5d1" d="M6 1h4v2h3v4h-3v2H6V7H3V3h3Z"/><path fill="#ef8668" d="M6 4h4v3H6Z"/>
    </>;
    case "pocket":return <><path fill="#ffbc4d" d="M2 5h12v5H2Z"/><path fill="#fffbcc" d="M3 5h9v3H3Z"/></>;
    case "orbit":return <>
      <path d="M1 15 3 8 6 4l1 2 1-3 7-2-2 6-4 2 2 1-5 2H4Z" fill="#fffbe6"/>
      <path d="m1 15 10-10" stroke="#f0b880"/>
    </>;
    case "bit":return <>
      <path d="M3 5 9 2l5 4-1 5-6 3-5-3Z" fill="#534781"/>
      <path d="M3 5 9 2l5 4-6 2Z" fill="#b5ecff"/><path d="M3 5 8 8l-1 6-5-3Z" fill="#998df6"/>
    </>;
    case "luma":return <path d="M1 8q2-3 7-3m4 1q7 3-3 5H5l-3-1" fill="none" stroke="#c6fffe" strokeWidth=".8"/>;
  }
}
export function Encounter({design,point={x:.6,y:-.5}}:{design:Companion;point?:{x:number;y:number}}){
  const floor=design==="mimo"||design==="pocket"||design==="luma";
  const x=point.x<0?-1:1;
  const center=floor?50+x*32:Math.min(89,Math.max(11,50+point.x*48));
  const height=floor?81:Math.min(73,Math.max(12,50+point.y*47));
  return <span className={"sky-encounter detail-"+design} aria-hidden="true"
    style={{left:center+"%",top:height+"%","--facing":x} as React.CSSProperties}>
    {[0,1,2].map(i=><svg key={i} viewBox="0 0 16 16" style={{animationDelay:(.29+i*.24)+"s"}}>
      <Detail design={design}/>
    </svg>)}
  </span>;
}

export function SkyReport({scene,clock,period,ask,close}:{scene:SkyScene;clock:string;period:string;ask:()=>void;close:()=>void}){
  return <div className="sky-report">
    <p role="status"><strong>{scene.phase?.name}{scene.phase?.sign?" en "+scene.phase.sign:""}</strong>
      <span>{period} · {clock} local · {scene.phase?.percent} % de luz aprox.</span>
      <span>{scene.label}</span>
      <small>{scene.personal?"Tu carta":"Cielo general"} · Efecto visual · {weather[scene.kind].toLowerCase()}</small>
    </p>
    <div><button onClick={close}><Charm name="return" size={16}/>Volver</button>
      <button onClick={ask}><Charm name="bubble" size={18}/>Preparar pregunta</button></div>
  </div>;
}
