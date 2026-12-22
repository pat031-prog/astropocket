import React, { useRef, useState } from "react";
import type { ConnectionStatus } from "../services/terminalApi";
import { connectSession, disconnectSession, getSessionModel } from "../services/session";
import { isAIModel, modelInfo, type AIModelId } from "../services/aiModels";
import ModelChoice from "./ModelChoice";

export default function ConnectionDialog({ status, onSaved }: { status: ConnectionStatus | null; onSaved: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [key, setKey] = useState("");
  const [model, setModel] = useState<AIModelId>(getSessionModel);
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return <>
    <button className="connection-button" aria-label="Conexión de IA" title="Cambiar modelo o clave de DeepInfra" onClick={() => {
      setError(""); setModel(isAIModel(status?.model) ? status.model : getSessionModel()); dialog.current?.showModal();
    }}><span className={status?.configured ? "status-dot ready" : "status-dot"} /><span className="connection-label">CONEXIÓN </span>IA</button>
    <dialog ref={dialog} className="console-dialog connection-dialog" aria-labelledby="connection-title" onClose={() => setKey("")}>
      <div className="module-heading"><span id="connection-title">CONEXIÓN / DEEPINFRA</span><button type="button" aria-label="Cerrar conexión" onClick={() => dialog.current?.close()}>×</button></div>
      <form className="dialog-content" onSubmit={async event => {
        event.preventDefault(); setBusy(true); setError("");
        try {
          const result = await connectSession(key.trim(), false, remember, model);
          setKey(""); onSaved();
          if (remember && !result.remembered) setError("La conexión está activa, pero el navegador no pudo recordarla.");
          else dialog.current?.close();
        } catch (reason) { setError(reason instanceof Error ? reason.message : "No se pudo conectar."); }
        finally { setBusy(false); }
      }}>
        <div className="connection-state"><span className="status-dot ready" />{modelInfo(status?.model || getSessionModel()).name} · DeepInfra</div>
        <p>Podés cambiar de modelo con la misma clave. Tu carta y tu conversación siguen acá. Las lecturas usan tu saldo de DeepInfra.</p>
        <ModelChoice value={model} onChange={setModel} disabled={busy} id="connection-model" />
        <label>Clave de DeepInfra<input type="password" autoComplete="off" spellCheck={false} placeholder={status?.configured ? "Dejá vacío para conservar tu clave" : "Pegá tu API key de DeepInfra"} value={key} onChange={event => setKey(event.target.value)} minLength={16} maxLength={512} required={!status?.configured} /></label>
        <label className="remember-key"><input type="checkbox" checked={remember} onChange={event => setRemember(event.target.checked)} /><span>Recordar en este navegador<small>Guardada cifrada, separada del historial.</small></span></label>
        {error && <p role="alert" className="inline-error">{error}</p>}
        <button className="primary-button" disabled={busy || (key.trim().length > 0 && key.trim().length < 16) || (!status?.configured && !key.trim())}>{busy ? "COMPROBANDO…" : "GUARDAR CONEXIÓN →"}</button>
        <button type="button" className="disconnect-button" disabled={busy} onClick={() => { dialog.current?.close(); void disconnectSession(); }}>Desconectar y olvidar la clave</button>
      </form>
    </dialog>
  </>;
}
