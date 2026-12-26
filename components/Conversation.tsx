import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import Markdown from "react-markdown";
import remarkGfm from 'remark-gfm';
import type { ChatMessage, NatalChart, TraditionMode } from "../types";
import { MODES } from "../services/astroDisplay";
import { preferredVoice } from "../services/naturalVoice";
import useVoiceReader from "./useVoiceReader";
import { novaFor, type NovaDesign } from "./NovaShell";

interface Props {
  personal?:NatalChart;
  mode:TraditionMode;
  onRetry:()=>void;
  onSaveReading:(id:string)=>void;
  onOpenBirth:()=>void;
  onOpenStyle:()=>void;
  onOpenSky:()=>void;
  design: NovaDesign;
  messages: ChatMessage[];
  input: string;
  onInput: (text: string) => void;
  onSend: () => void;
  busy: boolean;
  onCancel: () => void;
  onFocus: (focused: boolean) => void;
  onSuggest: (text: string) => void;
  stage: string;
  children: React.ReactNode;
  onVoiceActivity: (speaking:boolean)=>void;
  example?: boolean;
}
export default function Conversation({
  personal,mode,onRetry,onSaveReading,onOpenBirth,onOpenStyle,onOpenSky,
  design,
  messages,
  input,
  onInput,
  onSend,
  busy,
  onCancel,
  onFocus,
  onSuggest,
  stage,
  children,
  onVoiceActivity,
  example = false,
}: Props) {
  const log = useRef<HTMLDivElement>(null);
  const history = useRef<HTMLDivElement>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const [below, setBelow] = useState(false);
  const [copied,setCopied]=useState("");
  const [copyError,setCopyError]=useState("");
  const [voiceName,setVoiceName]=useState(preferredVoice);
  const indexDialog=useRef<HTMLDialogElement>(null);
  const [search,setSearch]=useState("");
  const [searching,setSearching]=useState(false);
  const [starsOnly,setStarsOnly]=useState(false);
  const [following,setFollowing]=useState(false);
  const followingRef=useRef(false);
  const follow=(value:boolean)=>{followingRef.current=value;setFollowing(value);};
  const pendingTurn=useRef(false);
  const jumpToQuestion=()=>{
    const area=log.current;
    const question=history.current?.querySelector<HTMLElement>(".transmission.user:last-of-type") ||
      Array.from(history.current?.querySelectorAll<HTMLElement>(".transmission.user")||[]).at(-1);
    if(!area || !area.clientHeight) {pendingTurn.current=true;return;}
    pendingTurn.current=false;
    area.scrollTop=question?question.offsetTop-8:0;
  };
  const voice=useVoiceReader();
  useEffect(()=>{
    const refresh=()=>setVoiceName(preferredVoice());
    window.addEventListener("astropocket:voice",refresh);
    return ()=>window.removeEventListener("astropocket:voice",refresh);
  },[]);
  useEffect(()=>{if(!busy)follow(false);},[busy]);
  useEffect(()=>{onVoiceActivity(voice.playback?.state==="playing");},[voice.playback?.state,onVoiceActivity]);
  const lastUser = messages
    .filter((message) => message.role === "user")
    .at(-1)?.id;
  const checkPosition = () => {
    const area = log.current;
    if (area)
      setBelow(area.scrollHeight - area.scrollTop - area.clientHeight > 70);
  };
  // A new turn starts at the question. Streaming never drags the reader down.
  useLayoutEffect(() => {
    if (!log.current || !history.current) return;
    follow(false);
    jumpToQuestion();
    if(!lastUser) voice.stop();
    checkPosition();
  }, [lastUser]);
  useLayoutEffect(() => {
    const field = textarea.current;
    if (!field) return;
    field.style.height = "0px";
    field.style.height = `${Math.min(144, Math.max(32, field.scrollHeight))}px`;
  }, [input]);
  useEffect(() => {
    const observer = new ResizeObserver(() => {
      if (!log.current?.clientHeight) return;
      if(pendingTurn.current) jumpToQuestion();
      if(followingRef.current) log.current.scrollTop=log.current.scrollHeight;
      checkPosition();
    });
    if (log.current) observer.observe(log.current);
    if (history.current) observer.observe(history.current);
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <div className="log-frame" data-voice={!!voice.playback}>
        <dialog className="console-dialog chat-index" ref={indexDialog} aria-label="Buscar en esta conversación" onClose={()=>setSearching(false)}>
          <div className="module-heading"><span>ESTA CONVERSACIÓN</span>
            <button aria-label="Cerrar búsqueda" onClick={()=>indexDialog.current?.close()}>×</button></div>
          <div className="index-tools">
            <input type="search" placeholder="Buscar un tema o una fecha…" aria-label="Buscar mensajes" value={search} onChange={e=>setSearch(e.target.value)}/>
            <button aria-pressed={starsOnly} onClick={()=>setStarsOnly(!starsOnly)}>★ Marcadas</button>
          </div>
          {searching && <div className="index-results">
            {messages.map((m,i)=>({m,i})).reverse().filter(({m})=>
              (!starsOnly||m.saved)&&m.content&&(m.content+" "+new Date(m.timestamp).toLocaleDateString("es-AR")).toLowerCase().includes(search.toLowerCase().trim())
            ).map(({m,i})=><button key={m.id} onClick={()=>{
              follow(false);
              indexDialog.current?.close();
              const target=history.current?.querySelectorAll<HTMLElement>("article")[i];
              if(target && log.current){log.current.scrollTop=target.offsetTop-8;target.focus({preventScroll:true});}
            }}><small>{m.saved?"★ ":""}{m.role==="user"?"Vos":novaFor(m.companion).name} · {new Date(m.timestamp).toLocaleDateString("es-AR")}</small>
            <span>{m.content.replace(/[#*_]/g,"").slice(0,145)}</span></button>)}
            <p>Sin coincidencias en este chat.</p>
          </div>}
        </dialog>
        <div
          className="transmission-log"
          ref={log}
          role="log"
          aria-label="Conversación con Nova"
          aria-busy={busy}
          onScroll={checkPosition}
          onWheel={()=>follow(false)} onTouchStart={()=>follow(false)} onPointerDown={()=>follow(false)}
          onKeyDown={()=>follow(false)}
        >
          <div className="conversation-history" ref={history}>
            {messages.length === 0 ? (
              <div className="terminal-welcome">
                <svg className="welcome-compass" viewBox="0 0 160 160" aria-hidden="true" fill="none" stroke="currentColor">
                  <circle cx="80" cy="80" r="68" strokeDasharray="1 5" strokeWidth="4"/>
                  <circle cx="80" cy="80" r="58"/>
                  <circle cx="80" cy="80" r="42" strokeDasharray="5 5"/>
                  <path d="M80 3 86 63 120 40 97 74 157 80 97 86 120 120 86 97 80 157 74 97 40 120 63 86 3 80 63 74 40 40 74 63Z"/>
                  <circle cx="80" cy="80" r="11" fill="currentColor"/>
                </svg>
                <div className="boot-lines">
                  <p>
                    <span>01</span> {example ? "CARTA DE EJEMPLO" : "CARTA NATAL CARGADA"} <b>OK</b>
                  </p>
                  <p>
                    <span>02</span> EFEMÉRIDES DISPONIBLES <b>OK</b>
                  </p>
                  <p>
                    <span>03</span> {novaFor(design).name.toUpperCase()} / UNIT-{novaFor(design).number} ESCUCHANDO
                    <span className="cursor-block" />
                  </p>
                </div>
                <h1>{personal?"Tu carta está lista.":"¿Qué miramos hoy?"}</h1>
                <p className="welcome-caption">
                  {example ? <>Estás viendo una carta de ejemplo. <button className="inline-link" onClick={onOpenBirth}>Crear mi carta ↗</button></> :
                   personal?.Sol && personal.Luna ? "Sol en "+personal.Sol.sign+" · Luna en "+personal.Luna.sign+(personal.Asc?" · Ascendente en "+personal.Asc.sign:" · sin hora exacta") :
                    "Explorá el cielo de hoy o contame qué te está pasando."}
                </p>
                <p className="guide-caption">{personal?"Elegí un punto de partida o escribí tu propia pregunta.":"Podés empezar por el cielo o preguntarme lo que quieras."}</p>
                <div className="starter-commands">
                  {[
                    ["¿Qué tránsitos están activos hoy?", "Tránsitos de hoy"],
                    ["Exploremos los próximos 30 días", "Próximos 30 días"],
                    [mode==="HELLENISTIC"&&!example?"Quiero entender mi carta desde la astrología helenística":"Quiero entender mi carta natal", "Mi carta natal"],
                  ].map(([text, short], index) => (
                    <button
                      key={text}
                      onClick={() => {
                        onSuggest(text);
                        textarea.current?.focus();
                      }}
                    >
                      <span>0{index + 1}</span>
                      <span className="starter-full">{index===2?"Entender mi carta natal":text}</span>
                      <span className="starter-short">{short}</span>
                      <b>↗</b>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((message) => (
                <article
                  tabIndex={-1}
                  className={`transmission ${message.role} ${message.error ? "failed" : ""}`}
                  key={message.id}
                >
                  <header>
                    <span>
                      {message.role === "user"
                        ? "Vos"
                        : `✳ ${novaFor(message.companion).name}`}
                    </span>
                    <time dateTime={new Date(message.timestamp).toISOString()}>
                      {new Date(message.timestamp).toLocaleTimeString("es-AR", {
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12:false,
                      })}
                    </time>
                  </header>
                  {message.content && <div className="message-markdown">
                    {message.role==="user" ? <p className="user-text">{message.content}</p> : <Markdown
                    remarkPlugins={[remarkGfm]}
                      components={{
                        a: ({ children, href }) => (
                          <a href={href} target="_blank" rel="noreferrer">
                            {children}
                          </a>
                        ),
                      }}
                    >
                      {message.content ||
                        "Transmisión sin contenido."}
                    </Markdown>}
                  </div>}
                  {message.error && !busy && message===messages.at(-1) && <button className="text-action" onClick={onRetry}>↻ Reintentar lectura</button>}
                  {message.role === "model" && message.content && !message.inProgress && !message.error && (
                    <div className="reading-actions">
                    <button type="button" className="listen-reading" disabled={!voice.supported} onClick={()=>void voice.read(message.id,message.content)} aria-label="Escuchar esta lectura" title={voice.supported?"Voz neuronal en español":"La voz no está disponible en este navegador"}>
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true"><path d="m11 5-5 4H3v6h3l5 4V5Zm4 3a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
                      {voice.playback?.id===message.id&&voice.playback.state!=="error"?"Reiniciar":"Escuchar"}{voiceName==="rio"?" · usa saldo":""}
                    </button>
                    <button type="button" onClick={onOpenStyle} aria-label="Cambiar voz o tamaño de letra">{voiceName==="rio"?"Río":voiceName==="em_alex"?"Alex":"Dora"}⌄</button>
                    <button type="button" aria-label="Copiar lectura" onClick={async()=>{
                      try{await navigator.clipboard.writeText(message.content);setCopyError("");setCopied(message.id);setTimeout(()=>setCopied(""),2400);}
                      catch{setCopyError(message.id);}
                    }}>{copied===message.id?"Copiada ✓":copyError===message.id?"Seleccioná el texto":"Copiar"}</button>
                    <button type="button" aria-label="Marcar lectura en este chat" title="Marcar lectura en este chat" aria-pressed={!!message.saved} onClick={()=>onSaveReading(message.id)}>{message.saved?"★":"☆"}</button>
                    </div>
                  )}
                  {message.role === "model" && message.content && !message.inProgress && !message.error && (
                    <details className="reading-provenance">
                      <summary>
                        Datos de esta lectura <span>＋</span>
                      </summary>
                      <footer>
                        {message.natalSource && (
                          <span>Carta natal: {message.natalSource}</span>
                        )}
                        {message.engine && (
                          <span>{message.engine} · efemérides locales</span>
                        )}
                        <span>{MODES.find(m=>m.id===message.mode)?.name || "Psicológica"} · Tropical</span>
                        {message.contextDate && (
                          <span>
                            ◎{" "}
                            {new Date(message.contextDate).toLocaleDateString(
                              "es-AR",
                              { timeZone: "Etc/GMT+3" },
                            )}
                          </span>
                        )}
                        {message.contextRange && (
                          <span>
                            ◷{" "}
                            {new Date(
                              message.contextRange.from,
                            ).toLocaleDateString("es-AR", {
                              timeZone: "Etc/GMT+3",
                            })}{" "}
                            →{" "}
                            {new Date(
                              message.contextRange.to,
                            ).toLocaleDateString("es-AR", {
                              timeZone: "Etc/GMT+3",
                            })}
                          </span>
                        )}
                        {!!message.tools?.length && (
                          <span>
                            {message.tools.length} CONSULTA
                            {message.tools.length === 1 ? "" : "S"} AL MOTOR
                          </span>
                        )}
                      </footer>
                      {message.engine?.startsWith("Swiss Ephemeris") && (
                        <div className="reading-links">
                          <a
                            href="https://horoscopes.astro-seek.com/jpl-de431-ephemeris-astrology-online-tables"
                            target="_blank"
                            rel="noreferrer"
                          >
                            Tablas de Astro-Seek ↗
                          </a>
                          <a
                            href="https://horoscopes.astro-seek.com/transit-aspects-astrology-free-interpretations"
                            target="_blank"
                            rel="noreferrer"
                          >
                            Guías de tránsitos ↗
                          </a>
                        </div>
                      )}
                    </details>
                  )}
                </article>
              ))
            )}
            {busy && (
              <div className="computation-line" role="status">
                <span className="activity-dots">▪ ▪ ▪</span>
                {stage || "NOVA ESTÁ CONECTANDO LOS PUNTOS"}
              </div>
            )}
          </div>
        </div>
        {(below || following) && messages.length > 0 && (
          <button
            className="jump-to-latest"
            onClick={() =>{
              if(following){follow(false);return;}
              if(busy)follow(true);
              log.current?.scrollTo({
                top: log.current.scrollHeight,
                behavior: busy || log.current.closest('[data-calm="true"]') || matchMedia("(prefers-reduced-motion: reduce)").matches
                  ? "instant"
                  : "smooth",
              });
            }}
          >
            {following?"Pausar seguimiento":busy ? "Seguir la lectura" : "Ir al final"} <span>↓</span>
          </button>
        )}
        {voice.playback && <div className="voice-player" role="region" aria-label="Reproductor de lectura">
          <div className="voice-caption"><span>{voice.playback.state==="error"?"Voz no disponible":voice.playback.state==="starting"?voice.playback.label||"Preparando voz natural…":voice.playback.state==="paused"?"Lectura en pausa":"Nova en voz"}</span><small>Voz neuronal · español</small></div>
          {voice.playback.state!=="error"&&<button type="button" disabled={voice.playback.state==="starting"} onClick={voice.toggle} aria-label={voice.playback.state==="paused"?"Reanudar lectura":"Pausar lectura"}>{voice.playback.state==="paused"?"▶":"Ⅱ"}</button>}
          <button type="button" onClick={voice.stop} aria-label="Detener lectura de voz">■</button>
          {voice.playback.error?<p role="alert">{voice.playback.error}</p>:<div className="voice-progress" role="progressbar" aria-label="Progreso de lectura" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(voice.playback.progress*100)}><span style={{width:`${voice.playback.progress*100}%`}}/></div>}
        </div>}
      </div>
      {children}
      <form
        className="terminal-composer"
        onSubmit={(event) => {
          event.preventDefault();
          onSend();
        }}
      >
        <label className="sr-only" htmlFor="pilot-input">
          Mensaje para Nova
        </label>
        <div className="composer-field">
          <span className="prompt-marker">&gt;_</span>
          <textarea
            id="pilot-input"
            ref={textarea}
            value={input}
            onChange={(event) => onInput(event.target.value)}
            onFocus={() => onFocus(true)}
            onBlur={() => onFocus(false)}
            onKeyDown={(event) => {
              if (
                event.key === "Enter" &&
                !event.shiftKey &&
                !event.nativeEvent.isComposing &&
                !busy
              ) {
                event.preventDefault();
                onSend();
              }
            }}
            placeholder="¿Qué querés mirar hoy?"
            rows={1}
            maxLength={8000}
          />
        </div>
        {busy ? (
          <button
            className="transmit-button stop"
            type="button"
            onClick={onCancel}
          >
            DETENER<span>■</span>
          </button>
        ) : (
          <button
            className="transmit-button"
            type="submit"
            disabled={!input.trim()}
          >
            ENVIAR<span>↵</span>
          </button>
        )}
        <div className="composer-foot">
          {messages.length>0 && <button type="button" onClick={()=>{indexDialog.current?.showModal();setSearching(true);}}>⌕ Buscar {messages.filter(m=>m.saved).length ? "· ★ "+messages.filter(m=>m.saved).length:""}</button>}
          {messages.length>0 && <button type="button" onClick={()=>{follow(false);jumpToQuestion();}}>↑ Última pregunta</button>}
          <button type="button" onClick={onOpenSky}>Cielo ↗</button>
          <button type="button" onClick={onOpenStyle}>Aa · Voz</button>
          <span>Enter para enviar</span>
        </div>
      </form>
    </>
  );
}
