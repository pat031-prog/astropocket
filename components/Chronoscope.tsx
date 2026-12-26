import React, { useEffect, useRef, useState } from "react";
import type {
  Aspect,
  TransitEvent,
  TransitPlanet,
  TransitSearch,
  MoonCycle,
} from "../types";
import { PLANET_GLYPHS } from "../constants";
import {
  aspectGlyph,
  aspectName,
  formatDegree,
  planetName,
  signName,
} from "../services/astroDisplay";
import AstroWheel from "./AstroWheel";
import {Charm} from "./Charm";
import {changeEvent,moonEvent,transitEvent,type Beacon} from "../services/club";

const dateField = (date: string) =>
  new Date(Date.parse(date) - 3 * 3600000).toISOString().slice(0, 16);
const groups: Record<string, string[]> = {
  slow: ["Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"],
  personal: ["Sun", "Mercury", "Venus", "Mars"],
  moon: ["Moon"],
};
interface Props {
  example?:boolean;
  now?:string;
  onAlarm?:(event:Beacon)=>void;
  moon?:MoonCycle;
  onSuggest:(text:string)=>void;
  date: string;
  live: boolean;
  onDate: (date: string | null) => void;
  transits: TransitPlanet[];
  aspects: Aspect[];
  natal: import("../types").NatalChart;
  forecast: TransitSearch | null;
  loading: boolean;
  error: string;
  onForecast: (days: number, planets: string[]) => void;
  onAspect: (aspect: Aspect) => void;
  onEvent: (event: TransitEvent) => void;
  onHover: (label: string) => void;
  engine?: { name: string; version: string; reference?: string };
  skyError?: string;
  houseCusps?: number[];
}
export default function Chronoscope(props: Props) {
  const alarm=(event:Beacon)=>props.onAlarm&&Date.parse(event.date)>Date.parse(props.now||new Date().toISOString())?
    <button className="event-bell" type="button" title="Crear aviso" aria-label={"Crear aviso de "+event.title} onClick={()=>props.onAlarm?.(event)}><Charm name="bell" size={18}/></button>:null;
  const [view, setView] = useState<"map" | "window" | "positions" | "moon">("map");
  const [tight, setTight] = useState(false);
  const [applying, setApplying] = useState(false);
  const [changes, setChanges] = useState(false);
  const filtered=props.aspects.filter(a=>(!tight||a.orb<=1)&&(!applying||a.applying||a.phase==="exact"));
  const [days, setDays] = useState(30);
  const [planetSet, setPlanetSet] = useState("slow");
  const [draftDate, setDraftDate] = useState(dateField(props.date));
  const dateInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (document.activeElement !== dateInput.current)
      setDraftDate(dateField(props.date));
  }, [props.date]);
  useEffect(() => {
    if (!props.forecast) return;
    setView("window");
    setChanges(false);
    const key = [...props.forecast.planets].sort().join(",");
    setPlanetSet(
      Object.keys(groups).find(
        (id) => [...groups[id]].sort().join(",") === key,
      ) || "custom",
    );
    setDays(
      Math.max(
        1,
        Math.round(
          (Date.parse(props.forecast.to) - Date.parse(props.forecast.from)) /
            86400000,
        ),
      ),
    );
  }, [props.forecast]);
  const searchPlanets =
    groups[planetSet] || props.forecast?.planets || groups.slow;
  const [dateError, setDateError] = useState("");
  const lunar = searchPlanets.includes("Moon");
  const span=lunar?Math.min(days,31):days;
  const changeDate = (value: string) => {
    if (!value) return;
    const instant = new Date(
      (value.length === 16 ? value + ":00" : value) + "-03:00",
    );
    if (
      !Number.isFinite(instant.getTime()) ||
      instant.getUTCFullYear() < 1900 ||
      instant.getUTCFullYear() > 2100
    ) {
      setDateError("Elegí una fecha entre 1900 y 2100.");
      return;
    }
    setDateError("");
    props.onDate(instant.toISOString());
  };
  return (
    <aside className="console-panel sky-panel">
      {props.skyError && (
        <p className="inline-error" role="alert">
          {props.skyError}
        </p>
      )}
      <div className="module-heading">
        <span>02 / CHRONOSCOPE</span>
        <span className={props.live ? "live-signal" : "future-signal"}>
          {props.live ? "● LIVE" : "◷ EXPLORACIÓN"}
        </span>
      </div>
      <div className="chronometer">
        <label htmlFor="sky-date">
          COORDENADA TEMPORAL <span>ART / UTC−03</span>
        </label>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            changeDate(dateInput.current?.value || draftDate);
          }}
        >
          <button
            type="button"
            aria-label="Día anterior"
            onClick={() =>
              props.onDate(
                new Date(Date.parse(props.date) - 86400000).toISOString(),
              )
            }
          >
            ‹
          </button>
          <input
            id="sky-date"
            ref={dateInput}
            type="datetime-local"
            min="1900-01-01T00:00"
            max="2100-12-31T23:59"
            value={draftDate}
            onChange={(event) => setDraftDate(event.target.value)}
          />
          <button
            type="submit"
            className="jump-button"
            aria-label="Ir a la fecha seleccionada"
          >
            IR
          </button>
          <button
            type="button"
            aria-label="Día siguiente"
            onClick={() =>
              props.onDate(
                new Date(Date.parse(props.date) + 86400000).toISOString(),
              )
            }
          >
            ›
          </button>
          <button
            type="button"
            className="now-button"
            onClick={() => {
              setDateError("");
              props.onDate(null);
            }}
          >
            AHORA
          </button>
        </form>
        {dateError && (
          <p className="inline-error" role="alert">
            {dateError}
          </p>
        )}
      </div>
      <div className="instrument-tabs" aria-label="Vista del cronoscopio">
        {(
          [
            ["map", "MAPA"],
            ["window", "VENTANA"],
            ["positions", "POSICIONES"],
            ["moon","LUNA"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            aria-pressed={view === id}
            className={view === id ? "selected" : ""}
            onClick={() => setView(id)}
          >
            {label}
          </button>
        ))}
      </div>
      {view === "map" ? (
        <>
          <div className="sky-wheel">
            <AstroWheel
              transits={props.transits}
              natalChart={props.natal}
              houseCusps={props.houseCusps}
              comparison
              aspects={props.aspects}
            />
            <div className="instrument-legend">
              <span>◌ TRÁNSITOS</span>
              <span>◉ NATAL</span>
            </div>
          </div>
          <div className="list-heading">
            <span>
              ASPECTOS <b>{filtered.length}</b>
            </span>
            <label><input type="checkbox" checked={applying} onChange={e=>setApplying(e.target.checked)}/> Aplicando</label>
            <label>
              <input
                type="checkbox"
                checked={tight}
                onChange={(event) => setTight(event.target.checked)}
              />
              ≤ 1°
            </label>
          </div>
          <div className="instrument-scroll aspect-list">
            {filtered
              .map((aspect) => (
                <button
                  className="astro-row"
                  key={`${aspect.transitingPlanet}-${aspect.natalPlanet}-${aspect.type}`}
                  onClick={() => props.onAspect(aspect)}
                  onPointerEnter={() =>
                    props.onHover(planetName(aspect.transitingPlanet))
                  }
                >
                  <span
                    className={`aspect-code ${aspect.nature.toLowerCase()}`}
                  >
                    {aspectGlyph(aspect.type)}
                  </span>
                  <span>
                    <strong>
                      {planetName(aspect.transitingPlanet)} ·{" "}
                      {planetName(aspect.natalPlanet)}
                    </strong>
                    <small>
                      {aspectName(aspect.type)} ·{" "}
                      {aspect.phase==="exact"?"exacto":aspect.phase==="stationary"?"estacionario":aspect.applying ? "aplicando" : "separando"}
                    </small>
                  </span>
                  <span className="numeric">{aspect.orb.toFixed(2)}°</span>
                </button>
              ))}
            {!filtered.length && !!props.aspects.length && (
              <p className="instrument-empty">
                No hay contactos con esos filtros. Desmarcá una opción para ampliar la lista.
              </p>
            )}
          </div>
        </>
      ) : view==="moon" ? (
        <div className="instrument-scroll moon-cycle">
          {props.moon ? <>
            <div className="moon-phase">
              <MoonDisc angle={props.moon.elongation}/>
              <div><small>FASE DEL VISOR</small><h3>{props.moon.phase}</h3>
              <p>Arco lunar {props.moon.elongation.toFixed(1)}°</p></div>
            </div>
            <p>Próximas fases · Hora de Argentina</p>
            {props.moon.upcoming.map(item=><div className="schedulable" key={item.date}><button className="insight-row moon-date" onClick={()=>{
              props.onDate(item.date);
              props.onSuggest("Exploremos la fase "+item.phase.toLowerCase()+" en "+item.sign+" del "+artTime(item.date)+" ART y sus contactos con mi carta.");
            }}>
              <MoonDisc angle={item.angle}/>
              <span><strong>{item.phase} · {item.sign}</strong>
                <small>{artTime(item.date)} · {formatDegree(item.signDegree)}</small></span>
              <span>↗</span>
            </button>{alarm(moonEvent(item))}</div>)}
            <p>{props.moon.upcoming.length ? "Tocá una fase para ubicarla en el visor y preparar tu pregunta." : "El visor llega hasta diciembre de 2100."}</p>
          </> : <p>{props.skyError || "Calculando fases…"}</p>}
        </div>
      ) : view === "positions" ? (
        <div className="instrument-scroll position-list">
          {props.transits.map((planet) => (
            <button
              key={planet.name}
              className="astro-row"
              onPointerEnter={() => props.onHover(planetName(planet.name))}
              onClick={()=>props.onSuggest("Analicemos el tránsito de "+planetName(planet.name)+" en "+signName(planet.sign)+(planet.natalHouse?", casa "+planet.natalHouse:"")+" del "+artTime(props.date)+" ART y sus aspectos con mi carta.")}
            >
              <span className="planet-code">
                {PLANET_GLYPHS[planet.name] + "\uFE0E"}
              </span>
              <span>
                <strong>{planetName(planet.name)}</strong>
                <small>
                  {signName(planet.sign)} {formatDegree(planet.signDegree)}
                </small>
                <small>{planet.natalHouse?"Casa "+planet.natalHouse+" · ":""}{planet.speed?.toFixed(3)}°/día</small>
              </span>
              <span
                className={planet.isRetrograde ? "retro-tag" : "direct-tag"}
              >
                {planet.isRetrograde ? "R" : "D"}
              </span>
            </button>
          ))}
        </div>
      ) : (
        <div className="window-panel">
          <div className="window-controls">
            <label>
              INTERVALO
              <select
                aria-label="Duración de la ventana"
                value={span}
                onChange={(event) => setDays(Number(event.target.value))}
              >
                <option value={7}>7 días</option>
                <option value={30}>30 días</option>
                {lunar ? <option value={31}>31 días</option>: <>
                  <option value={90}>90 días</option>
                  <option value={365}>1 año</option>
                </>}
                {![7, 30, 90, 365,...(lunar?[31]:[])].includes(span) && (
                  <option value={span}>{span} días</option>
                )}
              </select>
            </label>
            <label>
              PLANETAS
              <select
                aria-label="Planetas del intervalo"
                value={planetSet}
                onChange={(event) => setPlanetSet(event.target.value)}
              >
                <option value="slow">Lentos · Júpiter a Plutón</option>
                <option value="personal">Sol, Mercurio, Venus, Marte</option>
                <option value="moon">Luna · hasta 31 días</option>
                {planetSet === "custom" && (
                  <option value="custom">Selección del resultado</option>
                )}
              </select>
            </label>
            <button
              className="scan-button"
              disabled={props.loading}
              onClick={() =>
                props.onForecast(
                  span,
                  searchPlanets,
                )
              }
            >
              {props.loading ? "CALCULANDO…" : "EXPLORAR INTERVALO"}
              <span>→</span>
            </button>
          </div>
          {props.error && (
            <p className="inline-error" role="alert">
              {props.error}
            </p>
          )}
          {props.forecast ? (
            <>
              <div className="list-heading">
                <span>
                  {props.forecast.total}{" "}
                  {props.forecast.total === 1
                    ? "CONTACTO EXACTO"
                    : "CONTACTOS EXACTOS"}
                </span>
                <span>
                  {new Date(props.forecast.from).toLocaleDateString("es-AR", {
                    timeZone: "Etc/GMT+3",
                  })}{" "}
                  →{" "}
                  {new Date(props.forecast.to).toLocaleDateString("es-AR", {
                    timeZone: "Etc/GMT+3",
                  })}
                </span>
              </div>
              <p className="forecast-scope">
                {props.forecast.planets?.map(planetName).join(" · ")}
              </p>
              {props.forecast.changes && <div className="forecast-tabs">
                <button aria-pressed={!changes} onClick={()=>setChanges(false)}>Contactos</button>
                <button aria-pressed={changes} onClick={()=>setChanges(true)}>Cambios · {props.forecast.changes.length}</button>
              </div>}
              {changes && props.forecast.changes ? <div className="instrument-scroll event-list">
                {!props.forecast.changes.length && <p className="instrument-empty">Sin cambios de signo ni de dirección en este intervalo.</p>}
                {props.forecast.changes.map(c=>{
                  const title=planetName(c.planet)+(c.kind==="station"?(c.retrograde?" inicia retrogradación":" vuelve directo")+" en ":
                    (c.retrograde?" retrocede a ":" entra en "))+c.sign;
                  return <div className="schedulable" key={c.planet+c.date}><button className="insight-row" onClick={()=>{
                    props.onDate(c.date);props.onSuggest(title+" el "+artTime(c.date)+" ART. ¿Qué cambia respecto de mi carta?");
                  }}><strong>{title}</strong><small>{artTime(c.date)} ART ↗</small></button>{alarm(changeEvent(c))}</div>;
                })}
              </div> : <div className="instrument-scroll event-list">
                {props.forecast.events.map((event) => (
                  <div className="schedulable" key={event.id}>
                  <button
                    className="event-row"
                    onClick={() => props.onEvent(event)}
                  >
                    <time dateTime={event.date}>
                      <b>
                        {new Date(event.date).toLocaleDateString("es-AR", {
                          day: "2-digit",
                          month: "short",
                          timeZone: "Etc/GMT+3",
                        })}
                      </b>
                      <small>
                        {new Date(event.date).toLocaleTimeString("es-AR", {
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: false,
                          timeZone: "Etc/GMT+3",
                        })}{" "}
                        ART
                      </small>
                    </time>
                    <span>
                      <strong>
                        {planetName(event.transitingPlanet)}{" "}
                        {aspectGlyph(event.type)}{" "}
                        {planetName(event.natalPlanet)}
                      </strong>
                      <small>
                        {aspectName(event.type)}
                        {event.retrograde ? " · paso retrógrado" : ""}
                      </small>
                    </span>
                    <span>↗</span>
                  </button>{alarm(transitEvent(event,props.example))}</div>
                ))}
                {!props.forecast.total && (
                  <p className="instrument-empty">
                    No se encontraron contactos exactos en este intervalo. Probá
                    ampliar la ventana o cambiar los planetas.
                  </p>
                )}
              </div>}
              {!changes && props.forecast.truncated && (
                <p className="instrument-note">
                  Se muestran los primeros 100 contactos. Acotá el intervalo
                  para ver el resto.
                </p>
              )}
            </>
          ) : (
            <div className="window-empty">
              <span>◷</span>
              <h3>El cielo también tiene historia.</h3>
              <p>
                Buscá encuentros futuros o pasados a partir de la fecha
                seleccionada.
              </p>
            </div>
          )}
          <p className="instrument-note">
            Contacto exacto = geometría del aspecto. La lectura de lo que
            significa se conversa con Nova.
          </p>
        </div>
      )}
      <div className="module-foot">
        <span>
          {props.engine
            ? `${props.engine.name} ${props.engine.version}`
            : props.skyError
              ? "MOTOR NO DISPONIBLE"
              : "CARGANDO EFEMÉRIDES…"}
        </span>
        <span>TROPICAL / GEOCÉNTRICO</span>
      </div>
    </aside>
  );
}

function artTime(date:string) {
  return new Date(date).toLocaleString("es-AR",{timeZone:"Etc/GMT+3",day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit",hour12:false});
}
function MoonDisc({angle}:{angle:number}) {
  const edge=Math.cos(angle*Math.PI/180);
  const side=angle<=180?1:0;
  return <svg className="moon-disc" viewBox="0 0 48 48" aria-hidden="true">
    <circle cx="24" cy="24" r="21" fill="#29223e" stroke="currentColor"/>
    <path d={`M24 4A20 20 0 0 ${side} 24 44 A${Math.abs(20*edge)} 20 0 0 ${edge<0?side:1-side} 24 4Z`} fill="#ffe69c"/>
  </svg>;
}
