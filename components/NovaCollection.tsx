import {Charm} from "./Charm";
import {profiles} from "../services/personality";
import React, { useLayoutEffect, useRef, useState } from "react";
import NovaShell, { NOVAS, novaFor, type NovaDesign } from "./NovaShell";
import NovaActor from "./NovaActor";
import NovaScene from "./NovaScene";
import { World } from "./World";
import type { SkySnapshot } from "../types";
import { planetSignal, type NovaMood } from "../services/novaBehavior";
import { THEMES, type Appearance, type AppearancePanel } from "../services/appearance";
import VoiceSettings from "./VoiceSettings";
import {growth,type Wins} from "../services/growth";

export default function NovaCollection({ current, onChoose, dialog, appearance, onAppearance, panel, onPanel, sky, sound, canSuggest, onSuggest,wins }: {
  wins:Wins;
  current: NovaDesign;
  sky: SkySnapshot | null;
  sound: boolean;
  canSuggest: boolean;
  onSuggest: (prompt: string) => void;
  onChoose: (design: NovaDesign) => void;
  dialog: React.RefObject<HTMLDialogElement>;
  appearance: Appearance;
  onAppearance: (value: Appearance) => void;
  panel: AppearancePanel;
  onPanel: (value: AppearancePanel) => void;
}) {
  const chosen = novaFor(current);
  const signal = planetSignal(chosen, sky?.transits);
  const [star, setStar] = useState(0);
  const [mood, setMood] = useState<NovaMood>("idle");
  const content = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { if (content.current) content.current.scrollTop = 0; }, [panel]);
  return (
    <dialog ref={dialog} className="console-dialog nova-collection appearance-dialog" aria-labelledby="appearance-title"
      onClose={() => { if (content.current) content.current.scrollTop = 0; }}
      onClick={event => {
        if (event.target !== event.currentTarget) return;
        const r = event.currentTarget.getBoundingClientRect();
        if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.current?.close();
      }}>
      <div className="module-heading appearance-heading">
        <span id="appearance-title">TALLER / TU ASTROPOCKET</span>
        <button aria-label="Cerrar personalización" onClick={() => dialog.current?.close()}>×</button>
      </div>
      <div className="appearance-tabs" role="tablist" aria-label="Personalización">
        {([["nova", "01", "Tu Nova"], ["theme", "02", "La consola"], ["reading", "03", "La lectura"]] as const).map(([id, number, title], index) => (
          <button key={id} id={`appearance-tab-${id}`} role="tab" aria-selected={panel === id} aria-controls={`appearance-panel-${id}`} tabIndex={panel === id ? 0 : -1}
            onClick={() => onPanel(id)}
            onKeyDown={event => {
              const tabs: AppearancePanel[] = ["nova", "theme", "reading"];
              const next = event.key === "ArrowRight" ? (index + 1) % 3 : event.key === "ArrowLeft" ? (index + 2) % 3 : event.key === "Home" ? 0 : event.key === "End" ? 2 : -1;
              if (next < 0) return;
              event.preventDefault(); onPanel(tabs[next]); document.getElementById(`appearance-tab-${tabs[next]}`)?.focus();
            }}><span>{number}</span>{title}</button>
        ))}
      </div>
      <div ref={content} className="appearance-content" role="tabpanel" id={`appearance-panel-${panel}`} aria-labelledby={`appearance-tab-${panel}`}>
        {panel === "nova" ? <div className="nova-workshop">
          <div className={`nova-exhibit variant-${current}`}>
            <span className="exhibit-code">{chosen.home.toUpperCase()} · {chosen.number}</span>
            <div className="exhibit-portrait">
              <NovaScene key={"scene-"+current} design={current} mood={mood} />
              <NovaActor key={current} evolution={growth(current,wins).level} design={current} sound={sound} onMood={setMood} starSignal={star} />
            </div>
            <span className="exhibit-reference">{chosen.reference}</span>
            <h2>{chosen.name}<span>{profiles[current].quality}</span></h2>
            <p>{chosen.description} {growth(current,wins).name} · {growth(current,wins).n} misiones.</p>
            <button className="star-button" type="button" onClick={()=>setStar(value=>value+1)}><Charm name="star" size={17}/> Dar estrella</button>
            <div className="exhibit-response" role="status">{mood === "star" ? chosen.trick : mood === "happy" ? chosen.greeting : profiles[current].hello}</div>
          </div>
          <div className="workshop-right">
          <div className="nova-designs" aria-label="Diseños de Nova">
            {NOVAS.map(nova => <button key={nova.id} aria-pressed={nova.id === current} aria-label={`${nova.name}: ${profiles[nova.id].quality}`} className={`nova-design variant-${nova.id}`} onClick={() => onChoose(nova.id)}>
              <span className="design-number">{nova.number}<span>{current===nova.id&&<Charm name="check" size={16}/>}</span></span>
              <span className="design-preview"><span className="nova-robot" aria-hidden="true"><NovaShell design={nova.id} /></span></span>
              <strong>{nova.name}</strong><small>{growth(nova.id,wins).n?growth(nova.id,wins).name:profiles[nova.id].quality}</small>
            </button>)}
          </div>
          {signal && sky && <div className="nova-signal">
            <div>
              <small>RADAR DE {chosen.name.toUpperCase()} · {new Date(sky.date).toLocaleDateString("es-AR",{timeZone:"Etc/GMT+3"})}</small>
              <strong>{signal.position}</strong>
              <p>{chosen.question}</p>
            </div>
            <button type="button" disabled={!canSuggest} onClick={() => {
              dialog.current?.close();
              onSuggest(signal.prompt);
            }}>{canSuggest ? "Llevar al chat ↗" : "Chat en uso"}</button>
          </div>}
          </div>
        </div> : panel === "theme" ? <>
          <div className="appearance-intro lighting"><h2>Tu consola</h2>
            <div className="light-pair" role="group" aria-label="Iluminación">
              {(["light","dark"] as const).map(light=><button key={light} aria-pressed={appearance.light===light}
                onClick={()=>onAppearance({...appearance,light})}><Charm name={light==="light"?"sun":"rest"} size={17}/> {light==="light"?"Claro":"Oscuro"}</button>)}
            </div>
          </div>
          <p className="lighting-info">La luz del paisaje sigue la hora del dispositivo. Claro y oscuro cambian la consola.</p>
          <div className="theme-options" role="radiogroup" aria-label="Tema de la consola">
            {THEMES.map(theme => <label key={theme.id} className={`theme-card preview-${theme.id}`} data-selected={appearance.theme === theme.id}>
              <input type="radio" name="console-theme" aria-label={theme.name} checked={appearance.theme === theme.id} onChange={() => onAppearance({ ...appearance, theme: theme.id })} />
              <World preview={theme.id}/>
              <span className="theme-info"><span>{theme.label}</span><strong>{theme.name}<b><Charm name={appearance.theme===theme.id?"check":"right"}/></b></strong><small>{theme.note}</small><span className="theme-swatches">{theme.colors.map(color => <i key={color} style={{background:color}} />)}<span>{appearance.theme === theme.id ? "EN USO" : "PROBAR TEMA"}</span></span></span>
            </label>)}
          </div>
        </> : <>
          <div className="appearance-intro"><span>HACÉ LUGAR PARA LEER</span><h2>A tu ritmo.</h2><p>El texto y el movimiento también son parte de la experiencia.</p></div>
          <fieldset className="reading-settings"><legend>Tamaño de la conversación</legend><div className="reading-size-options">
            {([["comfortable","Cómoda","Aa"],["large","Grande","Aa"],["extra","Extra","Aa"]] as const).map(([id,label,sample]) => <button key={id} className={`size-${id}`} aria-pressed={appearance.reading === id} onClick={() => onAppearance({...appearance,reading:id})}><span>{sample}</span>{label}</button>)}
          </div></fieldset>
          <div className="reading-sample"><span><Charm name="spark" size={16}/> {profiles[current].name}</span><p>{profiles[current].sample}</p><small>Así se va a ver la conversación.</small></div>
          <label className="calm-option"><span><strong>Una señal más tranquila</strong><small>Pausa los movimientos continuos de Nova. Conserva sus gestos al interactuar.</small></span><input type="checkbox" checked={appearance.calm} onChange={event => onAppearance({...appearance,calm:event.target.checked})} /></label>
            <VoiceSettings design={current} />
        </>}
      </div>
      <div className="appearance-footer"><span aria-live="polite">{chosen.name} + {THEMES.find(t => t.id === appearance.theme)?.name}<small>Guardado en este navegador</small></span><button className="appearance-done" onClick={() => dialog.current?.close()}>Listo</button></div>
    </dialog>
  );
}
