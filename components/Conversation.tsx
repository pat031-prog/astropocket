import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import Markdown from "react-markdown";
import remarkGfm from 'remark-gfm';
import type { ChatMessage, NatalChart, TraditionMode } from "../types";
import { MODES } from "../services/astroDisplay";
import { ReadingFigure, Sketchbook } from "./ReadingFigure";
import { Charm } from "./Charm";
import { Emote, emotes, decorateText } from "./Emotes";
import { preferredVoice, paidVoice, voiceLabel } from "../services/naturalVoice";
import useVoiceReader from "./useVoiceReader";
import { novaFor, type NovaDesign } from "./NovaShell";
import { PocketGlyph } from "./World";
import {ReadingTimeline} from "./ReadingTimeline";

interface Props {
  onMoment:(date:string)=>void;
  solo:boolean;
  signal:{position:string;prompt:string}|null;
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
  onMoment,
  solo,signal,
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
  const guide=useRef<HTMLDialogElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const history = useRef<HTMLDivElement>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const tray=useRef<HTMLDialogElement>(null);
  const insertEmote=(glyph:string)=>{
    const field=textarea.current!;
    const start=field.selectionStart,end=field.selectionEnd;
    const value=input.slice(0,start)+glyph+input.slice(end);
    if(value.length>8000)return;
    tray.current?.close();
    onInput(value);
    field.focus({preventScroll:true});
    requestAnimationFrame(()=>field.setSelectionRange(start+glyph.length,start+glyph.length));
  };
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
      <Sketchbook dialog={guide} ask={onSuggest}/>
      <dialog ref={tray} className="sketchbook emote-book" aria-label="Reacciones" onClick={event=>{
        if(event.target===tray.current)tray.current.close();
      }}>
        <div className="module-heading"><span>Reacciones</span><button type="button" aria-label="Cerrar reacciones" onClick={()=>tray.current?.close()}>×</button></div>
        <div className="emote-tray">
          {emotes.map(([glyph,label],i)=><button type="button" key={glyph} aria-label={label} onClick={()=>insertEmote(glyph)} disabled={input.length+glyph.length>8000}>
            <Emote index={i}/>{label}
          </button>)}
        </div>
      </dialog>
      <div className="log-frame" data-voice={!!voice.playback}>
        <dialog className="console-dialog chat-index" ref={indexDialog} aria-label="Buscar en esta conversación" onClose={()=>setSearching(false)}>
          <div className="module-heading"><span>ESTA CONVERSACIÓN</span>
            <button aria-label="Cerrar búsqueda" onClick={()=>indexDialog.current?.close()}>×</button></div>
          <div className="index-tools">
            <input type="search" placeholder="Buscar un tema o una fecha…" aria-label="Buscar mensajes" value={search} onChange={e=>setSearch(e.target.value)}/>
            <button aria-pressed={starsOnly} onClick={()=>setStarsOnly(!starsOnly)}><Charm name="star" size={16}/> Marcadas</button>
          </div>
          {searching && <div className="index-results">
            {messages.map((m,i)=>({m,i})).reverse().filter(({m})=>
              (!starsOnly||m.saved)&&m.content&&(m.content+" "+new Date(m.timestamp).toLocaleDateString("es-AR")).toLowerCase().includes(search.toLowerCase().trim())
            ).map(({m,i})=><button key={m.id} onClick={()=>{
              follow(false);
              indexDialog.current?.close();
              const target=history.current?.querySelectorAll<HTMLElement>("article")[i];
              if(target && log.current){log.current.scrollTop=target.offsetTop-8;target.focus({preventScroll:true});}
            }}><small>{m.saved&&<Charm name="star" size={15}/>}{m.role==="user"?"Vos":novaFor(m.companion).name} · {new Date(m.timestamp).toLocaleDateString("es-AR")}</small>
            <span>{m.content.replace(/[#*_]/g,"").slice(0,145)}</span></button>)}
            <p>Sin coincidencias en este chat.</p>
          </div>}
        </dialog>
        <div
          className="transmission-log"
          ref={log}
          role="log"
          aria-label={"Conversación con "+novaFor(design).name}
          aria-busy={busy}
          onScroll={checkPosition}
          onWheel={()=>follow(false)} onTouchStart={()=>follow(false)} onPointerDown={()=>follow(false)}
          onKeyDown={()=>follow(false)}
        >
          <div className="conversation-history" ref={history}>
            {messages.length === 0 ? (
              <div className="terminal-welcome">
                {!solo && children}
                <div className="welcome-copy">
                <h1>{solo?"¿Qué miramos juntos?":personal?"Tu carta está lista.":"¿Qué miramos hoy?"}</h1>
                <p className="welcome-caption">
                  {example ? <>Estás viendo una carta de ejemplo. <button className="inline-link" onClick={onOpenBirth}>Crear mi carta ↗</button></> :
                   personal?.Sol && personal.Luna ? "Sol en "+personal.Sol.sign+" · Luna en "+personal.Luna.sign+(personal.Asc?" · Ascendente en "+personal.Asc.sign:" · sin hora exacta") :
                    "Explorá el cielo de hoy o contame qué te está pasando."}
                </p>
                {signal && !solo && <button className="signal-prompt" type="button" onClick={()=>{
                  onSuggest(signal.prompt);
                  textarea.current?.focus();
                }} title={signal.prompt}><span aria-hidden="true"><Charm name="spark"/></span> {signal.position} <b>Preguntar ↗</b></button>}
                </div>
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
                      <PocketGlyph index={index}/>
                      <span className="starter-short">{short}</span>
                      <b><Charm name="right" size={16}/></b>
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
                        : <><Charm name="spark" size={17}/> {novaFor(message.companion).name}</>}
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
                    {message.role==="user" ? <p className="user-text">{decorateText(message.content)}</p> : <Markdown
                    remarkPlugins={[remarkGfm]}
                      components={{
                        p:({children})=><p>{decorateText(children)}</p>,
                        li:({children})=><li>{decorateText(children)}</li>,
                        strong:({children})=><strong>{decorateText(children)}</strong>,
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
                  {message.drawing&&!message.inProgress&&!message.error&&<ReadingFigure drawing={message.drawing}/>}
                  {!!message.timeline?.length&&!message.inProgress&&!message.error&&<ReadingTimeline items={message.timeline} onMoment={onMoment}/>}
                  {message.error && !busy && message===messages.at(-1) && <button className="text-action" onClick={onRetry}><Charm name="return" size={15}/> Reintentar lectura</button>}
                  {message.role === "model" && message.content && !message.inProgress && !message.error && (
                    <div className="reading-actions">
                    <button type="button" className="listen-reading" disabled={!voice.supported} onClick={()=>void voice.read(message.id,message.content,message.companion)} aria-label="Escuchar esta lectura" title={voice.supported?"Voz neuronal en español":"La voz no está disponible en este navegador"}>
                      <Charm name="play" size={16}/>
                      {voice.playback?.id===message.id&&voice.playback.state!=="error"?"Reiniciar":"Escuchar"}{paidVoice(voiceName)?" · usa saldo":""}
                    </button>
                    <button type="button" onClick={onOpenStyle} aria-label="Cambiar voz o tamaño de letra">{voiceLabel(voiceName,message.companion)} <Charm name="down" size={13}/></button>
                    <button type="button" aria-label="Copiar lectura" onClick={async()=>{
                      try{await navigator.clipboard.writeText(message.content);setCopyError("");setCopied(message.id);setTimeout(()=>setCopied(""),2400);}
                      catch{setCopyError(message.id);}
                    }}><Charm name={copied===message.id?"check":"copy"} size={15}/>{copied===message.id?"Copiada":copyError===message.id?"Seleccioná el texto":"Copiar"}</button>
                    <button type="button" aria-label="Marcar lectura en este chat" title="Marcar lectura en este chat" aria-pressed={!!message.saved} onClick={()=>onSaveReading(message.id)}><Charm name="star" size={17}/></button>
                    </div>
                  )}
                  {message.role === "model" && message.content && !message.inProgress && !message.error && (
                    <details className="reading-provenance">
                      <summary>
                        Datos de esta lectura <span><Charm name="plus" size={15}/></span>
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
                            <Charm name="planet" size={15}/>{" "}
                            {new Date(message.contextDate).toLocaleDateString(
                              "es-AR",
                              { timeZone: "Etc/GMT+3" },
                            )}
                          </span>
                        )}
                        {message.contextRange && (
                          <span>
                            <Charm name="rest" size={15}/>{" "}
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
                {stage || novaFor(messages.at(-1)?.companion).name+" está conectando los puntos"}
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
            {following?"Pausar seguimiento":busy ? "Seguir la lectura" : "Ir al final"} <Charm name="down" size={16}/>
          </button>
        )}
        {voice.playback && <div className="voice-player" role="region" aria-label="Reproductor de lectura">
          <div className="voice-caption"><span>{voice.playback.state==="error"?"Voz no disponible":voice.playback.state==="starting"?voice.playback.label||"Preparando voz natural…":voice.playback.state==="paused"?"Lectura en pausa":"Leyendo en voz alta"}</span><small>Voz neuronal · español</small></div>
          {voice.playback.state!=="error"&&<button type="button" disabled={voice.playback.state==="starting"} onClick={voice.toggle} aria-label={voice.playback.state==="paused"?"Reanudar lectura":"Pausar lectura"}><Charm name={voice.playback.state==="paused"?"play":"pause"}/></button>}
          <button type="button" onClick={voice.stop} aria-label="Detener lectura de voz"><Charm name="stop"/></button>
          {voice.playback.error?<p role="alert">{voice.playback.error}</p>:<div className="voice-progress" role="progressbar" aria-label="Progreso de lectura" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(voice.playback.progress*100)}><span style={{width:`${voice.playback.progress*100}%`}}/></div>}
        </div>}
      </div>
      {(messages.length>0 || solo) && children}
      <form
        className="terminal-composer"
        onSubmit={(event) => {
          event.preventDefault();
          onSend();
        }}
      >
        <label className="sr-only" htmlFor="pilot-input">
          Mensaje para {novaFor(design).name}
        </label>
        <div className="composer-field">
          <button type="button" className="emote-open" aria-label="Insertar reacción" title="Reacciones" onClick={()=>tray.current?.showModal()}>
            <Emote index={0}/>
          </button>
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
            placeholder={"Escribile a "+novaFor(design).name+"…"}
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
            DETENER<span><Charm name="stop"/></span>
          </button>
        ) : (
          <button
            className="transmit-button"
            type="submit"
            disabled={!input.trim()}
          >
            ENVIAR<span><Charm name="send"/></span>
          </button>
        )}
        <div className="composer-foot">
          {messages.length>0 && <button type="button" aria-label="Buscar mensajes" title="Buscar mensajes" onClick={()=>{indexDialog.current?.showModal();setSearching(true);}}><Charm name="search" size={17}/><span>Buscar</span></button>}
          {messages.length>0 && <button type="button" aria-label="Última pregunta" title="Última pregunta" onClick={()=>{follow(false);jumpToQuestion();}}><Charm name="up" size={17}/><span>Pregunta</span></button>}
          <button type="button" aria-label="Cielo" title="Cielo" onClick={onOpenSky}><Charm name="planet" size={18}/><span>Cielo</span></button>
          <button type="button" aria-label="Dibujos" title="Guía ilustrada" onClick={()=>guide.current?.showModal()}><Charm name="drawing" size={18}/><span>Dibujos</span></button>
          <button type="button" aria-label="Voz y letra" title="Voz y letra" onClick={onOpenStyle}><Charm name="voice" size={17}/><span>Voz</span></button>
        </div>
      </form>
    </>
  );
}
