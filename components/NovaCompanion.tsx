import React, { useState, useEffect } from "react";
import { novaFor, type NovaDesign } from "./NovaShell";
import NovaActor from "./NovaActor";
import { World,WorldContext } from "./World";
import { daylight,skyScene } from "../services/livingSky";
import { Encounter,encounters,LunarDisc,SkyReport } from "./SkyArt";
import {Medal} from "./ClubArt";
import { Charm, type Mark } from "./Charm";
import type { NovaActivity, NovaMood } from "../services/novaBehavior";
import { artDay,bondFor,profiles,todayPulse,type Care,type Topic } from "../services/personality";
import type { SkySnapshot } from "../types";
import {growth} from "../services/growth";

export type { NovaActivity };
export interface NovaCue { id:number; text:string; mood?:NovaActivity }
interface Props {
  home:boolean; hasDraft:boolean;
  onHome:()=>void; onChat:()=>void;
  form?:ReturnType<typeof growth>;
  openMission?:()=>void;pin?:NovaDesign;missionDone?:boolean;
  activity:NovaActivity; cue:NovaCue; sound:boolean;
  design?:NovaDesign; compact?:boolean;
  liveSky?:SkySnapshot|null; example?:boolean; topic?:Topic; turn?:string; now?:string;
  onCollection:()=>void; onSuggest:(text:string)=>void;
}

const feelings:Record<Topic,Mark>={soft:"leaf",joy:"spark",love:"heart",work:"bolt",future:"planet",sky:"star",hello:"bubble"};
const signs:Record<NovaDesign,Mark>={classic:"spark",mimo:"heart",pocket:"bolt",orbit:"eye",bit:"planet",luma:"bubble"};
const careKeys=[["play","Estrellas","star"],["feed","Comer","feed"],["rest","Siesta","rest"]] as const;
function loadBond(key:string,day:string) {
  try {return bondFor(JSON.parse(localStorage.getItem(key)??"null"),day);}
  catch {return bondFor(null,day);}
}

export default function NovaCompanion(props:Props) {
  return <Companion key={props.design} {...props}/>;
}

function Companion({activity,cue,sound,design="classic",home,compact=false,onHome,onChat,hasDraft,onCollection,form=growth(design),
  liveSky=null,example=false,topic="hello",turn,now=new Date().toISOString(),onSuggest,openMission,missionDone,pin}:Props) {
  const [mood,setMood]=useState<NovaMood>(activity);
  const [screen,setScreen]=useState<"rest"|"choices"|"care"|"sky">("rest");
  const [visit,setVisit]=useState(0);
  const lunarButton=React.useRef<HTMLButtonElement>(null);
  const {theme,clock}=React.useContext(WorldContext);
  const light=clock??daylight(new Date(now));
  const scene=React.useMemo(()=>skyScene(design,liveSky,example),[design,liveSky,example]);
  const report=home&&screen==="sky"&&!!scene?.phase;
  const moonSide=(theme==="garden"||theme==="bloom")?1:-1;
  const [look,aim]=useState({x:0,y:0});
  // At rest, alternate between the Moon and the visitor in each landscape.
  const [watchVisitor,setWatchVisitor]=useState(false);
  useEffect(()=>{
    if(home&&mood==="curious")setWatchVisitor(last=>!last);
  },[mood,home]);
  const visitor=theme==="bloom"?{x:.54,y:.29}:theme==="garden"?{x:-.56,y:.41}:{x:-.24,y:-.68};
  const attention=visit?look:watchVisitor?visitor:{x:moonSide*.66,y:-.58};
  function discover(x:number,y:number){
    aim({x,y});
    sleep(false);
    showTreat(null);
    wake(i=>i+1);
    setVisit(n=>n+1);
  }
  function closeSky(){
    setScreen("rest");
    setVisit(0);
    lunarButton.current?.focus({preventScroll:true});
  }
  useEffect(()=>{
    if(!visit)return;
    const timer=setTimeout(()=>setVisit(0),3900);
    return ()=>clearTimeout(timer);
  },[visit]);
  useEffect(()=>{
    if(screen==="sky"&&!scene?.phase)setScreen("rest");
  },[scene?.phase,screen]);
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
  React.useLayoutEffect(()=>{play(null);sleep(false);showTreat(null);setScreen("rest");},[day]);
  useEffect(()=>{if(!home)sleep(false);},[home]);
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
  const caption=treat?profile[treat.action==="feed"?"snack":treat.action]:
    phrases[mood]||(topic==="hello"&&mood==="curious"&&sky?sky.line:profile[topic]);
  const symbol:Mark=game!==null?"star":mood==="sleeping"?"rest":mood==="speaking"?"voice":
    mood==="happy"?"heart":mood==="star"?"star":treat?"spark":topic==="hello"?signs[design]:feelings[topic];
  const atRest=screen==="rest" && game===null;
  const watching=home&&(atRest||report)&&!nap&&!treat&&
    (mood==="curious"||(visit>0&&mood==="idle")||mood==="recovering");
  const choices=screen==="choices";
  const actionLabel=game!==null?"Dejar de jugar con "+nova.name:screen==="care"?"Volver a las opciones de "+nova.name:choices?"Cerrar opciones":"Tocá a "+nova.name;
  function tap() {
    setVisit(0);
    if(!home){onHome();return;}
    if(game!==null){play(null);setScreen("care");return;}
    setScreen(choices?"rest":"choices");
  }
  const firstChoice=React.useRef<HTMLButtonElement>(null);
  const actorArea=React.useRef<HTMLDivElement>(null);
  const lastHome=React.useRef(home);
  React.useLayoutEffect(()=>{
    if(home!==lastHome.current) {
      lastHome.current=home;
      setVisit(0);
      setScreen("rest");
      play(null);
      if(home)actorArea.current?.querySelector("button")?.focus({preventScroll:true});
      return;
    }
    if(!home)return;
    if(game!==null)actorArea.current?.querySelector<HTMLButtonElement>(".catch-star")?.focus({preventScroll:true});
    else if(screen!=="rest")firstChoice.current?.focus({preventScroll:true});
  },[home,screen,game]);
  useEffect(()=>{
    if(!home||atRest)return;
    const back=(e:KeyboardEvent)=>{
      if(e.key!=="Escape"||document.querySelector("dialog[open]"))return;
      e.preventDefault();
      if(screen==="sky"){closeSky();return;}
      if(game!==null){play(null);return;}
      setScreen(choices?"rest":"choices");
      actorArea.current?.querySelector("button")?.focus({preventScroll:true});
    };
    document.addEventListener("keydown",back);
    return ()=>document.removeEventListener("keydown",back);
  },[home,screen,game]);
  const announce=game!==null?"Tocá las tres estrellas. "+game+" de 3.":
    watching&&visit>0?encounters[design]:
    mood==="star"&&!treat?nova.trick:
    screen==="care"&&!treat&&!nap?"¿Qué hacemos juntos?":
    choices&&!treat?(missionDone?"¡Ya hicimos la misión de hoy! ¿Seguimos?":"Encontré una misión para hoy. ¿Venís?"):
    caption;
  return <section className={"habitat variant-"+design} data-scene={home?"home":"talk"}
    data-screen={screen} data-playing={game!==null} aria-label={"Compañero "+nova.name}>
    <div className="pet-stage" ref={actorArea} data-topic={topic} data-pulse={scene?.kind} data-mood={mood}
      data-watching={watching} data-game={game!==null} data-place={theme} data-period={light.period}
      onClick={e=>{
        if(!home||!atRest||e.target!==e.currentTarget)return;
        const box=e.currentTarget.getBoundingClientRect();
        discover(2*(e.clientX-box.left)/box.width-1,2*(e.clientY-box.top)/box.height-1);
      }}>
      <World design={design} mood={mood} scene={scene}/>
      {watching&&visit>0&&!report&&<Encounter key={visit} design={design} point={attention}/>}
      {pin&&<div className={"pin-light pin-"+pin} aria-hidden="true"><Medal design={pin}/></div>}
      <span className="pet-shadow" aria-hidden="true"/>
      <NovaActor design={design} evolution={form.level} activity={activity} wakeSignal={cue.id+wakeCount} sound={sound} draggable
        focusPoint={watching?attention:undefined}
        onTap={tap} onToggleMode={home?onChat:undefined} expanded={home?choices:undefined}
        tapLabel={home?(atRest?"Tocar a "+nova.name+" para charlar, jugar o ver la misión":actionLabel):"Volver al paisaje de "+nova.name}
        onMood={setMood} starSignal={stars} nap={nap} onWake={()=>{sleep(false);if(treat?.action==="rest")showTreat(null);}}/>
      {game!==null?<button type="button" key={game} className="catch-star" data-step={game} aria-label={"Atrapar estrella "+(game+1)+" de 3"}
        onClick={()=>{
          if(game===2)care("play");
          else {setStars(n=>n+1);play(game+1);}
        }}><Charm name="star" size={30}/></button>:
      treat?.action==="feed"?<span key={treat.key} className="treat"><Charm name="feed" size={34}/></span>:
      !watching&&(!home||mood==="success")&&mood!=="idle"&&<span key={(turn||"")+symbol} className={"pet-emote feeling-"+symbol}><Charm name={symbol} size={22}/></span>}
      {scene?.phase&&(home&&game===null?
        <button type="button" className="sky-moon" ref={lunarButton} aria-expanded={report}
          aria-label={(report?"Cerrar":"Explorar")+" el cielo de hoy · "+scene.phase.name+" · "+scene.phase.percent+" % de luz"}
          onClick={()=>{if(report)closeSky();else {discover(moonSide*.66,-.58);setScreen("sky");}}}>
          <LunarDisc phase={scene.phase}/>
          <span>{scene.phase.name}</span>
        </button>:<span className="sky-moon" aria-hidden="true"><LunarDisc phase={scene.phase}/></span>)}
      {home&&game===null&&sky&&<button className="weather-note" onClick={()=>onSuggest(sky.question)}
        title={sky.detail+" · Preparar pregunta"}><Charm name={signs[design]} size={17}/>{sky.position}<Charm name="right" size={14}/></button>}
      {!home&&turn&&<span aria-hidden="true" key={turn} className="letter-flight"><Charm name="send" size={24}/></span>}
    </div>
    <div className="pet-script">
      {report&&scene?<SkyReport scene={scene} clock={light.clock} period={light.period} close={closeSky}
        ask={()=>onSuggest(scene.question)}/>:<>
      <button className="pet-signature" onClick={onCollection} aria-label={"Cambiar de compañero. Ahora "+nova.name}>
        <Charm name={signs[design]} size={18}/>{nova.name}<span>{form.name}</span><Charm name="down" size={15}/>
      </button>
      <p role="status"><span key={announce}>{announce}</span></p>
      {home && (atRest?
        <button className="pet-invite" onClick={tap}>
          <Charm name="up" size={16}/>Tocá a {nova.name}{hasDraft?" · Hay un borrador":compact?" para seguir":""}
        </button>
        :game!==null?
          <button className="pet-invite" onClick={tap}>Salir del juego</button>
        :choices?
          <div className="pet-choices">
            <button ref={firstChoice} onClick={onChat}><Charm name="bubble"/>Charlar</button>
            <button onClick={()=>setScreen("care")}><Charm name="playtime"/>Jugar</button>
            <button onClick={()=>{setScreen("rest");openMission?.();}}><Charm name={missionDone?"check":"star"}/>Misión de hoy</button>
          </div>
        :<>
          <div className="pet-choices">
            {careKeys.map(([action,label,icon],i)=><button key={action} ref={i===0?firstChoice:undefined}
              onClick={()=>start(action)} aria-label={action==="rest"&&mood==="sleeping"?"Despertar":label}>
              <Charm name={icon}/>{action==="rest"&&mood==="sleeping"?"Despertar":label}
              {bond.care.includes(action)&&<Charm name="check" size={14}/>}
            </button>)}
          </div>
          <div className="pet-stats">
            <button onClick={tap}><Charm name="return" size={16}/>Volver</button>
            <span>{bond.days<=1?"Primer día":bond.days+" días juntos"}</span>
            <span aria-label={bond.care.length+" de 3 cuidados hoy"}>{[0,1,2].map(i=>
              <i key={i} data-full={i<bond.care.length}><Charm name="heart" size={17}/></i>)}</span>
          </div>
        </>)}
      {!home&&<button className="pet-invite" onClick={openMission}>
        <Charm name={missionDone?"check":"star"} size={17}/>
        {missionDone?"Misión cumplida":"Misión de hoy"}
        {form.next&&<span> · {form.remaining===1?"1 misión":form.remaining+" misiones"} para {form.nextName}</span>}
      </button>}
      </>}
    </div>
  </section>;
}
