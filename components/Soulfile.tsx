import React, { useEffect, useRef, useState } from "react";
import type { NatalChart, NatalProfile, TraditionMode } from "../types";
import { hellenistic } from "../services/tradition";
import { natalAspects } from "../services/astroMath";
import { aspectName } from "../services/astroDisplay";
import { PLANET_GLYPHS } from "../constants";
import { formatDegree, planetName, SIGNS } from "../services/astroDisplay";
import AstroWheel from "./AstroWheel";
import BirthChartDialog from "./BirthChartDialog";
import { makeBirthLink, readBirthLink } from "../services/birthLink";

export default function Soulfile({
  natal,
  name,
  onSave,
  onChoose,
  profile,
  mode, cusps, onMode,
  example = false,
}: {
  natal: NatalChart;
  name: string;
  onSave: (name: string, natal: NatalChart, profile?: NatalProfile) => void;
  onChoose: (text: string) => void;
  profile?: NatalProfile | null;
  mode:TraditionMode;
  cusps:number[]|null;
  onMode:(mode:TraditionMode)=>void;
  example?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const birthDialog = useRef<HTMLDialogElement>(null);
  const chartDialog = useRef<HTMLDialogElement>(null);
  const [view, setView] = useState<"wheel" | "positions" | "keys">("wheel");
  const [guide,setGuide]=useState(()=>{
    try {return example && !localStorage.getItem("astropocket.welcome.v1") && !localStorage.getItem("astropocket.console.v2");}
    catch {return example;}
  });
  const keys = React.useMemo(()=>cusps ? hellenistic(natal,profile?.sect) : null,[natal,cusps,profile]);
  const contacts = React.useMemo(()=>natalAspects(natal),[natal]);
  const [draft, setDraft] = useState(natal);
  const [draftName, setDraftName] = useState(name);
  const [imported] = useState(() => {
    try { return { birth: readBirthLink(window.location.hash), error: "" }; }
    catch (error) { return { birth: null, error: error instanceof Error ? error.message : "Enlace inválido." }; }
  });
  const [importDone, setImportDone] = useState(false);
  const [copied, setCopied] = useState(false);
  const personalLink = profile ? makeBirthLink(window.location.href, profile.birth) : "";
  const [openOnEntry] = useState(() => Boolean(imported.birth || guide));
  useEffect(() => {
    if (openOnEntry && !birthDialog.current?.open) birthDialog.current?.showModal();
  }, [openOnEntry]);
  return (
    <><aside className="console-panel soul-panel">
      <div className="module-heading">
        <span>01 / SOULFILE</span>
        <span>◈ NATAL</span>
      </div>
      <div className="pilot-identity">
        <span className="pilot-code">{cusps ? mode==="HELLENISTIC"||profile?.birth.houseSystem==="W" ? "CASAS · SIGNOS ENTEROS" : profile?.birth.houseSystem==="E" ? "CASAS IGUALES":"CASAS · PLACIDUS" : "ARCHIVO NATAL"}</span>
        <h2>{name}</h2>
        <span className={`chart-source ${profile ? "verified" : ""}`}>
          {example ? "◌ CARTA DE EJEMPLO" : profile
            ? "● CALCULADA CON SWISS EPHEMERIS"
            : "◌ CARTA HEREDADA / POR VERIFICAR"}
        </span>
        <button
          className="birth-open"
          onClick={() => birthDialog.current?.showModal()}
        >
          {profile ? "DATOS DE NACIMIENTO" : "CALCULAR MI CARTA"}{" "}
          <span>↗</span>
        </button>
        <button
          onClick={() => {
            setDraft(structuredClone(natal));
            setDraftName(name);
            dialog.current?.showModal();
          }}
        >
          EDITAR COORDENADAS <span>↗</span>
        </button>
      </div>
      <div className="instrument-tabs">
        <button
          className={view === "wheel" ? "selected" : ""}
          aria-pressed={view === "wheel"}
          onClick={() => setView("wheel")}
        >
          CARTA
        </button>
        <button
          className={view === "positions" ? "selected" : ""}
          aria-pressed={view === "positions"}
          onClick={() => setView("positions")}
        >
          POSICIONES
        </button>
        <button aria-pressed={view==="keys"} className={view==="keys"?"selected":""}
          onClick={()=>setView("keys")}>CLAVES</button>
      </div>
      {view === "wheel" && (
        <button className="natal-wheel" aria-label="Ampliar carta natal" onClick={()=>chartDialog.current?.showModal()}>
          <AstroWheel
            natal
            natalChart={natal}
            houseCusps={cusps || undefined}
          />
          <span className="expand-hint">Ampliar ↗</span>
        </button>
      )}
      {view==="keys" && <div className="chart-insights instrument-scroll">
        <h3>Claves natales</h3>
        {mode!=="HELLENISTIC" && <button className="text-action" onClick={()=>onMode("HELLENISTIC")}>Activar lente helenística ↗</button>}
        {keys && mode==="HELLENISTIC" ? <>
          <p>Regente del Ascendente <strong>{planetName(keys.ascendantRuler)}</strong></p>
          <p>{keys.sect ? keys.sect.borderline ? "Sol cerca del horizonte. La secta es incierta." :
            (keys.sect.sect==="day"?"Carta diurna":"Carta nocturna")+" · altura del Sol "+keys.sect.sunElevation.toFixed(1)+"°" :
            "Volvé a calcular la carta para conocer la secta."}</p>
          {!keys.sect && <button className="text-action" onClick={()=>birthDialog.current?.showModal()}>Revisar nacimiento ↗</button>}
          {keys.lots && Object.entries(keys.lots).map(([name,lot])=>
            <button className="insight-row" key={name} onClick={()=>onChoose("¿Qué significa el lote de "+(name==="fortuna"?"Fortuna":"Espíritu")+" en mi carta helenística?")}>
              <strong>{name==="fortuna"?"Fortuna":"Espíritu"} · Casa {lot.house}</strong>
              <small>{lot.sign} {formatDegree(lot.degree)} · {planetName(lot.ruler)}</small>
            </button>)}
          <details><summary>12 casas por signos enteros</summary>
            {keys.houses.map(h=><button key={h.house} className="insight-row"
              onClick={()=>onChoose("Exploremos la casa "+h.house+" en "+h.sign+", su regente y cómo se relaciona con "+h.topic.toLowerCase()+".")}>
              <strong>{h.house} · {h.sign} · {planetName(h.ruler)}</strong><small>{h.topic}</small>
              {!!h.occupants.length && <small>{h.occupants.map(planetName).join(" · ")}</small>}
            </button>)}
          </details>
        </> : !cusps && <p>Para ver las casas y los lotes hace falta una hora de nacimiento confirmada.</p>}
        <h4>Aspectos por grado</h4>
        {contacts.map(a=><button className="insight-row" key={a.transitingPlanet+a.natalPlanet}
          onClick={()=>onChoose("¿Cómo interpreto la conexión natal entre "+planetName(a.transitingPlanet)+" y "+planetName(a.natalPlanet)+" por "+aspectName(a.type).toLowerCase()+"?")}>
          <strong>{planetName(a.transitingPlanet)} · {planetName(a.natalPlanet)}</strong>
          <small>{aspectName(a.type)} · orbe {a.orb.toFixed(2)}°</small>
        </button>)}
      </div>}
      {view!=="keys" && <div className="natal-triad">
        {["Sol", "Luna", "Asc"].map(
          (key) =>
            natal[key] && (
              <button
                key={key}
                onClick={() =>
                  onChoose(
                    `Hablemos de mi ${planetName(key)} en ${natal[key].sign} a ${formatDegree(natal[key].deg)}.`,
                  )
                }
              >
                <span>{PLANET_GLYPHS[key] + "\uFE0E"}</span>
                <small>{key.toUpperCase()}</small>
                <strong>{natal[key].sign}</strong>
              </button>
            ),
        )}
      </div>}
      <div className={`list-heading ${view !== "positions" ? "chart-hidden" : ""}`}>
        <span>POSICIONES GUARDADAS</span>
        <span>↓</span>
      </div>
      <div
        className={`instrument-scroll natal-positions ${view !== "positions" ? "chart-hidden" : ""}`}
      >
        {Object.entries(natal).map(([key, value]) => (
          <button
            className="astro-row"
            key={key}
            onClick={() =>
              onChoose(
                `¿Cómo se expresa mi ${planetName(key)} en ${value.sign} a ${formatDegree(value.deg)}?`,
              )
            }
          >
            <span className="planet-code">
              {(PLANET_GLYPHS[key] || "◈") + "\uFE0E"}
            </span>
            <span>
              <strong>{planetName(key)}</strong>
              <small>{value.sign}</small>
            </span>
            <span className="numeric">
              {formatDegree(value.deg)}
              {value.retrograde ? " ℞" : ""}
              {value.house && <small> CASA {value.house}</small>}
            </span>
          </button>
        ))}
      </div>
      <div className="soul-note">
        {imported.error && <p role="alert">{imported.error}</p>}
        <span>
          {example ? "EJEMPLO / 01.01.2000 / BUENOS AIRES" : profile ? "MAPA CALCULADO / TROPICAL" : "ARCHIVO DE ORIGEN / V9.6"}
        </span>
        <p>
          {example ? "Este mapa es una muestra. Cargá tu nacimiento para que los tránsitos y las lecturas se refieran a tu carta." : profile
            ? `${profile.birth.place.name} · ${profile.birth.date} · ${profile.birth.timeKnown ? profile.birth.time : "hora desconocida"} · ${profile.birth.timeZone}. ${mode==="HELLENISTIC" && cusps ? "Casas por signos enteros." : profile.warning || "Casas " + { P: "Placidus", W: "por signos enteros", E: "iguales" }[profile.birth.houseSystem] + "."} Nodo ${profile.birth.nodeType === "mean" ? "medio" : "verdadero"}.`
            : "Estas posiciones venían del proyecto original. Calculá tu carta con nacimiento o verificá los grados con Astro-Seek."}
        </p>
        <a
          href="https://horoscopes.astro-seek.com/birth-chart-horoscope-online"
          target="_blank"
          rel="noreferrer"
        >
          ABRIR ASTRO-SEEK ↗
        </a>
        {profile && <details className="chart-transfer">
          <summary>Llevar mi carta a otro dispositivo ↗</summary>
          <p>Este enlace contiene tu fecha, hora y lugar. Abrilo en tu celular para cargar la misma carta. No incluye tu clave ni tus conversaciones.</p>
          <input aria-label="Enlace personal de mi carta" readOnly value={personalLink} onFocus={event => event.target.select()} />
          <button onClick={async () => {
            try { await navigator.clipboard.writeText(personalLink); setCopied(true); }
            catch { setCopied(false); }
          }}>{copied ? "✓ Enlace copiado" : "Copiar enlace de mi carta"}</button>
        </details>}
      </div>
      <div className="module-foot">
        <span>ZODÍACO TROPICAL</span>
        <span>SOULFILE / LOCAL</span>
      </div>
      <dialog ref={dialog} className="console-dialog">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSave(
              draftName.trim() || "Piloto",
              Object.fromEntries(
                Object.entries(draft).map(([key, value]) => [
                  key,
                  { sign: value.sign, deg: value.deg },
                ]),
              ),
            );
            dialog.current?.close();
          }}
        >
          <div className="module-heading">
            <span>EDITAR SOULFILE</span>
            <button
              type="button"
              aria-label="Cerrar carta natal"
              onClick={() => dialog.current?.close()}
            >
              ×
            </button>
          </div>
          <div className="dialog-content">
            <p>
              Ingresá posiciones tropicales verificadas. El ascendente se
              conserva como dato: no lo deducimos del signo solar.
            </p>
            <label>
              NOMBRE DEL PILOTO
              <input
                value={draftName}
                maxLength={100}
                onChange={(event) => setDraftName(event.target.value)}
                required
              />
            </label>
            <div className="coordinate-editor">
              {Object.entries(draft).map(([key, value]) => (
                <label key={key}>
                  <span>{planetName(key)}</span>
                  <select
                    aria-label={`Signo de ${planetName(key)}`}
                    value={value.sign}
                    onChange={(event) =>
                      setDraft({
                        ...draft,
                        [key]: { ...value, sign: event.target.value },
                      })
                    }
                  >
                    {SIGNS.map((sign) => (
                      <option key={sign}>{sign}</option>
                    ))}
                  </select>
                  <input
                    aria-label={`Grados de ${planetName(key)}`}
                    type="number"
                    min="0"
                    max="29.9999"
                    step="0.0001"
                    required
                    value={value.deg}
                    onChange={(event) =>
                      setDraft({
                        ...draft,
                        [key]: { ...value, deg: Number(event.target.value) },
                      })
                    }
                  />
                  <span>°</span>
                </label>
              ))}
            </div>
            <p className="instrument-note">
              Estos datos y el historial se guardan en este navegador. Al
              conversar, se envían la carta y los mensajes a DeepInfra.
            </p>
            <button className="primary-button" type="submit">
              GUARDAR COORDENADAS →
            </button>
          </div>
        </form>
      </dialog>
      <dialog ref={chartDialog} className="console-dialog chart-dialog">
        <div className="module-heading">
          <span>LA CARTA DE {name.toUpperCase()}</span>
          <button
            aria-label="Cerrar carta ampliada"
            onClick={() => chartDialog.current?.close()}
          >
            ×
          </button>
        </div>
        <div className="chart-large">
          <AstroWheel
            natal
            natalChart={natal}
            houseCusps={cusps || undefined}
          />
        </div>
        <div className="chart-key">
          {Object.entries(natal).map(([key, value]) => (
            <button
              key={key}
              onClick={() => {
                chartDialog.current?.close();
                onChoose(
                  `Hablemos de mi ${planetName(key)} en ${value.sign} a ${formatDegree(value.deg)}${value.house ? ", casa " + value.house : ""}.`,
                );
              }}
            >
              <span>{PLANET_GLYPHS[key] || key}</span>
              <strong>{planetName(key)}</strong>
              <small>
                {value.sign} {formatDegree(value.deg)}
              </small>
            </button>
          ))}
        </div>
      </dialog>
    </aside>
      <BirthChartDialog
        dialog={birthDialog}
        guide={guide && !imported.birth}
        hellenistic={mode==="HELLENISTIC"}
        onDismiss={()=>{
          setGuide(false);
          try {localStorage.setItem("astropocket.welcome.v1","done");}catch{}
        }}
        profile={profile}
        initialBirth={!importDone ? imported.birth : null}
        onCalculated={(chart, nextProfile) => {
          onSave(name, chart, nextProfile);
          setImportDone(true);
          if (window.location.hash.startsWith("#carta=")) history.replaceState(history.state, "", window.location.pathname + window.location.search);
        }}
      />
    </>
  );
}
