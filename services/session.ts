import { forgetConnection, rememberConnection } from "./credentialVault";
import { DEFAULT_MODEL, isAIModel, type AIModelId } from "./aiModels";
// Runtime requests use memory. Optional persistence is encrypted in a separate IndexedDB vault.
let apiKey = "";
let selectedModel: AIModelId = DEFAULT_MODEL;
export const sessionHeaders = (): Record<string,string> => ({...(apiKey ? { "x-astropocket-key": apiKey } : {}), "x-astropocket-model": selectedModel});
export const getSessionModel = () => selectedModel;
export function setSessionKey(value: string) { apiKey = value; }
export async function disconnectSession() { apiKey = ""; await forgetConnection().catch(()=>{}); window.dispatchEvent(new Event("astropocket:disconnect")); }
export async function connectSession(key: string, useLocal = false, remember = true, model: AIModelId = selectedModel) {
  const candidate = key || (!useLocal ? apiKey : "");
  const response = await fetch("/api/session", {
    method: "POST", headers: { "Content-Type":"application/json", ...(candidate ? {"x-astropocket-key":candidate} : {}), "x-astropocket-model":model },
    body: JSON.stringify({ useLocal }),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "No pudimos abrir la conexión.");
  setSessionKey(candidate);
  selectedModel = isAIModel(result.model) ? result.model : model;
  let remembered = false;
  try {
    if(remember) {await rememberConnection(useLocal?{kind:"local",model:selectedModel}:{kind:"key",key:candidate,model:selectedModel});remembered=true;}
    else await forgetConnection();
  } catch { /* The connection remains active in memory when storage is unavailable. */ }
  return {...result,remembered};
}
