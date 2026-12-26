import React,{useEffect,useMemo,useRef,useState} from "react";
import {dailyMission} from "../services/club";
import {adventures,boardFor,cols,elements,playPath,recover,solution,walk,type Progress} from "../services/expedition";
import {planetName,SIGNS,signIndex} from "../services/astroDisplay";
import {Charm} from "./Charm";
import {World} from "./World";
import NovaActor from "./NovaActor";
import {Gate,Gem,Island,Rune,Crest} from "./ExpeditionArt";
import {Medal} from "./ClubArt";
import type {ClubProps} from "./OrbitClub";
import "./expedition.css";

const storage="astropocket.expedition.v1";
const keys:Record<string,number>={ArrowUp:-cols,ArrowDown:cols,ArrowLeft:-1,ArrowRight:1};
export default function Expedition({state:c,now,example,sky,sound,calm,onAsk,award}:ClubProps&{award:()=>void}){
  const {design,day,guide,pin,prompt,detail}=dailyMission(now,sky,example);
  const story=adventures[design];
  const board=useMemo(()=>boardFor(day),[day]);
  const best=useMemo(()=>solution(board,{at:board.start,mask:0}).length,[board]);
  const [p,save]=useState<Progress>(()=>{try{return recover(board,day,localStorage.getItem(storage));}catch{return recover(board,day,null);}});
  const [hint,setHint]=useState(false);
  const [note,say]=useState("");
  const [temporary,warn]=useState(false);
  const [spark,flash]=useState(0);
  const canvas=useRef<HTMLCanvasElement>(null);
  const root=useRef<HTMLDivElement>(null);
  const state=playPath(board,p.path);
  const count=board.gems.filter((_,i)=>state.mask&(1<<i)).length;
  const live=sky?.transits.find(t=>t.name===guide.planet);
  const sign=p.sign??(live?signIndex(live.sign):-1);
  const element=sign%4;
  const planet=planetName(guide.planet);
  const subject=planet==="Luna"?"La Luna":planet;
  const finished=p.choice!==undefined;
  const stage=finished?3:p.solved?2:state.at===board.gate?1:0;
  const first=solution(board,state)[0];
  const record=c.book.log.includes(day);
  const action=story.options[p.choice??0];
  useEffect(()=>{
    try{localStorage.setItem(storage,JSON.stringify(p));}catch{warn(true);}
  },[p]);
  useEffect(()=>{
    setHint(false);say("");
    root.current?.closest(".club-scroll")?.scrollTo(0,0);
  },[stage]);
  function move(to:number){
    if(stage!==0)return;
    const next=walk(board,state,to);
    if(!next){
      say(to===board.gate&&count<3?"El portal necesita los tres cristales.":board.rocks.includes(to)?"Esa roca bloquea el paso. Rodeala por las islas celestes.":"Solo podés avanzar una isla por vez. Tocá una de las celestes.");
      return;
    }
    if(next.mask!==state.mask)flash(x=>x+1);
    say(next.mask!==state.mask&&next.mask!==7?"¡Cristal recuperado! Seguí por las islas celestes.":"");
    save({...p,path:[...p.path,to],sign:to===board.gate&&sign>=0?sign:undefined});
  }
  function choose(n:number){
    if(n!==element){say("Probá otra vez. "+elements[element].clue);return;}
    flash(x=>x+1);save({...p,sign,solved:true});
  }
  function launch(choice:number){
    save({...p,choice});
    award();flash(x=>x+1);
    if(calm||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    void import("canvas-confetti").then(({default:confetti})=>{
      const el=canvas.current;
      if(!el)return;
      const burst=confetti.create(el,{resize:true,disableForReducedMotion:true});
      void burst({particleCount:58,spread:96,colors:[story.color,"#ffe594","#f6a8d8","#a6ffef"],shapes:["star","circle"],ticks:86,scalar:.86,startVelocity:26,origin:{x:.5,y:.61}});
    }).catch(()=>{});
  }
  function restart(){save({day,path:[],solved:false});setHint(false);say("");}
  const objective=stage===0?count===3?"Llevá a "+guide.name+" al portal abierto":"Juntá los 3 cristales y llegá al portal":
    stage===1?"Abrí el sello de "+(planet==="Luna"?"la Luna":planet):stage===2?"Elegí una acción para hoy":"¡Ganaste la insignia "+pin+"!";
  const message=stage===0?(note||(count===3?"¡Se abrió el portal! Avanzá hacia el aro brillante.":p.path.length?story.intro:"Tocá una isla celeste al lado de "+guide.name+" para avanzar.")):
    stage===1?(note||(sign>=0?subject+" está en "+SIGNS[sign]+". ¿De qué elemento es ese signo?":"Consultando el cielo de hoy…")):
    stage===2?SIGNS[sign]+" es de "+elements[element].name.toLowerCase()+". "+elements[element].lesson:action[1];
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
            <NovaActor design={design} starSignal={spark} sound={sound}/>
          </div>
        </div>:<div className="prize-portrait">
          <Crest design={design}/>
          <NovaActor design={design} sound={sound} starSignal={spark}/>
          {finished?<Medal design={design}/>:stage===2?<Rune element={element}/>:null}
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
      <button disabled={!p.path.length} onClick={()=>{save({...p,path:p.path.slice(0,-1)});say("");}}>Deshacer</button>
      <button onClick={restart}>Reiniciar</button>
    </div><small>Las rocas bloquean el paso. Podés volver a cualquier isla vecina. Intentá hacerlo en {best} pasos para lograr una ruta perfecta.</small></>:
    stage===1?<>{sign>=0?<><div className="runes">{elements.map((r,i)=><button key={i} onClick={()=>choose(i)}><Rune element={i}/>{r.name}</button>)}</div>
        <button onClick={()=>say(elements[element].clue)}>Pedir una pista</button></>:
        <small>Nos falta la posición de {planet}. Revisá tu conexión. El mapa queda guardado para retomar.</small>}</>:
    stage===2?<div className="quest-choices"><small>Las dos opciones te dan la insignia {pin}. Tu elección cambia la propuesta de {guide.name}.</small>
      {story.options.map(([title],i)=><button key={title} onClick={()=>launch(i)}><Charm name={i?"heart":"sun"}/>{title}<Charm name="right" size={17}/></button>)}</div>:
    <div className="daily-reading">
      <div><strong>{action[0]}</strong><span>{detail}</span></div>
      <button className="club-primary" onClick={()=>onAsk(prompt+" En la misión elegí «"+action[0]+"». Relacioná esa elección con la lectura.",undefined,design)}><Charm name="bubble"/>Charlar con {guide.name}<Charm name="right" size={16}/></button>
      <div className="quest-actions"><button aria-pressed={c.book.pin===design} onClick={()=>c.patch({pin:c.book.pin===design?undefined:design})}>{c.book.pin===design?"Quitar del paisaje":"Llevar al paisaje"}</button>
        <button onClick={restart}>Volver a jugar</button></div>
      {example&&<small>Carta de ejemplo · El cielo de hoy es real.</small>}
    </div>}
    {temporary&&<small>No se pudo guardar la partida en este dispositivo.</small>}
  </div>;
}
