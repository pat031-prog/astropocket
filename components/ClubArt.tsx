import React from "react";
import {type Companion} from "../services/personality";
import {novaFor} from "./NovaShell";
import NovaActor from "./NovaActor";
import {World} from "./World";
import {Charm} from "./Charm";

const medals={
  classic:<><path d="m18 40 9-1 5-17 5 17 9 1v5H18z" fill="#aebdff"/><circle cx="32" cy="22" r="6" fill="#ffd983"/><path d="M22 17q-6 5 0 10m-5-15q-12 10 0 20m25-15q6 5 0 10m5-15q12 10 0 20" fill="none" stroke="#fff6bd" strokeWidth="2.2"/></>,
  mimo:<><path d="M32 46V30Q12 32 14 15q19-2 18 15Q33 14 49 17q3 17-17 17" fill="#77f3bf"/><path d="m32 48-11-9c-8-8 4-16 11-9 8-7 19 1 11 9z" fill="#ff92b5"/><path d="M23 35q0-4 4-3" fill="none" stroke="white"/></>,
  pocket:<><path d="M19 34 33 12h12L33 28h12L23 53l6-19Z" fill="#ffc249"/><path d="m26 30 10-14h4L28 30Z" fill="#fff6bc" stroke="none"/><path d="M15 24h6m21 18h6m-4 4h4" stroke="#ffedac"/></>,
  orbit:<><path d="m12 24 10 5 10-12 10 12 10-5-6 19H18Z" fill="#ffbf66"/><path d="M18 43h28v5H18Z" fill="#fff1b0"/><path d="M20 34q12-10 24 0-12 10-24 0" fill="white"/><circle cx="32" cy="34" r="4" fill="#82efe2"/><circle cx="32" cy="34" r="1.4"/></>,
  bit:<><path d="M16 46V27a16 16 0 1 1 32 0v19Z" fill="#c0aaff"/><path d="M22 46V28a10 10 0 1 1 20 0v18Z" fill="#463875"/><path d="M32 20 35 29 42 32 35 35 32 44 29 35 22 32 29 29Z" fill="#93ffe4"/><path d="M14 46h36v4H14Z" fill="#f497cc"/></>,
  luma:<><path d="M14 39Q16 14 39 14q-9 7-4 15t16 5q-9 22-31 9Z" fill="#ffe299"/><path d="M10 39q9 6 15-2t16 1q8 6 12-1-6 14-21 14T10 39Z" fill="#81e8fc"/><circle cx="45" cy="20" r="3" fill="white"/></>
};
export function Medal({design,dim=false}:{design:Companion;dim?:boolean}){
  return <svg className="club-medal" data-dim={dim} viewBox="0 0 64 66" aria-hidden="true">
    <path d="M32 3Q50 2 60 18v28Q49 61 32 64 15 61 4 46V18Q14 2 32 3Z" fill="#221b3e" stroke="#302845" strokeWidth="2"/>
    <path d="M32 3Q50 2 60 18v26Q49 59 32 62 15 59 4 44V18Q14 2 32 3Z" fill={novaFor(design).color} stroke="#fff3c7" strokeWidth="2"/>
    <path d="M32 7Q48 6 56 20v22Q46 55 32 57 18 55 8 42V20Q16 6 32 7Z" fill="var(--night-ink)" stroke="#433a62" strokeWidth="2"/>
    <path d="M12 19Q25 1 47 12L18 50l-7-9Z" fill="#fff" opacity=".07"/>
    <g stroke="#1a1e3b" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{medals[design]}</g>
    <path d="m50 7 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="white"/>
  </svg>;
}
const trails:Record<Companion,number[][]>={
  classic:[[20,65],[35,33],[50,60],[73,42],[62,16]],
  mimo:[[49,77],[27,47],[32,19],[49,34],[69,19],[75,48],[50,77]],
  pocket:[[65,15],[33,45],[58,45],[37,78]],
  orbit:[[23,31],[38,56],[51,20],[65,56],[79,31],[68,77],[32,77]],
  bit:[[30,72],[30,35],[50,15],[70,35],[70,72]],
  luma:[[15,52],[30,26],[50,62],[69,29],[83,52]],
};
export function ClubScene({design,step,done,catchNext,sound,solo=false}:{design:Companion;step:number;done:boolean;catchNext?:()=>void;sound:boolean;solo?:boolean}){
  const trail=trails[design];
  const caught=done?trail.length:step;
  return <div className="club-scene" data-complete={done} data-solo={solo}>
    <World design={design} mood={done?"success":"idle"}/>
    <NovaActor design={design} sound={sound} starSignal={done?1:0}/>
    {!solo&&<div className="star-route">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <polyline points={trail.join(" ")} fill="none" stroke="#fff" opacity=".8" strokeWidth="1.8" strokeDasharray="3 5" vectorEffect="non-scaling-stroke"/>
        <polyline points={trail.slice(0,caught).join(" ")} fill="none" stroke="var(--art-honey)" strokeWidth="3" vectorEffect="non-scaling-stroke"/>
      </svg>
      {trail.map(([x,y],i)=>{
        const style={left:x+"%",top:y+"%"};
        return i===caught?<button className="next-star" aria-label={"Unir estrella "+(i+1)+" de "+trail.length} key={i} style={style} onClick={catchNext}>
          <Charm name="star" size={29}/></button>:<span style={style} key={i} className="route-point" data-active={i<caught}/>;
      })}
      {!done&&<small>{caught+" / "+trail.length}</small>}
    </div>}
  </div>;
}
export const routeLength=(design:Companion)=>trails[design].length;
