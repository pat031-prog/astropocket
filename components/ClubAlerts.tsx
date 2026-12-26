import React,{useState} from "react";
import {changeEvent,eventKey,followEvent,isDue,leads,moonEvent,ringAt,stamp,transitEvent,type Beacon,type Marked} from "../services/club";
import {Charm} from "./Charm";
import type {ClubProps} from "./OrbitClub";
import PushPreferences from "./PushPreferences";

const choice=["Al empezar","15 min antes","1 hora antes","1 día antes"];
export default function ClubAlerts({state:c,now,forecast,sky,onObserve,example,chart}:ClubProps){
  const [lead,choose]=useState(60);
  const [status,report]=useState("");
  const ms=Math.max(Date.now(),Date.parse(now));
  const list=c.book.alerts;
  const next=[...(sky?.moon?.upcoming.map(moonEvent)||[]),...(forecast?.events||[]).map(e=>transitEvent(e,example)),...(forecast?.changes||[]).map(changeEvent)]
    .filter(e=>Date.parse(e.date)>ms&&!list.some(a=>eventKey(a)===eventKey(e))).sort((a,b)=>Date.parse(a.date)-Date.parse(b.date));
  const remove=(a:Marked)=>list.filter(m=>eventKey(m)!==eventKey(a));
  const pick=(a:Beacon)=>{
    c.setPending(a);
    choose(Date.parse(a.date)>Date.now()+3600000?60:0);
    report("");
  };
  const active=c.pending;
  const options=leads.filter(n=>!!active&&Date.parse(active.date)-n*60000>ms);
  const when=options.includes(lead)?lead:0;
  const save=(a:Beacon)=>{
    try{
      if(list.length>=300&&!list.some(m=>eventKey(m)===eventKey(a)))throw Error("Quitá un aviso antes de agregar otro.");
      c.patch({alerts:followEvent(list,a,when,Date.now())});
      c.setPending(null);
      report("Aviso guardado en este navegador.");
    }catch(err){report((err as Error).message);}
  };
  async function download(a:Marked){
    try{
      const {downloadCalendar}=await import("../services/clubCalendar");
      downloadCalendar(a);
      report("Abrí el archivo .ics en tu calendario y confirmá el aviso. El calendario usa su propio huso horario.");
    }catch{report("No se pudo descargar el calendario. Volvé a probar.");}
  }
  return <div className="club-page">
    {!active&&<PushPreferences chart={chart} state={c} example={example} onObserve={onObserve}/>}
    <div className="club-line"><h3>Mi agenda</h3><small>Hora de Argentina</small></div>
    <p className="club-info">Los eventos que agendás acá se recuerdan al abrir la app. Para avisos a una hora exacta, exportalos al calendario.</p>
    {active&&<section className="alert-editor">
      <strong>{active.title}{active.example?" · Ejemplo":""}</strong><time>{stamp(active.date)}</time>
      {options.length>0?<><label>Cuándo avisar<select value={when} onChange={e=>choose(Number(e.target.value))}>
        {options.map(n=><option key={n} value={n}>{choice[leads.indexOf(n)]}</option>)}
      </select></label>
      <div className="club-line"><button className="club-primary" onClick={()=>save(active)}><Charm name="bell"/>Guardar aviso</button>
        <button onClick={()=>c.setPending(null)}>Cancelar</button></div></>:<button onClick={()=>c.setPending(null)}>Este evento ya pasó · Volver</button>}
    </section>}
    {status&&<p className="club-notice" role="status">{status}</p>}
    {!active&&list.map(a=><article key={eventKey(a)} className="alert-item" data-due={isDue(a,ms)}>
      <div><small>{isDue(a,ms)?"Aviso pendiente":ringAt(a)>ms?"Aviso · "+stamp(new Date(ringAt(a)).toISOString()):"Aviso leído"}</small>
      <h4>{a.title}{a.example?" · Ejemplo":""}</h4>
      <time>{stamp(a.date)}</time></div>
      <div className="alert-actions">
        <button onClick={()=>{if(isDue(a,ms))c.patch({alerts:list.map(m=>m===a?{...m,seen:true}:m)});onObserve(a);}}>Ver cielo</button>
        {Date.parse(a.date)>ms&&<button onClick={()=>void download(a)}><Charm name="download" size={16}/>Calendario</button>}
        {isDue(a,ms)&&<button onClick={()=>c.patch({alerts:list.map(m=>m===a?{...m,seen:true}:m)})}>Leído</button>}
        <button aria-label={"Quitar aviso "+a.title} onClick={()=>{report("Aviso local quitado. Si lo importaste, podés quitarlo también de tu calendario.");c.patch({alerts:remove(a)});}}>Quitar</button>
      </div>
    </article>)}
    {!active&&<><h4>Próximos eventos</h4>
      <small>Elegí una fase lunar o un contacto de tu última búsqueda en Cielo → Ventana.</small>
      {next.length?next.map(a=><button key={eventKey(a)} className="upcoming" onClick={e=>{pick(a);e.currentTarget.closest(".club-scroll")?.scrollTo(0,0);}}>
        <Charm name={a.kind==="moon"?"rest":"planet"} size={21}/><span><strong>{a.title}{a.example?" · Ejemplo":""}</strong><time>{stamp(a.date)}</time></span><Charm name="plus" size={18}/>
      </button>):<small>Sin eventos nuevos para agendar.</small>}
    </>}
  </div>;
}
