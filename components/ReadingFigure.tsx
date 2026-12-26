import React,{useState} from "react";
import type {Aspect} from "../types";
import {aspectName} from "../services/astroDisplay";
import {geometry,type Drawing} from "../services/illustration";
import {Charm} from "./Charm";

const angles=Object.keys(geometry) as Aspect["type"][];
function OrbitSketch({angle,moon=false}:{angle:number;moon?:boolean}) {
  const point=(a:number,r:number)=>[60+r*Math.sin(a*Math.PI/180),60-r*Math.cos(a*Math.PI/180)];
  const [x,y]=point(angle,33);
  const [u,v]=point(angle,17);
  const edge=Math.cos(angle*Math.PI/180),side=angle<=180?1:0;
  return <svg viewBox="0 0 120 120" className="orbit-sketch" role="img" aria-label={(moon?"Elongación lunar ":"Separación ")+angle.toFixed(1)+" grados"}>
    <circle cx="60" cy="60" r="55" fill="var(--night-ink)" stroke="var(--art-ice)" strokeOpacity=".44"/>
    {Array.from({length:36},(_,i)=><path key={i} transform={"rotate("+i*10+" 60 60)"} d={i%3?"M60 8v2":"M60 8v5"} stroke="#fff" opacity={i%3?.24:.7}/>)}
    <g transform="rotate(-38 60 60)">
      {[33,43].map(r=><circle key={r} cx="60" cy="60" r={r} fill="none" stroke="#ffffff40"/>)}
      <path d={"M60 17V60L"+x+" "+y} fill="none" stroke="var(--art-ice)" strokeWidth="1.6" strokeLinecap="round"/>
      <path d={"M60 60V43A17 17 0 "+(angle>180?1:0)+" 1 "+u+" "+v+"Z"} fill="var(--art-ice)" fillOpacity=".3" stroke="var(--art-ice)"/>
      <circle cx="60" cy="17" r="6" fill="var(--art-honey)" stroke="#fff6c2"/>
      <circle cx={x} cy={y} r="4.6" fill="var(--art-rose)" stroke="white"/>
      <path d={"M60 17L"+x+" "+y} stroke="white" strokeDasharray="2 3" opacity=".7"/>
    </g>
    {moon?<g>
      <circle cx="60" cy="60" r="22" fill="#342f53" stroke="white"/>
      <path d={"M60 39A21 21 0 0 "+side+" 60 81 A"+Math.abs(21*edge)+" 21 0 0 "+(edge<0?side:1-side)+" 60 39Z"} fill="#fff4cb"/>
    </g>:<path d="M60 54l1.6 4.4L66 60l-4.4 1.6L60 66l-1.6-4.4L54 60l4.4-1.6Z" fill="white"/>}
  </svg>;
}
function Figure({drawing,angleType}:{drawing?:Drawing;angleType:Aspect["type"]}) {
  const moon=drawing?.kind==="moon";
  const [angle,title,example]=geometry[angleType];
  const date=drawing?.date?new Date(drawing.date).toLocaleDateString("es-AR",{timeZone:"Etc/GMT+3"}):"";
  return <figure className="reading-figure">
    <OrbitSketch key={angleType} angle={drawing?.angle??angle} moon={moon}/>
    <figcaption>
      <small>{moon?"Fase lunar":!drawing?"Ejemplo":(drawing.example?"Carta de ejemplo · ":"")+(drawing.source==="natal"?"Natal":drawing.source==="forecast"?"Tránsito previsto":"Tránsito")}{date&&" · "+date}</small>
      <strong>{moon?drawing.phase:aspectName(angleType)+" · "+(drawing?Number(drawing.angle.toFixed(2)).toLocaleString("es-AR"):angle)+"°"}</strong>
      {drawing?.kind==="aspect"&&<span className="point-key"><b/>{drawing.transit}{drawing.source!=="natal"?" en tránsito":""} <b/>{drawing.natal} natal</span>}
      {moon?<p>El Sol y la Luna están separados por {drawing.angle.toFixed(1)}° en el ciclo lunar. Vemos iluminado el {Math.round(50*(1-Math.cos(drawing.angle*Math.PI/180)))} % del disco.</p>:
        <p><b>{title}.</b> {drawing?"Ejemplo · ":""}{example}</p>}
    </figcaption>
  </figure>;
}
export function ReadingFigure({drawing}:{drawing:Drawing}) {
  return <details className="drawing-detail">
    <summary><Charm name="drawing"/> Ver dibujo · {drawing.kind==="moon"?drawing.phase:aspectName(drawing.type)} <Charm name="down" size={15}/></summary>
    <Figure drawing={drawing} angleType={drawing.kind==="aspect"?drawing.type:"Conjunction"}/>
  </details>;
}
export function Sketchbook({dialog,ask}:{dialog:React.RefObject<HTMLDialogElement|null>;ask:(prompt:string)=>void}){
  const [type,choose]=useState<Aspect["type"]>("Square");
  return <dialog ref={dialog} className="sketchbook" aria-label="Guía ilustrada de aspectos">
    <div className="module-heading"><span>Los aspectos en dibujos</span><button type="button" onClick={()=>dialog.current?.close()} aria-label="Cerrar guía">×</button></div>
    <div className="sketch-page">
      <p>El ángulo entre dos puntos de la carta se llama aspecto. Elegí uno para ver cómo se forma.</p>
      <div className="sketch-picks">{angles.map(a=><button type="button" key={a} aria-label={aspectName(a)} onClick={()=>choose(a)} aria-pressed={a===type}>
        <OrbitSketch angle={geometry[a][0]}/>{aspectName(a)}
      </button>)}</div>
      <Figure angleType={type}/>
      <button type="button" className="sketch-ask" onClick={()=>{dialog.current?.close();ask("¿Hay "+(type==="Sextile"||type==="Trine"?"algún ":"alguna ")+aspectName(type).toLowerCase()+" en mi carta natal? Si la hay, explicámela con un dibujo y un ejemplo cotidiano.");}}>Buscar en mi carta <Charm name="right" size={16}/></button>
    </div>
  </dialog>;
}
