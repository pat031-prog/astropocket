import React, { useEffect, useState } from "react";
import { connectSession, setSessionKey } from "../services/session";
import { getConnection, type ConnectionStatus } from "../services/terminalApi";
import { restoreAppearance, THEMES } from "../services/appearance";
import NovaShell from "./NovaShell";
import NovaReceiver from "./NovaReceiver";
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
  return <div className="astropocket session-gate" data-theme={appearance.theme} data-light={appearance.light} data-calm={appearance.calm}>
    <header className="gate-brand"><span>✳</span> ASTROPOCKET <small>DEMO / PERSONAL ORBIT SYSTEM</small>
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
      }}>{appearance.light==="dark"?"☀︎":"☾"}</button>
    </header>
    <main className="gate-layout">
      <div className="gate-world">
        <NovaReceiver privateMode={typingKey} activity={busy ? "scanning" : error ? "warning" : "idle"} />
      </div>
      <form className="gate-form" onSubmit={event => {event.preventDefault(); void connect();}}>
        <span className="gate-eyebrow">✳ DEEPINFRA / TU CLAVE</span>
        <h2>Conectá con Nova.</h2>
        <p>Explorá tu carta natal y los tránsitos con el compañero y el modelo que elijas.</p>
        <ModelChoice value={model} onChange={setModel} disabled={busy} id="entry-model" />
        <label htmlFor="demo-key">Tu clave API de DeepInfra</label>
        <input id="demo-key" type="password" autoComplete="off" spellCheck={false} required={!busy} minLength={16} maxLength={512} placeholder="Pegá tu API key de DeepInfra" value={key} onFocus={()=>setTypingKey(true)} onBlur={()=>setTypingKey(false)} onChange={event => { setKey(event.target.value); setError(""); }} disabled={busy} aria-describedby="key-privacy" />
        <p className="key-privacy" id="key-privacy">La clave se usa para consultar DeepInfra y no se guarda en el servidor. Las lecturas consumen tu saldo de API.</p>
        <label className="remember-key"><input type="checkbox" checked={remember} onChange={event=>setRemember(event.target.checked)} /><span>Recordar en este navegador<small>Guardada cifrada y separada de tus conversaciones.</small></span></label>
        {error && <p className="gate-error" role="alert">{error}</p>}
        <button className="gate-connect" disabled={loading || busy || key.trim().length < 16}>{loading?"Recuperando conexión…":busy ? "Comprobando conexión…" : "Entrar a AstroPocket"}<span>↗</span></button>
        {status?.localAvailable && <button type="button" className="gate-local" disabled={busy||loading} onClick={() => void connect(true)}>Usar la conexión local de esta PC <span>↗</span></button>}
        <a className="gate-key-link" href="https://deepinfra.com/dash/keys" target="_blank" rel="noreferrer">Obtener una clave en DeepInfra ↗</a>
        <div className="gate-footnote"><span>☉ Efemérides reales</span><span>◈ Memoria en tu navegador</span></div>
      </form>
    </main>
    <footer className="gate-bottom">LAS ESTRELLAS INCLINAN. VOS DECIDÍS. <a href="https://github.com/pat031-prog/astropocket" target="_blank" rel="noreferrer">Código fuente · AGPL ↗</a></footer>
  </div>;
}
