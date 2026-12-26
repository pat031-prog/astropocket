import React,{useEffect,useRef,useState} from "react";
import type {NatalChart,SkySnapshot,TransitSearch} from "../types";
import {type ClubState,type Page} from "./useClub";
import {profiles,companions,type Companion} from "../services/personality";
import {dailyMission,missions,type Beacon} from "../services/club";
import {Charm} from "./Charm";
import {ClubScene,Medal,routeLength} from "./ClubArt";
import ClubFriends from "./ClubFriends";
import ClubAlerts from "./ClubAlerts";

export type ClubProps={
  state:ClubState;now:string;sky:SkySnapshot|null;forecast:TransitSearch|null;chart:NatalChart;
  example:boolean;design:Companion;calm:boolean;sound:boolean;
  onAsk:(text:string,date?:string,guide?:Companion)=>void;
  onObserve:(item:Beacon)=>void;
};
const pages=[["today","Misión","star"],["friends","Vínculos","link"],["alerts","Avisos","bell"]] as const;

export default function OrbitClub(props:ClubProps){
  const {state:c}=props;
  const dialog=useRef<HTMLDialogElement>(null);
  const body=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const el=dialog.current!;
    const onboarding=document.querySelector("dialog.birth-dialog[open]");
    const reveal=()=>{if(el.isConnected&&!el.open)el.showModal();};
    if(onboarding)onboarding.addEventListener("close",reveal,{once:true});
    else reveal();
    return ()=>{onboarding?.removeEventListener("close",reveal);el.close();};
  },[]);
  useEffect(()=>{if(body.current)body.current.scrollTop=0;},[c.page]);
  return <dialog className="orbit-club" aria-label="Club orbital" ref={dialog}
    onCancel={e=>{e.preventDefault();c.close();}} onClick={e=>{if(e.target===dialog.current)c.close();}}>
    <section>
      <header className="club-header">
        <span className="club-sigil"><Charm name="orbit" size={26}/></span>
        <div><small>ASTROPOCKET / 09</small><h2>Club orbital</h2></div>
        <button className="club-close" aria-label="Cerrar Club orbital" onClick={c.close}>×</button>
      </header>
      <nav aria-label="Secciones del club">{pages.map(([p,label,icon])=><button key={p} aria-pressed={c.page===p} onClick={()=>c.open(p as Page)}>
        <Charm name={icon} size={18}/>{label}{p==="alerts"&&c.due.length>0&&<b>{c.due.length}</b>}
      </button>)}</nav>
      {c.volatile&&<div role="alert">El navegador no permite guardar. Los cambios duran esta sesión.</div>}
      <div className="club-scroll" ref={body}>
        {c.page==="today"?<Mission key={c.day} {...props}/>:c.page==="friends"?<ClubFriends {...props}/>:<ClubAlerts {...props}/>}
      </div>
    </section>
  </dialog>;
}

function Mission({state:c,sky,example,now,onAsk,sound,calm}:ClubProps){
  const mission=dailyMission(now,sky,example);
  const {guide,design,day}=mission;
  const already=c.book.log.includes(day);
  const [step,setStep]=useState(0);
  const [active,select]=useState<Companion>(design);
  const [award,setAward]=useState(false);
  const canvas=useRef<HTMLCanvasElement>(null);
  const collection=new Set(c.book.log.map(d=>dailyMission(d+"T12:00:00Z",null,false).design));
  function collect(){
    if(already)return;
    if(step+1<routeLength(design)){setStep(step+1);return;}
    c.patch({log:[...c.book.log,day],opened:day});
    select(design);
    setAward(true);
    if(calm||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    void import("canvas-confetti").then(({default:confetti})=>{
      const el=canvas.current;
      if(!el)return;
      const colors=["--art-honey","--art-ice","--art-rose"].map(key=>getComputedStyle(el).getPropertyValue(key).trim());
      const burst=confetti.create(el,{resize:true,disableForReducedMotion:true});
      void burst({particleCount:44,spread:86,colors,shapes:["star","circle"],ticks:78,scalar:.84,startVelocity:24,origin:{x:.49,y:.58}});
    }).catch(()=>{});
  }
  return <div className="club-page">
    <div className="mission-title">
      <div><small>{new Date(now).toLocaleDateString("es-AR",{day:"numeric",month:"long",timeZone:"Etc/GMT+3"})} · {guide.name}</small>
      <h3>{mission.title}</h3></div>
      <Medal design={design} dim={!already}/>
    </div>
    <div className="mission-game">
      <ClubScene design={design} step={step} done={already} catchNext={collect} sound={sound}/>
      <canvas aria-hidden="true" ref={canvas}/>
      <div role="status" className="mission-status">
        <Charm name={already?"check":"star"} size={17}/>
        {already?(award?"¡Insignia conseguida! ":"Misión de hoy completa · ")+mission.pin:"Tocá la estrella encendida para unir la figura."}
      </div>
    </div>
    <div className="daily-reading">
      <div><strong>{mission.label||"Cielo de hoy"}</strong><span>{mission.detail||"Sin datos en este momento"}</span></div>
      <p>{mission.action}</p>
      <button className="club-primary" onClick={()=>onAsk(mission.prompt,undefined,design)}><Charm name="bubble"/>Charlar con {guide.name}<Charm name="right" size={16}/></button>
      {example&&<small>Carta de ejemplo · El cielo de hoy es real. Creá tu carta para ver contactos personales.</small>}
    </div>
    <div className="stamp-book">
      <div className="club-line"><h4>Mis insignias</h4><span>{collection.size} de 6 · {c.book.log.length} {c.book.log.length===1?"día":"días"}</span></div>
      <div className="stamp-row">{companions.map(id=><button aria-label={profiles[id].name+" · "+missions[id][0]} aria-pressed={active===id} key={id} onClick={()=>select(id)}>
        <Medal design={id} dim={!collection.has(id)}/><span>{profiles[id].name}</span>
      </button>)}</div>
      {collection.has(active)&&<button className="wear-pin" aria-pressed={c.book.pin===active} onClick={()=>c.patch({pin:c.book.pin===active?undefined:active})}>
        <Charm name={c.book.pin===active?"check":"spark"} size={17}/>{c.book.pin===active?"Quitar de mi paisaje":"Llevar "+missions[active][0]+" a mi paisaje"}
      </button>}
      <small>{missions[active][0]} · {collection.has(active)?missions[active][1]+".":active===design?"Uní las estrellas para conseguirla.":"Volvé cuando "+profiles[active].name+" guíe la misión."} La figura cambia a las 00 h de Argentina.</small>
    </div>
  </div>;
}
