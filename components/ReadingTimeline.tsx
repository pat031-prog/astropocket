import React from "react";
import {type Milestone} from "../services/skyFocus";
import {stamp} from "../services/club";
import {planetName} from "../services/astroDisplay";
import {Charm} from "./Charm";
export function ReadingTimeline({items,onMoment}:{items:Milestone[];onMoment:(date:string)=>void}){
  return <div className="read-orbit">
    <header><Charm name="orbit" size={20}/>Fechas para volver a mirar</header>
    <small>Contactos exactos en el período consultado · Hora argentina. Tocá una fecha para ver el cielo de ese momento.</small>
    {items.map((m,index)=><section key={index}>
      <strong>{m.title}</strong>
      <small>{planetName(m.body)} en {m.sign}{m.house?" · Casa "+m.house+" · "+m.topic:""}
        {m.ruler?" · Regente natal, "+planetName(m.ruler)+(m.rulerHouse?" en casa "+m.rulerHouse:""):""}</small>
      <div>{m.dates.map((date,i)=><button key={date} onClick={()=>onMoment(date)}>
        <Charm name={m.retro[i]?"return":"planet"} size={17}/>{stamp(date)} · {m.retro[i]?"Retrógrado":"Directo"}
      </button>)}</div>
      <span>{m.interpretation}</span>
    </section>)}
    <small>Las fechas corresponden a la geometría del cielo. El significado es una interpretación simbólica.</small>
  </div>;
}
