import React,{useEffect,useState} from "react";
import {lightsFor,requestPush} from "../services/pushClient";
import {stamp,type Beacon} from "../services/club";
import type {ClubProps} from "./OrbitClub";
import {Charm} from "./Charm";
type Setup={reg:ServiceWorkerRegistration;key:string};
export default function PushPreferences({chart,example,state:c,onObserve}:Pick<ClubProps,"chart"|"example"|"state"|"onObserve">){
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
  const install=ios&&!matchMedia("(display-mode: standalone)").matches&&!(navigator as Navigator&{standalone?:boolean}).standalone;
  const capable=window.isSecureContext&&"Notification" in window&&"serviceWorker" in navigator&&"PushManager" in window;
  const [setup,setSetup]=useState<Setup>();
  const [active,setActive]=useState(false);
  const [status,report]=useState("");
  const [busy,setBusy]=useState(false);
  const [mission,setMission]=useState(true);
  const [transits,setTransits]=useState(true);
  const [personal,setPersonal]=useState(false);
  const [change,setChange]=useState(false);
  const [focus,setFocus]=useState<Beacon>();
  const [attempt,retry]=useState(0);
  const lights=example?undefined:lightsFor(chart);
  const denied=capable&&Notification.permission==="denied";
  useEffect(()=>{
    if(install||!capable)return;
    let gone=false;
    void (async()=>{
      const cfg=await requestPush("config");
      if(!cfg.ready)throw Error("Los avisos se activan desde la versión publicada en Vercel.");
      await navigator.serviceWorker.register("/sw.js",{scope:"/",updateViaCache:"none"});
      const reg=await navigator.serviceWorker.ready;
      const sub=await reg.pushManager.getSubscription();
      const info=sub&&await requestPush("status",sub);
      if(gone)return;
      setSetup({reg,key:cfg.publicKey});
      if(info?.active){
        setMission(info.mission);setTransits(info.transits);
        setFocus(info.focus);setPersonal(info.personal);setActive(true);
      }
    })().catch(e=>{if(!gone)report(e.message?.startsWith("Los avisos")?e.message:"No pudimos conectar con los avisos. Revisá la conexión.");});
    return ()=>{gone=true;};
  },[attempt,install,capable]);
  async function act(action:"subscribe"|"test"|"remove"){
    if(!setup||busy)return;
    setBusy(true);report("");
    try{
      // iOS requires calling requestPermission directly from this tap.
      if(action==="subscribe"&&Notification.permission!=="granted"){
        if(await Notification.requestPermission()!=="granted"){
          report("Para recibir avisos, permití las notificaciones de AstroPocket.");return;
        }
      }
      const manager=setup.reg.pushManager;
      let sub=await manager.getSubscription();
      if(action==="remove"){
        if(sub){
          await requestPush("remove",sub);
          await sub.unsubscribe();
        }
        setActive(false);setPersonal(false);setChange(false);setFocus(undefined);
        report("Avisos desactivados. Se eliminó la suscripción del servidor.");return;
      }
      if(!sub){
        if(action==="test"){setActive(false);report("Volvé a activar los avisos en este dispositivo.");return;}
        const raw=atob(setup.key.replace(/-/g,"+").replace(/_/g,"/")+"=");
        sub=await manager.subscribe({userVisibleOnly:true,applicationServerKey:Uint8Array.from(raw,x=>x.charCodeAt(0))});
      }
      await requestPush(action,sub,action==="subscribe"?{mission,transits,lights:transits&&personal?lights:undefined}:undefined);
      report(action==="test"||!active?"Prueba enviada. Revisá las notificaciones del dispositivo.":"Preferencias guardadas.");
      if(action==="subscribe"){setActive(true);setChange(false);setFocus(undefined);}
    }catch(error){
      const msg=(error as Error).message;
      report(error instanceof DOMException||error instanceof TypeError?"No se pudo conectar. Revisá el permiso y la conexión e intentá de nuevo.":msg);
    }finally{setBusy(false);}
  }
  return <>
    {focus&&<section className="alert-editor">
      <small>Último aviso de Nova</small><h4>{focus.title}</h4><time>{stamp(focus.date)}</time>
      <button className="club-primary" onClick={()=>onObserve(focus)}>Ver ese momento en Cielo</button>
      <button onClick={()=>c.open("today")}>Ir a la misión de hoy</button>
    </section>}
    <section className="push-box">
      <div className="club-line"><h3>Avisos de Nova</h3><span>{active&&!denied?"Activos":"Con la app cerrada"}</span></div>
      {install?<><strong>Instalá AstroPocket en el iPhone</strong>
        <ol><li>Abrí esta página en Safari y tocá Compartir.</li>
        <li>Elegí «Agregar a inicio» y confirmá. Si aparece «Abrir como app web», dejalo activo.</li>
        <li>Abrí el nuevo ícono y entrá a Lecturas → Avisos. Tocá «Activar avisos» y permití las notificaciones.</li></ol>
        <small>Requiere iOS 16.4 o posterior. La app instalada puede pedirte la clave y la carta de nuevo.</small></>:
      !capable?<p>Este navegador no admite avisos push. En iPhone usá iOS 16.4 o posterior y abrí la app desde Inicio.</p>:
      <>
        <p>Un resumen entre las 9 y las 10 de Argentina. Elegí qué querés recibir en este dispositivo.</p>
        {denied&&<p role="alert">Permiso bloqueado. Habilitá AstroPocket en Ajustes → Notificaciones y volvé a abrir la app.</p>}
        {setup?<><fieldset disabled={busy||denied} onChange={()=>setChange(true)}>
          <label><input type="checkbox" checked={mission} onChange={e=>setMission(e.target.checked)}/><span>Misión del día<small>Una aventura nueva con el guía de hoy.</small></span></label>
          <label><input type="checkbox" checked={transits} onChange={e=>{setTransits(e.target.checked);if(!e.target.checked)setPersonal(false);}}/><span>Tránsitos importantes<small>Luna nueva o llena, cambios de signo y de dirección. Solo si hay un evento.</small></span></label>
          {transits&&(lights?<label><input type="checkbox" checked={personal} onChange={e=>setPersonal(e.target.checked)}/><span>Incluir mi Sol y mi Luna<small>Priorizar contactos exactos de Marte a Plutón. Se guardan esas dos posiciones natales.</small></span></label>:<small>Creá tu carta para recibir además contactos personales.</small>)}
        </fieldset>
        <small>Se guarda la suscripción en un almacén privado. Los avisos no usan tu clave de IA ni tus chats. Al desactivar se borra el registro del servidor.</small>
        {(!active||change)&&<button className="club-primary" disabled={busy||denied||(!mission&&!transits)} onClick={()=>void act("subscribe")}><Charm name="bell" size={17}/>{active?"Guardar cambios":"Activar avisos"}</button>}
        {active&&<div className="push-actions"><button disabled={busy||denied} onClick={()=>void act("test")}>Enviar prueba</button><button disabled={busy} onClick={()=>void act("remove")}>Desactivar</button></div>}
        </>:status?<button onClick={()=>{report("");retry(n=>n+1);}}>Reintentar</button>:<small>Conectando…</small>}
        {(busy||status)&&<p className="club-notice" role="status">{busy?"Conectando…":status}</p>}
      </>}
    </section>
  </>;
}
