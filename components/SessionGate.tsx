import {Charm} from "./Charm";
import React, { useEffect, useState } from "react";
import { connectSession, setSessionKey } from "../services/session";
import { getConnection, type ConnectionStatus } from "../services/terminalApi";
import { restoreAppearance, THEMES } from "../services/appearance";
import NovaShell from "./NovaShell";
import NovaReceiver from "./NovaReceiver";
import { OrbitMark, World, WorldContext } from "./World";
import {daylight} from "../services/livingSky";
import { recallConnection } from "../services/credentialVault";
import ModelChoice from "./ModelChoice";
import { DEFAULT_MODEL, isAIModel, type AIModelId } from "../services/aiModels";

export default function SessionGate({ children }: { children: React.ReactNode }) {
  const [connected, setConnected] = useState(false);
  const [status, setStatus] = useState<ConnectionStatus | null>(null);
  const [key, setKey] = useState("");
  const [model, setModel] = useState<AIModelId>(DEFAULT_MODEL);
  const [busy, setBusy] = useState(false);
  const [typingKey, setTypingKey] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [remember, setRemember] = useState(true);
  const [notice, setNotice] = useState("");
  const [appearance, setAppearance] = useState(restoreAppearance);
  const [clock,setClock]=useState(()=>daylight(new Date()));
  useEffect(()=>{
    if(connected)return;
    const update=()=>{if(!document.hidden)setClock(daylight(new Date()));};
    update();
    const timer=setInterval(update,60000);
    document.addEventListener("visibilitychange",update);
    return ()=>{clearInterval(timer);document.removeEventListener("visibilitychange",update);};
  },[connected]);
  useEffect(() => {
    let mounted=true;
    void (async()=>{
      try {
        const state=await getConnection();
        if(!mounted)return;
        setStatus(state);
        const saved=await recallConnection().catch(()=>null);
        if(!saved || (saved.kind==="local"&&!state.localAvailable))return;
        const restoredModel = isAIModel(saved.model) ? saved.model : DEFAULT_MODEL;
        await connectSession(saved.kind==="key"?saved.key:"",saved.kind==="local",true,restoredModel);
        if(mounted)setModel(restoredModel);
        if(mounted)setConnected(true);
      } catch { if(mounted)setError("No pudimos recuperar la conexión. Podés conectar tu clave otra vez."); }
      finally {if(mounted)setLoading(false);}
    })();
    const close = () => { setSessionKey(""); setConnected(false); setTypingKey(false); setAppearance(restoreAppearance()); setKey(""); setError(""); };
    window.addEventListener("astropocket:disconnect", close);
    return () => {mounted=false;window.removeEventListener("astropocket:disconnect", close);};
  }, []);
  async function connect(local = false) {
    setBusy(true); setError("");
    try { const result=await connectSession(local ? "" : key.trim(), local,remember,model); if(remember&&!result.remembered)setNotice("Conectado. Este navegador no pudo recordar la clave; seguirá activa durante esta sesión.");setKey(""); setConnected(true); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "No se pudo conectar."); }
    finally { setBusy(false); }
  }
  if (connected) return <>{children}{notice&&<div className="console-toast" role="status">{notice}</div>}</>;
  if (loading) return <div className="astropocket gate-loading" data-light={appearance.light} data-theme={appearance.theme}><span className="nova-robot"><NovaShell /></span><p>Retomando la señal…</p></div>;
  return <WorldContext.Provider value={{...appearance,clock}}><div className="astropocket session-gate" data-theme={appearance.theme} data-light={appearance.light} data-calm={appearance.calm}>
    <World backdrop/>
    <header className="gate-brand"><span><OrbitMark/></span> ASTROPOCKET <small>DEMO / AP—09</small>
      <select aria-label="Tema de la consola" value={appearance.theme} onChange={event=>{
        const theme=THEMES.find(t=>t.id===event.target.value);
        if (!theme) return;
        const next={...appearance,theme:theme.id};
        setAppearance(next);
        try {localStorage.setItem("astropocket.appearance.v1",JSON.stringify(next));} catch { /* Storage is optional. */ }
      }}>{THEMES.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select>
      <button className="light-switch" aria-label={appearance.light==="dark"?"Usar modo claro":"Usar modo oscuro"} onClick={()=>{
        const next={...appearance,light:appearance.light==="dark"?"light" as const:"dark" as const};
        setAppearance(next);
        try{localStorage.setItem("astropocket.appearance.v1",JSON.stringify(next));}catch{}
      }}><Charm name={appearance.light==="dark"?"sun":"rest"}/></button>
    </header>
    <main className="gate-layout">
      <div className="gate-world">
        <NovaReceiver privateMode={typingKey} activity={busy ? "scanning" : error ? "warning" : "idle"} />
      </div>
      <form className="gate-form" onSubmit={event => {event.preventDefault(); void connect();}}>
        <span className="gate-eyebrow"><i/> CONEXIÓN / DEEPINFRA <b aria-hidden="true"/></span>
        <h2>Abrí tu consola</h2>
        <p>Creá tu carta natal y charlá sobre tus tránsitos con el compañero que elijas.</p>
        <ModelChoice value={model} onChange={setModel} disabled={busy} id="entry-model" />
        <div className="key-line"><label htmlFor="demo-key">Clave API de DeepInfra</label>
          <a className="gate-key-link" href="https://deepinfra.com/dash/keys" target="_blank" rel="noreferrer">Obtener clave ↗</a></div>
        <input id="demo-key" type="password" autoComplete="off" spellCheck={false} required={!busy} minLength={16} maxLength={512} placeholder="Pegá tu clave acá" value={key} onFocus={()=>setTypingKey(true)} onBlur={()=>setTypingKey(false)} onChange={event => { setKey(event.target.value); setError(""); }} disabled={busy} aria-describedby="key-privacy" />
        <p className="key-privacy" id="key-privacy">Las lecturas usan tu saldo de DeepInfra. El servidor no guarda tu clave.</p>
        <label className="remember-key"><input type="checkbox" checked={remember} onChange={event=>setRemember(event.target.checked)} /><span>Recordar mi clave cifrada en este navegador</span></label>
        {error && <p className="gate-error" role="alert">{error}</p>}
        <button className="gate-connect" disabled={loading || busy || key.trim().length < 16}>{loading?"Recuperando conexión…":busy ? "Comprobando conexión…" : "Entrar a AstroPocket"}<span>↗</span></button>
        {status?.localAvailable && <button type="button" className="gate-local" disabled={busy||loading} onClick={() => void connect(true)}>Usar la conexión local de esta PC <span>↗</span></button>}
      </form>
    </main>
    <footer className="gate-bottom">LAS ESTRELLAS INCLINAN. VOS DECIDÍS. <a href="https://github.com/pat031-prog/astropocket" target="_blank" rel="noreferrer">Código fuente · AGPL ↗</a></footer>
  </div></WorldContext.Provider>;
}
