import React, { useState } from "react";
import { novaFor, type NovaDesign } from "./NovaShell";
import NovaActor from "./NovaActor";
import { World } from "./World";
import type { NovaActivity, NovaMood } from "../services/novaBehavior";

export type { NovaActivity };
export interface NovaCue {
  id: number;
  text: string;
  mood?: NovaActivity;
}

export default function NovaCompanion({
  activity, cue, sound, design = "classic", solo = false, compact = false, onToggleMode, onCollection,
}: {
  activity: NovaActivity;
  cue: NovaCue;
  sound: boolean;
  design?: NovaDesign;
  solo?: boolean;
  compact?: boolean;
  onToggleMode?: () => void;
  onCollection?: () => void;
}) {
  const [mood, setMood] = useState<NovaMood>(activity);
  const nova = novaFor(design);
  const phrases: Partial<Record<NovaMood, string>> = {
    sleeping: "Guardia nocturna… zzz",
    happy: nova.greeting,
    star: nova.trick,
    dragging: "¡Estoy en el aire!",
    recovering: "Aterrizaje perfecto.",
    listening: "Te escucho. Tomate tu tiempo.",
    scanning: "Estoy mirando ahí arriba.",
    speaking: "Encontré algo para contarte.",
  };
  return (
    <div className={`nova-bay variant-${design}`}>
      <div className="nova-station">
        <World design={design} mood={mood} compact={compact&&!solo}/>
        <NovaActor key={design} design={design} activity={activity} wakeSignal={cue.id}
          sound={sound} draggable onToggleMode={onToggleMode} onMood={setMood} />
      </div>
      <div className="nova-dialogue">
        <span className="nova-id">
          {nova.name.toUpperCase()}{" "}
          <small>UNIT—{nova.number} / {mood === "sleeping" ? "STANDBY" : "ONLINE"}</small>
        </span>
        <div className="nova-actions">
          <button onClick={onCollection}>CAMBIAR NOVA <span>◈</span></button>
          <button onClick={onToggleMode}>
            {solo ? "VOLVER A LA CONSOLA" : "SÓLO NOVA"}{" "}
            <span>{solo ? "↙" : "↗"}</span>
          </button>
        </div>
        <p key={phrases[mood] || cue.text}>{phrases[mood] || cue.text}</p>
        {(!compact || solo) && <span className="nova-hint">Mantené pulsado para darme una estrella.</span>}
      </div>
    </div>
  );
}
