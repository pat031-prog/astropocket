import React from "react";
import {type SkyScene,weather} from "../services/livingSky";
import type {Companion} from "../services/personality";
import {Charm} from "./Charm";

export function SkyWeather({scene}:{scene:SkyScene}){
  return <span className={"sky-weather sky-"+scene.kind} data-reverse={scene.retro}>
    {scene.kind==="flow"?<svg viewBox="0 0 400 130" preserveAspectRatio="none" fill="currentColor">
      <path d="M-40 88Q30 4 166 62T440 25V0Q301 78 175 32T-40 18Z" opacity=".28"/>
      <path d="M-40 88Q30 4 166 62T440 25" stroke="currentColor" strokeWidth="2" fill="none"/>
      <path d="M-40 101Q30 15 166 68T440 40V30Q302 131 166 63T-40 96Z" fill="#b8ffed" opacity=".47"/>
    </svg>:scene.kind==="meet"?<><i/><i/><i/></>:Array.from({length:scene.kind==="tension"?4:9},(_,i)=>
      <i key={i} style={{left:(4+i*43%89)+"%",top:(7+i*23%32)+"%",animationDelay:-(i*1.73)+"s"}}>
        {scene.kind!=="tension"&&<Charm name="spark" size={6+i%4*3}/>}
      </i>)}
  </span>;
}

export function LunarDisc({phase}:{phase:NonNullable<SkyScene["phase"]>}){
  return <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <circle cx="24" cy="24" r="23" stroke="#ffefbc" strokeDasharray=".5 2.51" opacity=".8"/>
    <circle cx="24" cy="24" r="20" fill="#2b295b"/>
    <path fill="#ffefb8" d={phase.path}/>
    <g fill="#a6788a" opacity=".21">
      <circle cx="14" cy="17" r="4"/><circle cx="19" cy="13" r="2.5"/>
      <circle cx="19" cy="24" r="2"/><circle cx="13" cy="30" r="3"/>
      <circle cx="33" cy="20" r="5"/><circle cx="31" cy="16" r="3"/>
      <circle cx="28" cy="34" r="3.6"/><circle cx="36" cy="30" r="1.5"/>
    </g>
    <circle cx="24" cy="24" r="20" stroke="#fff8cf" strokeWidth=".65"/>
    <path d="M38 4L39 8 43 9 39 10 38 14 37 10 33 9 37 8Z" fill="white"/>
  </svg>;
}

export const encounters:Record<Companion,string>={
  classic:"Uní los puntos. ¿Ves mi constelación?",
  mimo:"¡Brotaron flores donde salté!",
  pocket:"¡Pum! Prendí las luces de la orilla.",
  orbit:"Hice pasar la luz por mis anillos.",
  bit:"¿Viste eso? ¡El agua sube!",
  luma:"Con la cola dibujo ondas en el agua."
};
export function Encounter({design}:{design:Companion}){
  return <span className="sky-encounter" aria-hidden="true">
    {design==="classic"?<svg className="trace-stars" viewBox="0 0 200 88" fill="#fffbe0">
      <path d="M12 61 54 46 72 15 111 39 144 32 183 59" pathLength="1" stroke="#ffefb3" strokeWidth="1.8" fill="none"/>
      {[[12,61],[54,46],[72,15],[111,39],[144,32],[183,59]].map(([x,y],i)=>
        <path key={i} transform={"translate("+x+" "+y+")"} d="M0-7 2-2 7 0 2 2 0 7-2 2-7 0-2-2Z"/>)}
    </svg>:design==="pocket"?<svg className="light-shore" viewBox="0 0 400 100" preserveAspectRatio="none">
      <path d="M200 0L236 37 219 37 246 71 287 55 313 74 350 40 400 60M200 0L171 28 186 28 154 61 108 45 86 64 43 39 0 75" pathLength="1"
        stroke="#fffc9b" strokeWidth="3" fill="none" strokeLinejoin="round"/>
    </svg>:design==="luma"?<><i/><i/><i/></>:design==="orbit"?<>
      <i><Charm name="spark" size={20}/></i>
      <i><Charm name="spark" size={18}/></i>
      <i><Charm name="spark" size={16}/></i>
    </>:
      Array.from({length:8},(_,i)=><i key={i} style={{left:(3+i*13)+"%",animationDelay:i*.095+"s"}}>
        {design==="mimo"?<svg viewBox="0 0 32 55">
          <path d="M16 55V18M16 47Q4 48 3 36Q15 35 16 47M16 39Q28 40 29 29Q19 28 16 39" stroke="#1a6555" strokeWidth="2" fill="#a1ef95"/>
          {[0,72,144,216,288].map(a=><circle key={a} cx="16" cy="8" r="6.7" transform={"rotate("+a+" 16 16)"} fill="currentColor"/>)}
          <circle cx="16" cy="16" r="6" fill="#ffce57" stroke="#9c5445"/>
        </svg>:<Charm name={i%2?"bubble":"spark"} size={i%3?19:27}/>}
      </i>)}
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
