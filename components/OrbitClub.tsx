import React,{useEffect,useRef,useState} from "react";
import type {NatalChart,NatalProfile,SkySnapshot,TransitSearch,ChatMessage,TraditionMode} from "../types";
import ReadingRoom from "./ReadingRoom";
import {growth,win} from "../services/growth";
import {type ClubState,type Page} from "./useClub";
import {profiles,companions,type Companion} from "../services/personality";
import {missions,type Beacon} from "../services/club";
import {Charm} from "./Charm";
import {Medal} from "./ClubArt";
import Expedition from "./Expedition";
import ClubFriends from "./ClubFriends";
import ClubAlerts from "./ClubAlerts";

export type ClubProps={
  profile:NatalProfile|null;onMap:(map:"natal"|"sky")=>void;
  messages:ChatMessage[];mode:TraditionMode;onSolo:(design:Companion)=>void;
  state:ClubState;now:string;sky:SkySnapshot|null;forecast:TransitSearch|null;chart:NatalChart;
  example:boolean;design:Companion;calm:boolean;sound:boolean;
  onAsk:(text:string,date?:string,guide?:Companion)=>void;
  onObserve:(item:Beacon)=>void;
};
const pages=[["readings","Lecturas","orbit"],["today","Misión","star"],["friends","Vínculos","link"],["alerts","Avisos","bell"]] as const;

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
  return <dialog className="orbit-club" aria-label="Lecturas y actividades" ref={dialog}
    onCancel={e=>{e.preventDefault();c.close();}} onClick={e=>{if(e.target===dialog.current)c.close();}}>
    <section>
      <header className="club-header">
        <span className="club-sigil"><Charm name="orbit" size={26}/></span>
        <div><h2>{{readings:"Otras miradas",today:"Misión de hoy",friends:"Vínculos",alerts:"Avisos"}[c.page!]}</h2></div>
        <button className="club-close" aria-label="Cerrar" onClick={c.close}>×</button>
      </header>
      <nav aria-label="Secciones">{pages.map(([p,label,icon])=><button key={p} aria-pressed={c.page===p} onClick={()=>c.open(p as Page)}>
        <Charm name={icon} size={18}/>{label}{p==="alerts"&&c.due.length>0&&<b>{c.due.length}</b>}
      </button>)}</nav>
      {c.volatile&&<div role="alert">El navegador no permite guardar. Los cambios duran esta sesión.</div>}
      <div className="club-scroll" ref={body}>
        {c.page==="readings"?<ReadingRoom {...props}/>:c.page==="today"?<Mission key={c.day} {...props}/>:c.page==="friends"?<ClubFriends {...props}/>:<ClubAlerts {...props}/>}
      </div>
    </section>
  </dialog>;
}

function Mission(props:ClubProps){
  const {state:c}=props;
  const day=c.day;
  const [design,select]=useState<Companion>(props.design);
  const active=design;
  const collection=new Set(companions.filter(id=>growth(id,c.book.wins).n>0));
  const form=growth(design,c.book.wins);
  return <div className="club-page">
    <div className="guide-select">
      <label>Compañero<select value={design} onChange={e=>select(e.target.value as Companion)}>
        {companions.map(id=><option key={id} value={id}>{profiles[id].name}{c.book.wins[id]?.includes(day)?" · Hecha":""}</option>)}
      </select></label>
      <span><strong>{form.name}</strong><small>{form.next?form.n+" / "+form.next+" · "+form.nextName:"Evolución completa"}</small></span>
    </div>
    <Expedition key={design} {...props} design={design} award={()=>{
      c.patch({log:c.book.log.includes(day)?c.book.log:[...c.book.log,day],wins:win(c.book.wins,design,day),opened:day});
    }}/>
    <div className="stamp-book">
      <div className="club-line"><h4>Mis insignias</h4><span>{collection.size} de 6 · {c.book.log.length} {c.book.log.length===1?"día":"días"}</span></div>
      <div className="stamp-row">{companions.map(id=><button aria-label={profiles[id].name+" · "+missions[id][0]} aria-pressed={active===id} key={id} onClick={()=>select(id)}>
        <Medal design={id} dim={!collection.has(id)}/><span>{profiles[id].name}</span>
      </button>)}</div>
      {collection.has(active)&&<button className="wear-pin" aria-pressed={c.book.pin===active} onClick={()=>c.patch({pin:c.book.pin===active?undefined:active})}>
        <Charm name={c.book.pin===active?"check":"spark"} size={17}/>{c.book.pin===active?"Quitar de mi paisaje":"Llevar "+missions[active][0]+" a mi paisaje"}
      </button>}
      <small>{missions[active][0]} · {collection.has(active)?missions[active][1]+".":"Completá la misión para conseguirla."} Cada compañero crece una vez por día. El mapa se renueva a las 00 h de Argentina.</small>
    </div>
  </div>;
}
