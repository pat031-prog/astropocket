import React, { useEffect, useMemo, useRef, useState } from "react";
import type {
  Aspect,
  ChatMessage,
  NatalChart,
  NatalProfile,
  TraditionMode,
  TransitEvent,
  TransitSearch,
  SkySnapshot,
} from "./types";
import { NATAL_DATA } from "./constants";
import {
  MODES,
  aspectName,
  planetName,
  signIndex,
} from "./services/astroDisplay";
import { validDate } from "./services/astroMath";
import { chartForLens } from "./services/tradition";
import {
  converse,
  getConnection,
  getSky,
  requestForecast,
  type ConnectionStatus,
} from "./services/terminalApi";
import Conversation, {type ChatShortcuts} from "./components/Conversation";
import Chronoscope from "./components/Chronoscope";
import Soulfile from "./components/Soulfile";
import NovaCompanion, {
  type NovaActivity,
  type NovaCue,
} from "./components/NovaCompanion";
import ConnectionDialog from "./components/ConnectionDialog";
import NovaCollection from "./components/NovaCollection";
import SessionGate from "./components/SessionGate";
import { novaFor, restoreNova, type NovaDesign } from "./components/NovaShell";
import { restoreAppearance, type AppearancePanel } from "./services/appearance";
import useMobileViewport from "./hooks/useMobileViewport";
import { modelInfo } from "./services/aiModels";
import "./index.css";
import "./styles/experience.css";
import "./styles/wardrobe.css";
import "./styles/themes.css";
import "./styles/session.css";
import "./styles/mobile.css";
import "./styles/receiver.css";
import "./styles/finish.css";
import "./styles/light.css";
import "./styles/reading.css";
import "./styles/worlds.css";
import "./styles/pocket.css";
import "./styles/club.css";
import useClub from "./components/useClub";
const OrbitClub=React.lazy(()=>import("./components/OrbitClub"));
import { validDrawing } from "./services/illustration";
import { topicForTurn } from "./services/personality";
import {companions} from "./services/personality";
import {growth} from "./services/growth";
import {validMilestones} from "./services/skyFocus";
import "./styles/evolution.css";
import "./styles/handheld.css";
import { Charm } from "./components/Charm";
import { OrbitMark, World, WorldContext } from "./components/World";
import { planetSignal } from "./services/novaBehavior";

const STORAGE = "astropocket.console.v2";
function isDate(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    validDate(value);
    return true;
  } catch {
    return false;
  }
}
function cleanHistory(value: unknown): ChatMessage[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(
      (m) =>
        m &&
        typeof m.id === "string" &&
        ["user", "model"].includes(m.role) &&
        typeof m.content === "string" &&
        Number.isFinite(new Date(m.timestamp).getTime()),
    )
    .slice(-100)
    .map((m) => ({
      ...m,
      tools: Array.isArray(m.tools)
        ? m.tools.filter((t) => typeof t === "string").slice(0, 20)
        : [],
      contextDate: isDate(m.contextDate) ? m.contextDate : undefined,
      drawing: validDrawing(m.drawing)?m.drawing:undefined,
      timeline:validMilestones(m.timeline)?m.timeline:undefined,
      contextRange:
        isDate(m.contextRange?.from) && isDate(m.contextRange?.to)
          ? m.contextRange
          : undefined,
      ...(m.inProgress
        ? {
            inProgress: false,
            error: true,
            content:
              m.content +
              "\n\n_Transmisión interrumpida al cerrar la consola. Podés reintentar._",
          }
        : {}),
    }));
}
function restore() {
  const fallback = {
    name: "Tu carta",
    natal: NATAL_DATA,
    messages: [] as ChatMessage[],
    mode: "HELLENISTIC" as TraditionMode,
    chosenDate: null as string | null,
    forecast: null as TransitSearch | null,
    natalProfile: null as NatalProfile | null,
    example: true,
  };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE) || "null");
    if (
      !saved ||
      !saved.natal ||
      !Object.keys(saved.natal).length ||
      Object.keys(saved.natal).length > 20
    )
      return fallback;
    const natal = saved.natal as NatalChart;
    if (
      Object.values(natal).some(
        (value) =>
          !value ||
          typeof value.sign !== "string" ||
          signIndex(value.sign) < 0 ||
          !Number.isFinite(value.deg) ||
          value.deg < 0 ||
          value.deg >= 30,
      )
    )
      return fallback;
    const messages = cleanHistory(saved.messages);
    const forecast = saved.forecast;
    const validForecast =
      forecast &&
      isDate(forecast.from) &&
      isDate(forecast.to) &&
      Array.isArray(forecast.events) &&
      forecast.events.length <= 100 &&
      forecast.events.every(
        (event) =>
          event &&
          isDate(event.date) &&
          typeof event.id === "string" &&
          typeof event.transitingPlanet === "string" &&
          typeof event.natalPlanet === "string" &&
          ["Conjunction", "Opposition", "Square", "Trine", "Sextile"].includes(
            event.type,
          ),
      ) &&
      Array.isArray(forecast.planets) &&
      forecast.planets.every((p) => typeof p === "string") &&
      Number.isFinite(forecast.total);
    return {
      name:
        typeof saved.name === "string"
          ? saved.name.slice(0, 100)
          : fallback.name,
      natal,
      example: saved.example === true,
      messages,
      chosenDate: isDate(saved.chosenDate) ? saved.chosenDate : null,
      forecast: validForecast ? (forecast as TransitSearch) : null,
      natalProfile:
        saved.natalProfile &&
        isDate(saved.natalProfile.instant) &&
        saved.natalProfile.birth?.place?.name &&
        (saved.natalProfile.cusps === null ||
          (Array.isArray(saved.natalProfile.cusps) &&
            saved.natalProfile.cusps.length === 12 &&
            saved.natalProfile.cusps.every(
              (value) => Number.isFinite(value) && value >= 0 && value < 360,
            )))
          ? (saved.natalProfile as NatalProfile)
          : null,
      mode: MODES.some((mode) => mode.id === saved.mode)
        ? (saved.mode as TraditionMode)
        : fallback.mode,
    };
  } catch {
    return fallback;
  }
}
export default function App() {
  useMobileViewport();
  return <SessionGate><AstroConsole /></SessionGate>;
}
function AstroConsole() {
  const [initial] = useState(restore);
  const [name, setName] = useState(initial.name);
  const [natal, setNatal] = useState(initial.natal);
  const [natalProfile, setNatalProfile] = useState(initial.natalProfile);
  const [example, setExample] = useState(initial.example);
  const [messages, setMessages] = useState<ChatMessage[]>(initial.messages);
  const [revealChat,showDraft]=useState(0);
  const [mode, setMode] = useState<TraditionMode>(initial.mode);
  const lens = useMemo(()=>chartForLens(natal,natalProfile,mode),[natal,natalProfile,mode]);
  const [input, setInput] = useState(() => {
    try { return (localStorage.getItem("astropocket.draft") || "").slice(0, 8000); } catch { return ""; }
  });
  const [busy, setBusy] = useState(false);
  const [focused, setFocused] = useState(false);
  const [readingAloud,setReadingAloud]=useState(false);
  const [stage, setStage] = useState("");
  const [sound, setSound] = useState(false);
  const [solo, setSolo] = useState(() => {
    try {
      return localStorage.getItem("astropocket.solo") === "true";
    } catch {
      return false;
    }
  });
  const [design, setDesign] = useState<NovaDesign>(restoreNova);
  const collection = useRef<HTMLDialogElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  const shortcuts = useRef<ChatShortcuts>(null);
  const leaveMenu = (action:()=>void) => {
    menu.current?.close();
    action();
  };
  const inChat = (action:keyof ChatShortcuts) => {
    menu.current?.close();
    // On small screens the care view takes the place of the log and its dialogs.
    if(solo) showDraft(n=>n+1);
    requestAnimationFrame(()=>shortcuts.current?.[action]());
  };
  const [appearance, setAppearance] = useState(restoreAppearance);
  const [appearancePanel, setAppearancePanel] = useState<AppearancePanel>("nova");
  const openAppearance = (panel: AppearancePanel = "nova") => {
    setAppearancePanel(panel);
    collection.current?.showModal();
  };
  useEffect(() => {
    try { localStorage.setItem("astropocket.appearance.v1", JSON.stringify(appearance)); } catch { /* Appearance is optional. */ }
  }, [appearance]);
  useEffect(() => {
    try { localStorage.setItem("astropocket.draft", input); } catch { /* The live draft remains available. */ }
  }, [input]);
  const toggleSolo = () => {
    setSolo((value) => !value);
    setView("chat");
  };
  useEffect(() => {
    try {
      localStorage.setItem("astropocket.solo", String(solo));
      localStorage.setItem("astropocket.nova", design);
    } catch {
      /* Preferences are optional. */
    }
  }, [solo, design]);
  useEffect(() => {
    if (!solo) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !document.querySelector("dialog[open]"))
        setSolo(false);
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [solo]);
  const [now, setNow] = useState(new Date().toISOString());
  const [chosenDate, setChosenDate] = useState<string | null>(
    initial.chosenDate,
  );
  const date = chosenDate || now;
  const [connection, setConnection] = useState<ConnectionStatus | null>(null);
  const [view, setView] = useState("chat");
  const [notice, setNotice] = useState("");
  const [storageError, setStorageError] = useState(false);
  const [forecast, setForecast] = useState<TransitSearch | null>(
    initial.forecast,
  );
  const [previous, setPrevious] = useState<ChatMessage[]>(() => {
    try {
      return cleanHistory(
        JSON.parse(
          localStorage.getItem("astropocket.previous-session") || "null",
        ),
      );
    } catch {
      return [];
    }
  });
  const [forecastBusy, setForecastBusy] = useState(false);
  const [forecastError, setForecastError] = useState("");
  const [cue, setCue] = useState<NovaCue>({
    id: 0,
    text: "Sistema listo. ¿Hacia dónde miramos?",
  });
  const [chatActivity, setChatActivity] = useState<NovaActivity>("idle");
  const pending = useRef<AbortController | null>(null);
  const scan = useRef<AbortController | null>(null);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [sky, setSky] = useState<SkySnapshot | null>(null);
  const [liveSky,setLiveSky]=useState<SkySnapshot|null>(null);
  const club=useClub(now);
  const needsLiveSky=(solo||!!club.page)&&!!chosenDate;
  useEffect(()=>{
    const sync=()=>{if(!document.hidden)setNow(new Date().toISOString());};
    document.addEventListener("visibilitychange",sync);
    return ()=>document.removeEventListener("visibilitychange",sync);
  },[]);
  useEffect(()=>{
    if(!needsLiveSky){setLiveSky(null);return;}
    const controller=new AbortController();
    void getSky(lens.chart,now,controller.signal,lens.cusps)
      .then(data=>{if(!controller.signal.aborted)setLiveSky(data);})
      .catch(()=>{if(!controller.signal.aborted)setLiveSky(null);});
    return ()=>controller.abort();
  },[needsLiveSky,lens,now]);
  const todaySky=chosenDate?liveSky:sky;
  const topic=topicForTurn(messages,design);
  const [skyError, setSkyError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    setSkyError("");
    void getSky(lens.chart, date, controller.signal,lens.cusps)
      .then(next=>{ if(!controller.signal.aborted)setSky(next); })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setSky(null);
          setSkyError(
            error instanceof Error
              ? error.message
              : "El cielo no está disponible.",
          );
        }
      });
    return () => controller.abort();
  }, [date, lens]);
  const refreshConnection = () => {
    void getConnection()
      .then(setConnection)
      .catch(() => setConnection(null));
  };
  const tellNova = (text: string, mood: NovaActivity = "idle") =>
    setCue({ id: Date.now(), text, mood });
  const announce = (text: string) => {
    setNotice(text);
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(""), 7000);
  };
  useEffect(() => {
    refreshConnection();
    const timer = setInterval(() => setNow(new Date().toISOString()), 60000);
    return () => {
      clearInterval(timer);
      pending.current?.abort();
      scan.current?.abort();
      if (noticeTimer.current) clearTimeout(noticeTimer.current);
    };
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE,
        JSON.stringify({
          name,
          natal,
          mode,
          messages: messages.slice(-100),
          chosenDate,
          forecast,
          natalProfile,
          example,
        }),
      );
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [name, natal, mode, messages, chosenDate, forecast, natalProfile, example]);
  useEffect(() => {
    if (!cue.mood || cue.mood === "idle") return;
    const timer = setTimeout(
      () =>
        setCue((current) =>
          current.id === cue.id ? { ...current, mood: "idle" } : current,
        ),
      3500,
    );
    return () => clearTimeout(timer);
  }, [cue.id]);
  const chooseDate = (value: string | null) => {
    try {
      if (value) validDate(value);
      setChosenDate(value);
      tellNova(
        value
          ? "Salto temporal listo. Esa fecha ya está en el visor."
          : "De vuelta al presente. Antenas calibradas.",
      );
    } catch {
      announce("El cronoscopio trabaja entre 1900 y 2100.");
    }
  };
  const suggest = (text: string) => {
    showDraft(n=>n+1);
    setInput(previous=>previous.trim() && previous.trim()!==text ?
      (previous.trimEnd()+"\n\n"+text).slice(0,8000) : text);
    setView("chat");
    tellNova("Lo dejamos en el canal. Cuando quieras, enviá.");
    setTimeout(() => document.getElementById("pilot-input")?.focus(), 0);
  };
  const askAspect = (aspect: Aspect) =>
    suggest(
      `Para el ${new Date(date).toLocaleString("es-AR", { timeZone: "Etc/GMT+3" })} ART, hablemos de ${planetName(aspect.transitingPlanet)} en tránsito en ${aspectName(aspect.type).toLowerCase()} a mi ${planetName(aspect.natalPlanet)} natal (orbe ${aspect.orb.toFixed(2)}°). ¿Cómo lo puedo trabajar?`,
    );
  const askEvent = (event: TransitEvent) => {
    chooseDate(event.date);
    suggest(
      `Analicemos el contacto exacto de ${planetName(event.transitingPlanet)} en ${aspectName(event.type).toLowerCase()} a mi ${planetName(event.natalPlanet)} natal del ${new Date(event.date).toLocaleString("es-AR", { timeZone: "Etc/GMT+3" })} ART. ¿Qué temas abre y cómo se conecta con mi carta?`,
    );
  };
  const explore = async (days: number, planets: string[]) => {
    scan.current?.abort();
    const controller = new AbortController();
    scan.current = controller;
    setForecastBusy(true);
    setForecastError("");
    tellNova("Voy a rastrear contactos en esa ventana.", "scanning");
    try {
      const result = await requestForecast(
        natal,
        date,
        new Date(Date.parse(date) + days * 86400000).toISOString(),
        planets,
        controller.signal,
      );
      if (!controller.signal.aborted) {
        setForecast(result);
        tellNova(
          `${result.total} ${result.total === 1 ? "contacto" : "contactos"} en el radar. Tocá uno y lo charlamos.`,
          "success",
        );
      }
    } catch (reason) {
      if (!controller.signal.aborted)
        setForecastError(
          reason instanceof Error
            ? reason.message
            : "No pudimos explorar el intervalo.",
        );
    } finally {
      if (scan.current === controller) {
        setForecastBusy(false);
        scan.current = null;
      }
    }
  };
  const send = async (retry = false) => {
    if (pending.current) return;
    const lastError = messages.at(-1);
    const previousUser = messages.at(-2);
    const text =
      retry && lastError?.error && previousUser?.role === "user"
        ? previousUser.content
        : input.trim();
    if (!text) return;
    const history = retry ? messages.slice(0, -2) : messages;
    const user: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
      timestamp: Date.now(),
    };
    const requestDate =
      retry && lastError?.contextDate ? lastError.contextDate : date;
    const requestMode = retry && lastError?.mode ? lastError.mode : mode;
    const requestLens = requestMode===mode?lens:chartForLens(natal,natalProfile,requestMode);
    const answer: ChatMessage = {
      companion: design,
      natalSource: example ? "Carta de ejemplo · cargá tu nacimiento" : natalProfile
        ? "Calculada con Swiss Ephemeris" +
          (natalProfile.birth.timeKnown
            ? " · casas calculadas"
            : " · sin hora exacta")
        : "Posiciones guardadas del Soulfile",
      id: crypto.randomUUID(),
      role: "model",
      content: "",
      timestamp: Date.now(),
      contextDate: requestDate,
      mode: requestMode,
      tools: [],
      inProgress: true,
    };
    const controller = new AbortController();
    pending.current = controller;
    setMessages([...history, user, answer]);
    setInput("");
    setBusy(true);
    setChatActivity("scanning");
    setStage("Abriendo canal con "+novaFor(design).name);
    let failed = false;
    let received = false;
    let newSection = false;
    const update = (apply: (message: ChatMessage) => ChatMessage) =>
      setMessages((current) =>
        current.map((message) =>
          message.id === answer.id ? apply(message) : message,
        ),
      );
    try {
      await converse(
        {
          companion:design,
          messages: [
            ...history.filter((message) => !message.error && message.content),
            user,
          ]
            .slice(-24)
            .map(({ role, content }) => ({ role, content })),
          natal:requestLens.chart,
          ...(natalProfile
            ? {
                natalContext: {
                  houseSystem: requestLens.system!,
                  nodeType: natalProfile.birth.nodeType || "true",
                  cusps: requestLens.cusps,
                  sect:natalProfile.sect,
                  warning: natalProfile.warning,
                },
              }
            : {}),
          profileName: name,
          example,
          date: requestDate,
          mode: requestMode,
        },
        (event) => {
          if (event.type === "meta") {
            update((message) => ({ ...message, engine: event.engine }));
          } else if (event.type === "timeline") {
            if(validMilestones(event.items))update(message=>({...message,timeline:event.items}));
          } else if (event.type === "drawing") {
            if(validDrawing(event.drawing))update(message=>({...message,drawing:event.drawing}));
          } else if (event.type === "text") {
            const separator = newSection ? "\n\n" : "";
            newSection = false;
            received = true;
            setChatActivity("speaking");
            update((message) => ({
              ...message,
              content: message.content + separator + event.text,
            }));
          } else if (event.type === "status") {
            setStage(event.text);
          } else if (event.type === "tool") {
            newSection = received;
            setChatActivity("scanning");
            setStage(
              event.name === "findContacts"
                ? "RASTREANDO CONTACTOS EN EL TIEMPO"
                : "CONSULTANDO POSICIONES PLANETARIAS",
            );
            update((message) => ({
              ...message,
              tools: [...(message.tools || []), event.name],
            }));
          } else if (event.type === "sky") {
            setChosenDate(event.date);
            update((message) => ({ ...message, contextDate: event.date }));
          } else if (event.type === "forecast") {
            setForecast(event.result);
            setForecastError("");
            update((message) => ({
              ...message,
              contextRange: { from: event.result.from, to: event.result.to },
            }));
          } else if (event.type === "error") {
            failed = true;
            update((message) => ({
              ...message,
              error: true,
              content:
                (message.content ? message.content + "\n\n" : "") + event.error,
            }));
          }
        },
        controller.signal,
      );
      if (!received && !failed)
        throw new Error(
          "La transmisión terminó sin respuesta. Podés reintentar.",
        );
      tellNova(
        failed
          ? "Se cortó el enlace. Podemos volver a intentarlo."
          : "Lectura recibida. Seguimos cuando quieras.",
        failed ? "warning" : "success",
      );
    } catch (reason) {
      if (controller.signal.aborted)
        update((message) => ({
          ...message,
          error: true,
          content: message.content
            ? message.content + "\n\n_Transmisión detenida._"
            : "Transmisión detenida. Podés reintentar cuando quieras.",
        }));
      else {
        update((message) => ({
          ...message,
          error: true,
          content:
            (message.content ? message.content + "\n\n" : "") +
            (reason instanceof Error
              ? reason.message
              : "No pudimos completar la consulta."),
        }));
        tellNova("Hubo interferencia en el canal.", "warning");
      }
    } finally {
      update((message) => ({ ...message, inProgress: false }));
      pending.current = null;
      setBusy(false);
      setChatActivity("idle");
      setStage("");
    }
  };
  const exportLog = () => {
    const text =
      `ASTROPOCKET / ${name}\n\n` +
      messages
        .map(
          (message) =>
            `${message.role === "user" ? name : novaFor(message.companion).name.toUpperCase()} · ${new Date(message.timestamp).toLocaleString("es-AR")}\n${message.contextDate ? "Cielo: " + message.contextDate + "\n" : ""}${message.content}`,
        )
        .join("\n\n———\n\n");
    const url = URL.createObjectURL(
      new Blob([text], { type: "text/plain;charset=utf-8" }),
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `astropocket-${new Date().toISOString().slice(0, 10)}.txt`;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const newChat = () => {
    try {
      localStorage.setItem(
        "astropocket.previous-session",
        JSON.stringify(messages),
      );
    } catch {
      announce(
        "No se pudo archivar. Exportá la conversación antes de empezar otra.",
      );
      return;
    }
    setMessages([]);
    setPrevious(messages);
    tellNova("Un capítulo nuevo. Te escucho.");
  };
  const activity: NovaActivity = busy
    ? chatActivity
    : forecastBusy
      ? "scanning"
      : readingAloud
        ? "speaking"
      : focused
        ? "listening"
        : cue.mood || "idle";
  return (
    <WorldContext.Provider value={appearance}><div
      className={`astropocket view-${view} ${messages.length ? "has-messages" : ""} ${solo ? "companion-mode" : ""}`}
      data-theme={appearance.theme}
      data-light={appearance.light}
      data-reading={appearance.reading}
      data-character={design}
      data-writing={focused}
      data-calm={appearance.calm}
    >
      <World backdrop/>
      {club.page&&<React.Suspense fallback={<div role="status" className="console-toast">Abriendo el Club orbital…</div>}>
        <OrbitClub
          messages={messages} mode={mode} onSolo={id=>{club.close();setDesign(id);setView("chat");setSolo(true);}}
          state={club} now={now} sky={todaySky&&Math.abs(Date.parse(todaySky.date)-Date.parse(now))<=65000?todaySky:null}
          chart={lens.chart} design={design} example={example} forecast={forecast} sound={sound} calm={appearance.calm}
          onAsk={(question,instant,guide)=>{
            club.close();
            if(guide){setDesign(guide);chooseDate(null);}
            if(instant)chooseDate(instant);
            suggest(question);
          }}
          onObserve={item=>{
            club.close();
            chooseDate(item.date);
            setSolo(false);setView("sky");
          }}
        />
      </React.Suspense>}
      <NovaCollection
          wins={club.book.wins}
        current={design}
        sky={sky}
        sound={sound}
        canSuggest={!busy && !input.trim()}
        onSuggest={suggest}
        dialog={collection}
        appearance={appearance}
        onAppearance={setAppearance}
        panel={appearancePanel}
        onPanel={setAppearancePanel}
        onChoose={(value) => {
          setDesign(value);
          tellNova("Misma memoria. Nuevo traje para el viaje.", "success");
        }}
      />
      <a className="skip-link" href="#pilot-input" onClick={()=>setView("chat")}>
        Ir a la conversación
      </a>
      <header className="pocket-bar">
        <div className="pocket-logo">
          <div className="brand-mark" aria-hidden="true"><OrbitMark/></div>
          <div className="brand"><strong>ASTRO<span>POCKET</span></strong></div>
        </div>
        {solo ? (
          <button className="leave-pet" onClick={toggleSolo} title="Volver al chat · Escape">
            <Charm name="return"/> Volver al chat
          </button>
        ) : (
          <nav aria-label="Secciones">
            {[["chat","Chat"],["natal","Carta"],["sky","Cielo"]].map(([id,label])=>(
              <button key={id} aria-current={view===id?"page":undefined} onClick={()=>setView(id)}>
                {label}
              </button>
            ))}
          </nav>
        )}
        <div className="pocket-tools">
          <button className="club-entry" aria-label="Club orbital, vínculos y avisos"
            title="Misiones, vínculos y avisos" onClick={()=>club.open(club.due.length?"alerts":"today")}>
            <Charm name={club.due.length?"bell":"orbit"} size={21}/>Club
            {club.due.length>0?<b>{club.due.length}</b>:club.book.opened!==club.day?<i/>:null}
          </button>
          <button className="menu-entry" aria-haspopup="dialog" aria-label="Menú" title="Menú"
            onClick={()=>menu.current?.showModal()}>
            <svg viewBox="0 0 22 22" height="22" width="22" aria-hidden="true">
              <path d="M3 5h16M3 11h16M3 17h16" stroke="currentColor" fill="none" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        </div>
      </header>
      <dialog className="console-dialog pocket-menu" ref={menu} aria-label="Menú de AstroPocket"
        onClick={event=>{if(event.target===menu.current)menu.current.close();}}>
        <div className="module-heading"><span>AstroPocket</span>
          <button type="button" aria-label="Cerrar menú" onClick={()=>menu.current?.close()}>×</button>
        </div>
        <div className="pocket-options">
          {view==="chat" && <section>
            <h2>Conversación</h2>
            {messages.length>0 && <>
              <button onClick={()=>inChat("search")}><Charm name="search"/>Buscar mensajes</button>
              <button onClick={()=>inChat("stars")}><Charm name="star"/>Marcadas</button>
              <button onClick={()=>inChat("question")}><Charm name="up"/>Última pregunta</button>
              <button onClick={()=>leaveMenu(exportLog)}><Charm name="download"/>Exportar chat</button>
            </>}
            <button onClick={()=>inChat("drawings")}><Charm name="drawing"/>Guía ilustrada</button>
            {messages.length>0 ? (
              <button disabled={busy} onClick={()=>leaveMenu(newChat)}><Charm name="plus"/>Nuevo chat</button>
            ) : previous.length>0 && (
              <button onClick={()=>leaveMenu(()=>setMessages(previous))}><Charm name="return"/>Retomar chat</button>
            )}
            {solo&&<button onClick={()=>leaveMenu(()=>{setSolo(false);setView("sky");})}><Charm name="planet"/>Ver el cielo</button>}
          </section>}
          <section>
            <h2>Personalizar</h2>
            <button onClick={()=>leaveMenu(()=>openAppearance("nova"))}><Charm name="pet"/>Elegir Nova</button>
            <button onClick={()=>leaveMenu(()=>openAppearance("theme"))}><Charm name="flower"/>Temas</button>
            <button onClick={()=>leaveMenu(()=>openAppearance("reading"))}><Charm name="voice"/>Voz y letra</button>
            <button onClick={()=>setAppearance({...appearance,light:appearance.light==="dark"?"light":"dark"})}>
              <Charm name={appearance.light==="dark"?"sun":"rest"}/>{appearance.light==="dark"?"Modo claro":"Modo oscuro"}
            </button>
            <button aria-pressed={sound} onClick={()=>setSound(!sound)}>
              <Charm name="play"/>Sonido {sound?"activo":"apagado"}
            </button>
            <ConnectionDialog status={connection} onSaved={refreshConnection}/>
          </section>
          <section>
            <h2><label htmlFor="lens-mode">Lente interpretativa</label></h2>
            <select id="lens-mode" value={mode} onChange={event=>setMode(event.target.value as TraditionMode)}>
              {MODES.map(option=><option key={option.id} value={option.id}>{option.name}</option>)}
            </select>
            <p>{mode==="HELLENISTIC" ? lens.cusps ? "Signos enteros · regencias tradicionales" : "Sin hora verificada · lectura sin casas ni secta" :
              MODES.find(option=>option.id===mode)?.description+" · Zodíaco tropical"}</p>
          </section>
          <footer>
            <span>{connection?.configured ? modelInfo(connection.model).name + " · DeepInfra" : "IA sin conectar"}</span>
            <a href="https://github.com/pat031-prog/astropocket" target="_blank" rel="noreferrer">Código AGPL ↗</a>
          </footer>
        </div>
      </dialog>
      <main className="console-grid">
        <Soulfile
          example={example}
          name={name}
          natal={lens.chart}
          mode={mode}
          cusps={lens.cusps}
          onMode={setMode}
          profile={natalProfile}
          onSave={(nextName, chart, nextProfile) => {
            setName(nextName);
            setNatal(chart);
            setExample(false);
            setNatalProfile(nextProfile || null);
            if(JSON.stringify(natal)!==JSON.stringify(chart)||example){
              setLiveSky(null);setSky(null);
              try{for(const id of companions)localStorage.removeItem("astropocket.mission.v2."+id);}catch{}
                void import("./services/pushClient").then(m=>m.clearPersonalPush()).then(changed=>{
                  if(changed)announce("Pausé los avisos personales. Activá la nueva carta en Club → Avisos.");
                }).catch(()=>announce("Revisá Club → Avisos. Los tránsitos pueden seguir usando la carta anterior."));
              club.patch({alerts:club.book.alerts.filter(a=>a.kind!=="contact")});
              if(club.book.alerts.some(a=>a.kind==="contact"))announce("Al cambiar la carta se quitaron sus avisos de tránsitos. Revisá los eventos que ya exportaste.");
            }
            setForecast(null);
            tellNova(
              "Soulfile actualizado. Recalibré los contactos.",
              "success",
            );
          }}
          onChoose={suggest}
        />
        <section
          className="console-panel channel-panel"
          aria-label="Canal con Nova"
        >
          {!solo && messages.length>0 && (
            <div className="chat-dock">
              <button onClick={()=>openAppearance("nova")} title="Elegir compañero">
                {novaFor(design).name}<Charm name="down" size={15}/>
              </button>
              <button onClick={toggleSolo} title="También con doble clic sobre el personaje">
                <Charm name="expand" size={17}/>Sólo Nova
              </button>
            </div>
          )}
          {chosenDate && (
            <div className="chosen-sky">
              <span><Charm name="planet" size={16}/>{new Date(date).toLocaleString("es-AR",{
                day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit",hour12:false,timeZone:"Etc/GMT+3",
              })} ART</span>
              <button onClick={()=>chooseDate(null)}>Volver a hoy</button>
            </div>
          )}
          <Conversation
            shortcuts={shortcuts}
            active={view==="chat"}
            onSolo={toggleSolo}
            onMoment={instant=>{chooseDate(instant);setSolo(false);setView("sky");}}
            solo={solo}
            signal={sky?.date===date?planetSignal(novaFor(design),sky.transits):null}
            design={design}
            onSaveReading={(id)=>setMessages(current=>current.map(m=>m.id===id?{...m,saved:!m.saved}:m))}
            onRetry={()=>void send(true)}
            onOpenBirth={()=>document.querySelector<HTMLDialogElement>(".birth-dialog")?.showModal()}
            personal={natalProfile ? lens.chart : undefined}
            example={example}
            messages={messages}
            input={input}
            onInput={setInput}
            onSend={() => void send()}
            busy={busy}
            onCancel={() => pending.current?.abort()}
            onFocus={setFocused}
            onSuggest={suggest}
            stage={stage}
            onVoiceActivity={setReadingAloud}
          >
            <div className="nova-slot">
              <NovaCompanion
                openMission={()=>club.open("today")}
                missionDone={club.book.wins[design]?.includes(club.day)}
                form={growth(design,club.book.wins)}
                revealChat={revealChat}
                clubOpen={!!club.page}
                pin={club.book.pin}
                activity={activity}
                cue={cue}
                sound={sound}
                design={design}
                solo={solo}
                compact={messages.length > 0}
                liveSky={todaySky&&Math.abs(Date.parse(todaySky.date)-Date.parse(now))<=65000?todaySky:null}
                example={example}
                topic={topic}
                turn={messages.at(-1)?.id}
                now={now}
                onSuggest={suggest}
                onStyle={()=>openAppearance("reading")}
                onToggleMode={toggleSolo}
                onCollection={() => openAppearance("nova")}
              />
            </div>
          </Conversation>
        </section>
        <Chronoscope
          example={example}
          onAlarm={event=>club.open("alerts",event)}
          now={now}
          moon={sky?.moon}
          onSuggest={suggest}
          date={date}
          live={!chosenDate}
          onDate={chooseDate}
          natal={lens.chart}
          transits={sky?.transits || []}
          aspects={sky?.aspects || []}
          engine={sky?.engine}
          skyError={skyError}
          houseCusps={lens.cusps || undefined}
          forecast={forecast}
          loading={forecastBusy}
          error={forecastError}
          onForecast={(days, planets) => void explore(days, planets)}
          onAspect={askAspect}
          onEvent={askEvent}
          onHover={(label) =>
            tellNova(`${label} en el radar. Tocá el contacto para explorarlo.`)
          }
        />
      </main>
      {club.notice&&!notice&&!storageError&&<button className="console-toast club-toast" onClick={()=>club.open("alerts")}><Charm name="bell"/>{club.notice} · Ver avisos</button>}
      {(notice || storageError) && (
        <div className="console-toast" role="status">
          {notice ||
            "No se pudo guardar la sesión. Usá Menú → Exportar chat."}
        </div>
      )}
    </div></WorldContext.Provider>
  );
}
