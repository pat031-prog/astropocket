import {Charm} from "./Charm";
import React, { useState } from "react";
import NovaActor from "./NovaActor";
import NovaShell, { NOVAS, novaFor, restoreNova } from "./NovaShell";
import type { NovaActivity, NovaMood } from "../services/novaBehavior";

import { World, WorldContext } from "./World";
import { THEMES } from "../services/appearance";

export default function NovaReceiver({activity, privateMode}: {activity: NovaActivity; privateMode: boolean}) {
  const [design, setDesign] = useState(restoreNova);
  const [star, setStar] = useState(0);
  const [mood, setMood] = useState<NovaMood>("idle");
  const nova = novaFor(design);
  const {theme}=React.useContext(WorldContext);
  const world=THEMES.find(t=>t.id===theme)!;
  const line = privateMode ? "No miro. Avisame cuando estés." : mood === "star" ? nova.trick :
    mood === "happy" ? nova.greeting : activity === "scanning" ? "Buscando señal…" :
    "Tocame para saludar.";
  return <>
    <span className="gate-coordinate"><b><i/> {world.place}</b><span>UNIT—{nova.number}</span></span>
    <div className="gate-nova">
      <World design={design} mood={mood}/>
      <NovaActor key={design} design={design} activity={activity} privateMode={privateMode}
        starSignal={star} onMood={setMood}/>
    </div>
    <div className="receiver-info">
      <div className="receiver-name">
        <h1>{nova.name}</h1>
        <button type="button" className="star-button" onClick={()=>setStar(value=>value+1)}>
          <Charm name="star" size={17}/> Dar estrella
        </button>
      </div>
      <p role="status" key={line}>{line}</p>
    </div>
    <div className="receiver-strip" role="group" aria-label="Elegí tu Nova">
      {NOVAS.map(n=><button type="button" key={n.id} aria-label={`Elegir a ${n.name}`}
        aria-pressed={n.id===design} onClick={()=>{
          if (n.id===design) { setStar(value=>value+1); return; }
          setDesign(n.id);
          try {localStorage.setItem("astropocket.nova", n.id);} catch { /* Session-only if storage is disabled. */ }
        }}>
        <span className="mini-nova"><span className="nova-robot" aria-hidden="true"><NovaShell design={n.id}/></span></span>
        {n.name}
      </button>)}
    </div>
  </>;
}
