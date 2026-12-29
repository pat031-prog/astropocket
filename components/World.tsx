import {Charm,type Mark} from "./Charm";
import React, { createContext, memo, useContext } from "react";
import type { AppTheme, LightMode } from "../services/appearance";
import type { NovaMood } from "../services/novaBehavior";
import type { NovaDesign } from "./NovaShell";

import {daylight,type SkyScene} from "../services/livingSky";
import {SkyWeather} from "./SkyArt";

export const WorldContext = createContext<{theme:AppTheme; light:LightMode;clock?:ReturnType<typeof daylight>}>({theme:"nebula",light:"dark"});

export function OrbitMark(){
  return <svg width="42" height="42" viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <g transform="rotate(-29 24 24)">
      <circle cx="24" cy="24" r="15.5" stroke="currentColor" strokeWidth="1.75"/>
      <path d="M9 20C-11 23 8 35 36 29Q56 24 39 20" stroke="var(--cyan)" strokeWidth="2.5" strokeLinecap="round"/>
      <circle cx="42" cy="27" r="2.8" fill="var(--amber)"/>
    </g>
    <path d="M24 11 26.5 20 35 22.5 26.5 25 24 34 21.5 25 13 22.5 21.5 20Z" fill="currentColor"/>
    <path d="M39 1 40.6 6.4 46 8 40.6 9.6 39 15 37.4 9.6 32 8 37.4 6.4Z" fill="var(--amber)"/>
  </svg>;
}

const motes = Array.from({length:13},(_,i)=>({
  left: (4+(i*37)%92)+"%",top:(10+(i*23)%81)+"%",animationDelay:-(1.3*i)+"s",
  animationDuration: (4+(i%5)*1.4)+"s"
}));
const skyMarks:Record<NovaDesign,Mark>={classic:"spark",bit:"planet",pocket:"bolt",mimo:"heart",orbit:"eye",luma:"bubble"};
const skyTokens:Record<AppTheme,Mark>={nebula:"star",bloom:"flower",garden:"leaf",observatory:"sun"};

function PassingVisitor({world}:{world:AppTheme}){
  if(world==="garden") return <span className="fireflies">{motes.slice(1,8).map((style,i)=><i key={i} style={style}/>)}</span>;
  return <span className="visitor">
    <svg viewBox="0 0 48 40" width="100%" fill="none" stroke="#27204f" strokeLinejoin="round" strokeWidth="1.5">
      {world==="nebula"?<g transform="rotate(-18 24 20)">
        <path d="M3 14h42v12H3z" fill="#84cdff"/><path d="M9 14v12m6-12v12m18-12v12m6-12v12M3 20h42" opacity=".62"/>
        <rect x="17" y="12" width="14" height="17" rx="3" fill="#fff2b3"/>
        <path d="M24 12V6m-7 20h14" /><circle cx="24" cy="6" r="3" fill="#ffa8b0"/>
        <circle cx="24" cy="19" r="3" fill="#ee80ab"/>
      </g>:world==="observatory"?<>
        <path d="M22 32C4 16 15 4 24 4s20 12 2 28Z" fill="#ff9566"/>
        <path d="M23 32Q16 13 24 4q8 9 1 28Z" fill="#ffd68c"/><path d="M19 24h10" stroke="#fff"/>
        <path d="M21 32h6l-1 5h-4Z" fill="#ffce85"/>
      </>:<>
        <path d="M21 5v23H7zm4 5 13 18H25Z" fill="#fffbe8"/><path d="M21 13h-5l-4 6h9" fill="#ff7a95" stroke="none"/>
        <path d="M4 30h39l-7 6H11Z" fill="#f77b92"/><path d="M0 36h41m-33 3h24" stroke="#fffad8"/>
      </>}
    </svg>
  </span>;
}

// Fade only while the sun is rising or setting. In daylight or at night
// just one set of original landscape images needs to be loaded.
export const World = memo(function World({preview,design="classic",mood="idle",backdrop=false,compact=false,scene}:{
  preview?:AppTheme;design?:NovaDesign;mood?:NovaMood;backdrop?:boolean;compact?:boolean;scene?:SkyScene|null;
}) {
  const {theme,light,clock}=useContext(WorldContext);
  const world=preview||theme;
  const active=!preview&&!backdrop&&!compact;
  const day=clock?.day??(light==="light"?1:0);
  const base=day===1?"light":"dark";
  const layer=(part:string,solar=false)=>{
    const image=(version:LightMode,opacity:number)=><img key={version+"-"+part}
      src={"/worlds/"+world+"-"+version+"-"+part+".png"} alt="" draggable={false}
      className={"world-"+part} style={{opacity}}/>;
    if(solar&&world!=="nebula"&&clock)return day>0?image("light",day):null;
    return <>{image(base,1)}{day>0&&day<1&&image("light",day)}</>;
  };
  const tint=clock?.evening?"#fc694c":"#ffada1";
  return <span className={"world"+(preview?" world-preview":backdrop?" world-back":compact?" world-compact":" world-live")}
    aria-hidden="true" data-response={mood} data-world={world} data-period={clock?.period}
    style={{"--gold-hour":clock?.warm,"--sun-color":tint,"--sun-lift":clock?((1-clock.arc)*14)+"%":"0%",
      "--night-depth":1-day,"--sky-hue":scene?.color,"--sky-power":scene?.energy} as React.CSSProperties}>
    <span className="world-layers" key={world}>
      {layer("sky")}
      {clock&&<span className="sky-light"/>}
      {layer("planet",true)}
      {active&&scene&&<SkyWeather scene={scene}/>}
      {active&&<span className="world-meteor"/>}
      {layer("shore")}
      {active&&<><PassingVisitor world={world}/><span className="world-water"/>
        <span className="world-dock"><i/></span></>}
      {layer("front")}
      {clock&&<span className="horizon-haze"/>}
    </span>
    {active&&<>
      <span className="world-dust">{motes.map((style,i)=><i key={i} style={style}>{i%3? <span className="seed-light"/>:<Charm name={i%2?skyTokens[world]:skyMarks[design]} size={12}/>}</i>)}</span>
      <span className="world-weather">{motes.slice(0,4).map((style,i)=><i key={i} style={style}><Charm name={skyTokens[world]} size={i%2?9:14}/></i>)}</span>
      {mood==="star"&&<span className="world-stars">{motes.slice(0,9).map((_,i)=>
        <i key={i} style={{"--ray":(i*40)+"deg"} as React.CSSProperties}><Charm name={skyMarks[design]} size={22}/></i>)}</span>}
      {mood==="scanning"&&<span className="world-sweep"/>}
    </>}
  </span>;
});

// A small illustrated shortcut for each of the three questions.
export function PocketGlyph({index}:{index:number}){
  return <svg className="pocket-glyph" viewBox="0 0 36 36" width="32" height="32" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" fill="none" aria-hidden="true">
    {index===0?<><circle cx="18" cy="18" r="8" fill="currentColor" fillOpacity=".2"/>{Array.from({length:12},(_,i)=><path key={i} transform={`rotate(${30*i} 18 18)`} d={i%2?"M18 5v1":"M18 2v4"}/>)}<path d="M14 16q1-2 4-2"/></>:
    index===1?<><path d="M24 6A13 13 0 1 0 30 23 12 12 0 0 1 24 6Z" fill="currentColor" fillOpacity=".18"/><path d="m27 5 1 5 5 1-5 1-1 5-1-5-5-1 5-1Z" fill="currentColor"/><circle cx="13" cy="23" r="2"/></>:
    <><circle cx="18" cy="18" r="14"/><circle cx="18" cy="18" r="9" strokeDasharray="1 4"/><path d="m7 23 10-17 12 16-22 1 11-8 11 7" strokeWidth="1.2"/><circle cx="18" cy="15" r="2.5" fill="currentColor"/></>}
  </svg>;
}
