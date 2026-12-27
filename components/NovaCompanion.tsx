import React, { useState, useEffect } from "react";
import { novaFor, type NovaDesign } from "./NovaShell";
import NovaActor from "./NovaActor";
import { World } from "./World";
import {Medal} from "./ClubArt";
import { Charm, type Mark } from "./Charm";
import type { NovaActivity, NovaMood } from "../services/novaBehavior";
import { artDay,bondFor,profiles,todayPulse,type Care,type Topic } from "../services/personality";
import type { SkySnapshot } from "../types";
import {growth} from "../services/growth";

export type { NovaActivity };
export interface NovaCue { id:number; text:string; mood?:NovaActivity }
interface Props {
  revealChat?:number;
  clubOpen?:boolean;
  form?:ReturnType<typeof growth>;
  openMission?:()=>void;pin?:NovaDesign;missionDone?:boolean;
  activity:NovaActivity; cue:NovaCue; sound:boolean;
  design?:NovaDesign; solo?:boolean; compact?:boolean;
  liveSky?:SkySnapshot|null; example?:boolean; topic?:Topic; turn?:string; now?:string;
  onToggleMode?:()=>void; onCollection?:()=>void; onSuggest?:(text:string)=>void; onStyle?:()=>void;
}

const feelings:Record<Topic,Mark>={soft:"leaf",joy:"spark",love:"heart",work:"bolt",future:"planet",sky:"star",hello:"bubble"};
const signs:Record<NovaDesign,Mark>={classic:"spark",mimo:"heart",pocket:"bolt",orbit:"eye",bit:"planet",luma:"bubble"};
const careKeys=[["feed","Comer","feed"],["play","Jugar","playtime"],["rest","Siesta","rest"]] as const;
function loadBond(key:string,day:string) {
  try {return bondFor(JSON.parse(localStorage.getItem(key)??"null"),day);}
  catch {return bondFor(null,day);}
}

export default function NovaCompanion(props:Props) {
  return <Companion key={props.design} {...props}/>;
}

function Companion({activity,cue,sound,design="classic",solo=false,compact=false,onToggleMode,onCollection,form=growth(design),revealChat,clubOpen,
  liveSky=null,example=false,topic="hello",turn,now=new Date().toISOString(),onSuggest,onStyle,openMission,missionDone,pin}:Props) {
  const [mood,setMood]=useState<NovaMood>(activity);
  const [expanded,expand]=useState(false);
  const [stars,setStars]=useState(0);
  const [wakeCount,wake]=useState(0);
  const [game,play]=useState<number|null>(null);
  const [nap,sleep]=useState(false);
  const [treat,showTreat]=useState<{key:number;action:Care}|null>(null);
  const day=artDay(now);
  const storageKey="astropocket.pet.v1."+design;
  const [stored,setStored]=useState(()=>loadBond(storageKey,day));
  const bond=bondFor(stored,day);
  const nova=novaFor(design), profile=profiles[design];
  const sky=todayPulse(design,liveSky,example);
  const [mission,remember]=useState<ReturnType<typeof import("../services/quest").lastQuest>>();
  useEffect(()=>{
    let stale=false;
    remember(undefined);
    if(missionDone&&solo&&!clubOpen){
      void import("../services/quest").then(({lastQuest})=>{
        if(!stale)remember(lastQuest(day,design,example));
      }).catch(()=>{});
    }
    return ()=>{stale=true;};
  },[missionDone,day,design,example,solo,clubOpen]);

  React.useLayoutEffect(()=>{play(null);sleep(false);showTreat(null);expand(false);},[turn,solo,day,revealChat]);
  useEffect(()=>{if(activity!=="idle"){sleep(false);play(null);}},[activity]);
  useEffect(()=>{
    if(!treat)return;
    const timer=setTimeout(()=>showTreat(null),3200);
    return ()=>clearTimeout(timer);
  },[treat]);
  function care(action:Care) {
    const next=bondFor(stored,day,action);
    setStored(next);
    try{localStorage.setItem(storageKey,JSON.stringify(next));}catch{/* A private session still works. */}
    play(null);
    sleep(action==="rest");
    showTreat({action,key:Date.now()});
    if(action==="play")setStars(n=>n+1);
  }
  function start(action:Care) {
    sleep(false);
    showTreat(null);
    wake(i=>i+1);
    if(action==="rest"&&mood==="sleeping")return;
    if(action==="play"){play(game===null?0:null);return;}
    care(action);
  }
  const phrases:Partial<Record<NovaMood,string>>={
    sleeping:profile.rest,happy:nova.greeting,star:nova.trick,dragging:"¡Estoy en el aire!",
    recovering:"Aterrizaje perfecto.",listening:"Te escucho. Tomate tu tiempo.",
    scanning:topic==="hello"?"Estoy siguiendo las órbitas.":profile[topic],
    speaking:topic==="hello"?"Te cuento lo que veo.":profile[topic],warning:cue.text,
  };
  const caption=game!==null?"Tocá las tres estrellas. "+game+" de 3":
    treat?profile[treat.action==="feed"?"snack":treat.action]:
    phrases[mood]||(topic==="hello"&&mood==="curious"&&sky?sky.line:profile[topic]);
  const symbol:Mark=game!==null?"star":mood==="sleeping"?"rest":mood==="speaking"?"voice":
    mood==="happy"?"heart":mood==="star"?"star":treat?"spark":topic==="hello"?signs[design]:feelings[topic];
  const stage=<div className={solo?"pet-stage":"nova-station"} data-topic={topic} data-pulse={sky?.kind} data-mood={mood} data-game={game!==null}>
    <World design={design} mood={mood} compact={compact&&!solo}/>
    {openMission&&game===null&&(solo||!compact)&&<button type="button" className="mission-door" aria-label="Abrir misión e insignias" onClick={openMission}>
      {pin?<Medal design={pin}/>:<Charm name={missionDone?"check":"star"} size={17}/>}
      <span>{missionDone?"Insignias":"Jugar misión"}</span>
    </button>}
    {pin&&game===null&&(solo||!compact)&&<div className={"pin-light pin-"+pin} aria-hidden="true">
      <Charm name={signs[pin]} size={19}/><i/><i/>
    </div>}
    {solo&&<span className="celestial-halo" aria-hidden="true"><i/><i/><i/></span>}
    <NovaActor design={design} evolution={form.level} activity={activity} wakeSignal={cue.id+wakeCount} sound={sound} draggable
      onToggleMode={onToggleMode} onMood={setMood} starSignal={stars} nap={nap} onWake={()=>{sleep(false);if(treat?.action==="rest")showTreat(null);}}/>
    {game!==null?<button type="button" className="catch-star" data-step={game} aria-label={"Atrapar estrella "+(game+1)+" de 3"}
      onClick={()=>game===2?care("play"):play(game+1)}><Charm name="star" size={30}/></button>:
    treat?.action==="feed"?<span key={treat.key} className="treat"><Charm name="feed" size={34}/></span>:
    (solo||topic!=="hello")&&<span key={(turn||"")+symbol} className={"pet-emote feeling-"+symbol}><Charm name={symbol} size={22}/></span>}
  </div>;
  if(!solo)return <div className={"nova-bay variant-"+design}>
    {stage}
    <div className="nova-dialogue">
      <span className="nova-id">{nova.name.toUpperCase()} <small>{profile.quality} · {mood==="sleeping"?"En pausa":"En línea"}</small></span>
      <div className="nova-actions">
        <button onClick={onCollection}>CAMBIAR NOVA <Charm name="pet" size={16}/></button>
        <button onClick={onToggleMode}>SÓLO NOVA <Charm name="expand" size={16}/></button>
      </div>
      <p key={caption}>{caption}</p>
      {!compact&&<span className="nova-hint">Mantené pulsado para darme una estrella.</span>}
    </div>
  </div>;

  return <section className={"pet-deck variant-"+design} data-open={expanded} aria-label={"Compañero "+nova.name}>
    <div className="pet-head">
      <button type="button" className="pet-name" onClick={onCollection} aria-label={"Cambiar de compañero. Ahora "+nova.name}>
        <Charm name={signs[design]} size={22}/><strong>{nova.name}</strong><small>{form.name}</small><Charm name="down" size={14}/>
      </button>
      <button type="button" className="pet-voice" onClick={onStyle} aria-label="Configurar voz y lectura" title="Voz y lectura"><Charm name="voice"/></button>
    </div>
    {stage}
    <button type="button" className="form-track" onClick={openMission} aria-label={"Evolución de "+nova.name+" · "+form.name+". Abrir misión"}>
      <span><strong>{form.name}</strong><small>{form.next?form.remaining+(form.remaining===1?" misión para ":" misiones para ")+form.nextName:"Forma final · "+form.n+" misiones"}</small></span>
      <span className="form-meter" aria-hidden="true">{Array.from({length:7},(_,i)=><i key={i} data-fill={form.n>i}/>)}</span>
      <Charm name="right" size={15}/>
    </button>
    <div className="pet-caption" role="status"><span key={caption}>{caption}</span></div>
    <button className="pet-fold" aria-label={expanded?"Volver al chat":"Cuidar a "+nova.name} aria-expanded={expanded} onClick={()=>{expand(!expanded);play(null);}}>
      <Charm name={expanded?"collapse":"playtime"} size={21}/>{expanded?"Chat":"Cuidar"}
    </button>
    <div className="pet-care">
      {careKeys.map(([action,label,icon])=>
        <button key={action} type="button" className={"care-"+action} disabled={activity==="scanning"||activity==="speaking"}
          onClick={()=>start(action)} data-done={bond.care.includes(action)}>
          <Charm name={icon} size={22}/>{action==="rest"&&mood==="sleeping"?"Despertar":action==="play"&&game!==null?"Cancelar":label}
          {bond.care.includes(action)&&<i aria-label="Completado"><Charm name="check" size={11}/></i>}
        </button>)}
    </div>
    <div className="pet-bond">
      <span aria-label={bond.care.length+" de 3 cuidados hoy"}>{[0,1,2].map(i=><i key={i} data-full={i<bond.care.length}><Charm name="heart" size={17}/></i>)}</span>
      <small>{bond.days===0?"Primer día juntos":bond.days===1?"1 día juntos":bond.days+" días juntos"}</small>
    </div>
    {mission?<button className="pet-sky" type="button" onClick={()=>{expand(false);onSuggest?.(mission.prompt);}}>
      <span className="pet-orb"><Charm name="bubble" size={24}/></span>
      <span><small>Tu misión · {mission.status}</small><strong>{mission.action}</strong><span>{mission.label}</span></span>
      <Charm name="right" size={17}/>
    </button>:sky&&<button className="pet-sky" type="button" onClick={()=>{expand(false);onSuggest?.(sky.question);}} title={sky.question}>
      <span className="pet-orb"><Charm name="planet" size={27}/></span>
      <span><small>Preguntale a {nova.name} · Hoy</small><strong>{sky.position}</strong><span>{sky.detail}</span></span>
      <Charm name="right" size={17}/>
    </button>}
  </section>;
}
