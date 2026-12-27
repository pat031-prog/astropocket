import React,{useEffect,useMemo,useRef,useState} from "react";
import {missions} from "../services/club";
import {profiles} from "../services/personality";
import {growth} from "../services/growth";
import {threadFor,threads,threadIds,angleOf,symbols,reflection,type Thread} from "../services/skyFocus";
import {chooseFocus,clue,feedback,optionsFor,questSeed,questionFor,storedQuest,type Save} from "../services/quest";
import {Anchor,AspectSeal,ReturnDate} from "./MissionOrbit";
import {adventures,boardFor,cols,elements,playPath,solution,walk} from "../services/expedition";
import {planetName,SIGNS,aspectName} from "../services/astroDisplay";
import {Charm} from "./Charm";
import {World} from "./World";
import NovaActor from "./NovaActor";
import {Gate,Gem,Island,Rune,Crest} from "./ExpeditionArt";
import {Medal} from "./ClubArt";
import type {ClubProps} from "./OrbitClub";
import "./expedition.css";

const keys:Record<string,number>={ArrowUp:-cols,ArrowDown:cols,ArrowLeft:-1,ArrowRight:1};
export default function Expedition(props:ClubProps&{award:()=>void}){
  const {state:c,example,sky,sound,calm,onAsk,award,design,messages,mode,onSolo}=props;
  const {day}=c;
  const guide=profiles[design],pin=missions[design][0];
  const storage="astropocket.mission.v2."+design;
  const [p,save]=useState<Save>(()=>{try{return storedQuest(day,design,example,localStorage.getItem(storage));}catch{return storedQuest(day,design,example,null);}});
  const [override,setOverride]=useState<Thread>();
  const [evolved,celebrate]=useState(false);
  const suggested=threadFor(messages);
  const f=p.focus||chooseFocus(messages,design,sky,mode,example,override);
  const seed=f?questSeed(f,design):"";
  const story=adventures[design];
  const form=growth(design,c.book.wins);
  const board=useMemo(()=>boardFor(day,seed),[day,seed]);
  const best=useMemo(()=>solution(board,{at:board.start,mask:0}).length,[board]);
  const [hint,setHint]=useState(false);
  const [note,say]=useState("");
  const [temporary,warn]=useState(false);
  const [spark,flash]=useState(0);
  const canvas=useRef<HTMLCanvasElement>(null);
  const root=useRef<HTMLDivElement>(null);
  const state=playPath(board,p.path);
  const count=board.gems.filter((_,i)=>state.mask&(1<<i)).length;
  const sign=f?.sign??-1;
  const a=f?.contact;
  const element=sign%4;
  const answer=a?angleOf(a.type):element;
  const planet=planetName(f?.body||guide.planet);
  const options=f?optionsFor(f,design):story.options;
  const help=a?aspectName(a.type)+" corresponde a "+answer+"°. Elegí su dibujo.":elements[element]?.clue;
  const subject=planet==="Luna"?"La Luna":planet;
  const finished=p.choice!==undefined;
  const stage=finished?3:p.solved?2:state.at===board.gate?1:0;
  const first=solution(board,state)[0];
  const record=c.book.wins[design]?.includes(day);
  const action=options[p.choice??0];
  useEffect(()=>{
    try{if(p.focus)localStorage.setItem(storage,JSON.stringify({...p,example,design}));else localStorage.removeItem(storage);}catch{warn(true);}
  },[p,storage,example,design]);
  useEffect(()=>{
    setHint(false);say("");
    root.current?.closest(".club-scroll")?.scrollTo(0,0);
  },[stage]);
  function move(to:number){
    if(stage!==0||!f)return;
    const next=walk(board,state,to);
    if(!next){
      say(to===board.gate&&count<3?"El portal necesita los tres cristales.":board.rocks.includes(to)?"Esa roca bloquea el paso. Rodeala por las islas celestes.":"Solo podés avanzar una isla por vez. Tocá una de las celestes.");
      return;
    }
    if(next.mask!==state.mask)flash(x=>x+1);
    say(next.mask!==state.mask?clue(f,count+1):"");
    save({...p,focus:f,path:[...p.path,to],sign:to===board.gate&&sign>=0?sign:undefined});
  }
  function choose(n:number){
    if(n!==answer){say("Probá otra vez. "+help);return;}
    flash(x=>x+1);save({...p,sign,solved:true});
  }
  function launch(choice:number){
    save({...p,choice});
    celebrate(!record&&form.remaining===1);award();flash(x=>x+1);
    if(calm||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    void import("canvas-confetti").then(({default:confetti})=>{
      const el=canvas.current;
      if(!el)return;
      const burst=confetti.create(el,{resize:true,disableForReducedMotion:true});
      void burst({particleCount:58,spread:96,colors:[story.color,"#ffe594","#f6a8d8","#a6ffef"],shapes:["star","circle"],ticks:86,scalar:.86,startVelocity:26,origin:{x:.5,y:.61}});
    }).catch(()=>{});
  }
  function restart(){celebrate(false);setOverride(undefined);save({day,path:[],solved:false});setHint(false);say("");}
  const objective=stage===0?count===3?"Llevá a "+guide.name+" al portal abierto":"Juntá los 3 cristales y llegá al portal":
    stage===1?"Abrí el sello de "+(planet==="Luna"?"la Luna":planet):stage===2?"Elegí una acción para hoy":evolved?guide.name+" evolucionó a "+form.name:"Misión cumplida · "+pin;
  const message=stage===0?(note||(count===3?"Avanzá al portal brillante.":p.path.length?story.intro:"Tocá una isla celeste junto a "+guide.name+" para avanzar.")):
    stage===1?(note||(a?"¿Qué ángulo le corresponde a este aspecto cuando es exacto?":subject+" está en "+SIGNS[sign]+". ¿De qué elemento es ese signo?")):
    stage===2?(a?symbols[a.type][1]:SIGNS[sign]+" es de "+elements[element].name.toLowerCase()+". "+elements[element].lesson):action[1];
  if(!f)return <p role="status" className="quest-instruction">Buscando posiciones de hoy… Si el cielo no carga, revisá la conexión y volvé a abrir la misión.</p>;
  const medal=p.path.length===best?"Ruta perfecta":p.path.length+" pasos · Mejor ruta en "+best;
  return <div className="expedition" ref={root} style={{"--aura":story.color} as React.CSSProperties}>
    <div className="mission-title">
      <div><small>{guide.name} · {story.title}</small><h3>{objective}</h3></div>
      <Medal design={design} dim={!record}/>
    </div>
    <div className="journey" aria-label="Progreso de la misión">
      {["Explorar","Descifrar","Elegir"].map((s,i)=><span key={s} data-done={stage>i} aria-current={stage===i?"step":undefined}>
        <b>{stage>i?<Charm name="check" size={14}/>:i+1}</b>{s}
      </span>)}
    </div>
    <Anchor f={f} example={example}/>
    {stage===0&&(p.focus?<div className="quest-thread locked-thread"><span>En juego · {threads[f.thread].label}</span><button onClick={restart}>Cambiar tema</button></div>:<label className="quest-thread"><span>{override?"Tu elección":suggested==="open"?"Elegí un tema":"De tu charla"}</span>
      <select aria-label="Tema de la misión" value={override??"auto"} onChange={e=>{setOverride(e.target.value==="auto"?undefined:e.target.value as Thread);setHint(false);say("");}}>
        <option value="auto">{threads[suggested].label} · Auto</option>
        {threadIds.map(id=><option key={id} value={id}>{threads[id].label}</option>)}
      </select></label>)}
    <p className="quest-instruction" role="status" aria-live="polite">{message}</p>
    <div className="mission-game">
      <div className="club-scene expedition-scene" data-stage={stage}>
        <World design={design} mood={finished?"success":stage?"star":"idle"}/>
        <div className="dawn" aria-hidden="true"/>
        {stage===0?<div className="map-board" role="group" tabIndex={0} aria-label={"Mover a "+guide.name+" con flechas o tocando las islas"} onKeyDown={e=>{
          if(keys[e.key]){e.preventDefault();move(state.at+keys[e.key]);}
        }}>
          {Array.from({length:20},(_,i)=>{
            const rock=board.rocks.includes(i),here=i===state.at,gate=i===board.gate;
            const index=board.gems.indexOf(i),gem=index>=0&&!(state.mask&(1<<index));
            const lit=!!walk(board,state,i),mark=hint&&first===i;
            const what=here?guide.name:rock?"Roca":gate?count===3?"Portal abierto":"Portal cerrado":gem?"Cristal":"Isla";
            return <button className="tile" type="button" key={i} data-lit={lit} data-hint={mark} data-here={here}
              aria-label={what+", fila "+(Math.floor(i/cols)+1)+", columna "+(i%cols+1)+(lit?", avanzar":"")+(mark?", pista":"")} tabIndex={lit?0:-1}
              onClick={()=>move(i)}>
              <Island rock={rock} lit={lit||here} variant={i}/>
              {gem&&<Gem/>}{gate&&<Gate open={count===3}/>}
              {lit&&!gem&&!gate&&<span className="waypoint"/>}
              {mark&&<span className="waymark"><Charm name="down" size={19}/></span>}
            </button>;
          })}
          <div className="traveler" data-step={p.path.length%2} aria-hidden="true" inert style={{left:(state.at%cols)*20+"%",top:Math.floor(state.at/cols)*25+"%"}}>
            <div className="hop" key={p.path.length}><i/></div>
            <NovaActor design={design} evolution={form.level} starSignal={spark} sound={sound}/>
          </div>
        </div>:<div className="prize-portrait">
          <Crest design={design}/>
          <NovaActor design={design} evolution={form.level} sound={sound} starSignal={spark}/>
          {finished?<Medal design={design}/>:stage===2?(a?<AspectSeal angle={answer}/>:<Rune element={element}/>):null}
        </div>}
        <canvas ref={canvas} aria-hidden="true"/>
      </div>
      <div className="map-score">
        {stage===0?<><div aria-label={count+" de 3 cristales"}>{board.gems.map((_,i)=><span key={i} data-on={!!(state.mask&(1<<i))}><Gem/></span>)}<b>{count}/3</b></div>
          <span>{p.path.length} pasos</span><span>Meta · {best}</span></>:<>
          <span>{sign>=0?planet+" en "+SIGNS[sign]:"Cielo de hoy"}</span><span>{medal}</span>
        </>}
      </div>
    </div>
    {stage===0?<><div className="quest-actions">
      <button onClick={()=>{setHint(!hint);say(!hint?"Seguí la flecha dorada. Te marca la ruta más corta desde acá.":"");}} aria-pressed={hint}><Charm name="spark" size={17}/>{hint?"Sin pista":"Pista"}</button>
      <button disabled={!p.path.length} onClick={()=>{save({...p,focus:p.path.length===1?undefined:f,path:p.path.slice(0,-1)});say("");}}>Deshacer</button>
      <button onClick={restart}>Reiniciar</button>
    </div><small>Los cristales revelan pistas del cielo. Reiniciar actualiza el tema y el tránsito. Intentá llegar en {best} pasos para lograr una ruta perfecta.</small></>:
    stage===1?<>{a?<div className="runes angle-choice">{[0,60,90,120,180].map(n=>
          <button key={n} onClick={()=>choose(n)}><AspectSeal angle={n}/>{n}°</button>)}</div>:
        <div className="runes">{elements.map((r,i)=><button key={i} onClick={()=>choose(i)}><Rune element={i}/>{r.name}</button>)}</div>}
        <button onClick={()=>say(help)}>Pedir una pista</button></>:
    stage===2?<div className="quest-choices">
      <small>{guide.name} · {a?reflection(f.thread,a.type):guide.nudge} Elegí qué querés probar.</small>
      {options.map(([title],i)=><button key={title} onClick={()=>launch(i)}><Charm name={i?"heart":"sun"}/>{title}<Charm name="right" size={17}/></button>)}</div>:
    <div className="daily-reading">
      <div><strong>{action[0]}</strong><span>{form.name} · {form.n} {form.n===1?"misión":"misiones"}</span></div>
      <button className="club-primary" onClick={()=>onSolo(design)}><Charm name="pet"/>Ver a {guide.name} en Sólo Nova</button>
      <ReturnDate focus={f} chart={props.chart} onObserve={props.onObserve} state={c}/>
      <strong>Cuando lo pruebes, ¿cómo te fue?</strong>
      <div className="quest-actions">{(Object.keys(feedback) as Array<keyof typeof feedback>).map(key=>
        <button key={key} aria-pressed={p.result===key} onClick={()=>save({...p,result:p.result===key?undefined:key})}>{feedback[key]}</button>)}</div>
      <button onClick={()=>onAsk(questionFor(f,design,p.choice!,p.result),undefined,design)}><Charm name="bubble"/>Retomar con {guide.name}<Charm name="right" size={16}/></button>
      <small>Tu balance queda en este dispositivo. Retomar arma un borrador que podés editar antes de enviar.</small>
      <div className="quest-actions"><button aria-pressed={c.book.pin===design} onClick={()=>c.patch({pin:c.book.pin===design?undefined:design})}>{c.book.pin===design?"Quitar del paisaje":"Llevar al paisaje"}</button>
        <button onClick={restart}>Volver a jugar</button></div>
    </div>}
    {temporary&&<small>No se pudo guardar la partida en este dispositivo.</small>}
  </div>;
}
