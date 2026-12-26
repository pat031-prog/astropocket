import React,{useEffect,useRef,useState} from "react";
import {profiles} from "../services/personality";
import {clubLink,comparePasses,decodePass,encodePass,ideas,inner,sharedSky,pairedEvents,stamp,type Beacon,type Pass} from "../services/club";
import {requestForecast} from "../services/terminalApi";
import {aspectName,planetName} from "../services/astroDisplay";
import {Charm} from "./Charm";
import {Medal} from "./ClubArt";
import type {ClubProps} from "./OrbitClub";

function Passport({own}:{own:Pass}){
  const qr=useRef<HTMLCanvasElement>(null);
  const [msg,report]=useState("");
  const url=clubLink(own.code,window.location.href);
  useEffect(()=>{
    let current=true;
    void import("qr-creator").then(({default:QrCreator})=>{
      if(!current||!qr.current)return;
      QrCreator.render({text:url,ecLevel:"M",size:300,quiet:4,fill:"#211a44",background:"#ffffff",radius:.15},qr.current);
    }).catch(()=>{if(current)report("No se pudo mostrar el QR. Podés usar el enlace.");});
    return ()=>{current=false;};
  },[url]);
  return <div className="club-pass">
    <canvas width={300} height={300} ref={qr} aria-label="Código QR de mi pase" role="img"/>
    <div><h4>Tu pase · {profiles[own.design].name}</h4>
    <p>{inner.map(k=>k+" en "+own.chart[k].sign+" "+own.chart[k].deg.toFixed(1)+"°").join(" · ")}</p>
    <code>{own.code}</code></div>
    <small>Quien reciba el enlace podrá leer estas cinco posiciones aproximadas y ver tu personaje. Podrían servir para inferir tu fecha de nacimiento. Compartilo sólo con alguien de confianza.</small>
    <button className="club-primary" onClick={async()=>{
      try{await navigator.clipboard.writeText(url);report("Enlace copiado. La otra persona tiene que aceptar tu pase.");}
      catch{report("Copiá el código de arriba y pasalo por mensaje.");}
    }}><Charm name="copy" size={16}/>Copiar enlace</button>
    {typeof navigator.share==="function"&&<button onClick={()=>void navigator.share({url,title:"Mi pase de AstroPocket"}).catch(()=>{})}>Compartir pase</button>}
    {msg&&<small role="status">{msg}</small>}
  </div>;
}
function PairDates({other,chart,example,state:c}:Pick<ClubProps,"chart"|"example"|"state">&{other:Pass}){
  const controller=useRef<AbortController|null>(null);
  const [events,setEvents]=useState<Beacon[]|null>(null);
  const [busy,wait]=useState(false);
  const [error,report]=useState("");
  useEffect(()=>()=>controller.current?.abort(),[]);
  async function search(){
    const request=new AbortController();
    controller.current=request;
    report("");wait(true);
    try{
      const ms=Date.now();
      const result=await requestForecast(Object.fromEntries(inner.map(k=>[k,chart[k]])),new Date(ms).toISOString(),
        new Date(ms+30*86400000).toISOString(),["Sun","Moon","Mercury","Venus","Mars"],request.signal);
      if(!request.signal.aborted)setEvents(pairedEvents(result.events,other,example).slice(0,3));
    }catch{if(!request.signal.aborted)report("No se pudo consultar el cielo. Volvé a probar.");}
    finally{if(!request.signal.aborted)wait(false);}
  }
  return <section className="pair-dates">
    <h4>Próximos encuentros</h4>
    <small>En los próximos 30 días buscamos un tránsito exacto a tu carta que también toque el pase de la otra persona con hasta 2° de orbe. Usamos Sol, Luna, Mercurio, Venus y Marte.</small>
    {events===null?<button type="button" disabled={busy} onClick={()=>void search()}><Charm name="planet"/>{busy?"Calculando…":"Buscar fechas en común"}</button>:
     events.length?events.map(e=><button className="upcoming" key={e.date} onClick={()=>c.open("alerts",e)}>
       <span>{e.title}<time>{stamp(e.date)}{e.example?" · Ejemplo":""}</time></span><Charm name="bell"/>
     </button>):<p>Sin encuentros en este intervalo.</p>}
    {error&&<small role="alert">{error}</small>}
  </section>;
}
export default function ClubFriends({state:c,chart,design,example,sky,onAsk}:ClubProps){
  const list=c.book.friends;
  const [selected,select]=useState(list[0]?.code);
  const [share,showPass]=useState(false);
  const [invitation,load]=useState(c.incoming);
  useEffect(()=>{if(c.incoming)load(c.incoming);},[c.incoming]);
  const [nickname,setName]=useState("");
  const [confirm,askRemove]=useState(false);
  const [index,pick]=useState(0);
  const [error,report]=useState("");
  const candidate=decodePass(invitation);
  const own=decodePass(encodePass(chart,design,example)||"");
  const self=candidate&&own&&candidate.code.slice(4)===own.code.slice(4)&&candidate.example===own.example;
  const friend=list.find(f=>f.code===selected);
  const other=friend&&decodePass(friend.code);
  const matches=own&&other?comparePasses(own,other):[];
  const match=matches[index]||matches[0];
  const joint=own&&other&&sharedSky(own,other,sky);
  function choose(code:string){select(code);pick(0);askRemove(false);}
  return <div className="club-page">
    <div className="club-line"><h3>Enlazar cartas</h3>
      {own&&<button onClick={()=>showPass(!share)} aria-expanded={share}><Charm name="qr"/> {share?"Ocultar":"Mi pase"}</button>}
    </div>
    {example&&<p className="club-info">Usás la carta de ejemplo. Creá tu carta para comparar tus posiciones personales.</p>}
    {!own&&<p>Tu carta necesita Sol, Luna, Mercurio, Venus y Marte para comparar.</p>}
    {own&&share&&<Passport own={own}/>}
    <form className="club-connect" onSubmit={e=>{
      e.preventDefault();
      if(!candidate||!own)return;
      if(self){report("Coincide con tus cinco posiciones. Probá el pase de otra persona.");return;}
      const exists=list.find(f=>f.code.slice(4)===candidate.code.slice(4));
      if(exists){choose(exists.code);load("");c.dismissInvite();report("Ya está en tus vínculos.");return;}
      if(list.length>=20){report("Hay 20 vínculos guardados. Quitá uno para añadir otro.");return;}
      c.patch({friends:[{code:candidate.code,alias:nickname.trim()||profiles[candidate.design].name},...list]});
      choose(candidate.code);setName("");load("");report("");c.dismissInvite();
    }}>
      <label>Recibí un pase
        <input type="text" placeholder="Pegá un enlace o código" autoCapitalize="none" spellCheck={false} autoComplete="off" maxLength={500} value={invitation} onChange={e=>{load(e.target.value);report("");}}/>
      </label>
      {!invitation&&<small>Pedile a alguien que abra «Mi pase» y te comparta el enlace. Cada uno elige a quién guardar en su navegador.</small>}
      {!!invitation&&!candidate&&<small role="alert">El código está incompleto o no es válido.</small>}
      {candidate&&<><div className="friend-preview"><Medal design={candidate.design}/><div>
        <strong>{profiles[candidate.design].name}{candidate.example?" · Carta de ejemplo":""}</strong>
        <small>Sol en {candidate.chart.Sol.sign} · Luna en {candidate.chart.Luna.sign}</small>
      </div></div>
      <label>Alias local<input value={nickname} onChange={e=>setName(e.target.value)} placeholder="¿Cómo lo vas a llamar?" maxLength={28}/></label>
      <button disabled={!own} className="club-primary" type="submit">Aceptar y comparar</button>
      <button type="button" onClick={()=>{load("");report("");c.dismissInvite();}}>Descartar</button></>}
      {error&&<small role="alert">{error}</small>}
    </form>
    {list.length>0&&<div className="club-friends">{list.map(f=><button key={f.code} aria-pressed={friend===f} onClick={()=>choose(f.code)}>{f.alias}</button>)}</div>}
    {friend&&other&&own&&<article className="club-comparison">
      <div className="club-line"><h4>Vos y {friend.alias}</h4><button onClick={()=>askRemove(!confirm)}>{confirm?"Cancelar":"Quitar"}</button></div>
      {confirm&&<button onClick={()=>{const rest=list.filter(f=>f!==friend);c.patch({friends:rest});choose(rest[0]?.code);}}>Confirmar que quiero quitar este pase</button>}
      {other.example&&<small>El pase recibido es de ejemplo.</small>}
      <div className="friend-sky"><Medal design={own.design}/><Charm name="link" size={34}/><Medal design={other.design}/></div>
      <small>Sinastría parcial · Cinco posiciones redondeadas a 0,1° · Orbe máximo de 4°</small>
      <PairDates key={other.code} other={other} chart={chart} state={c} example={example}/>
      {matches.length?<div className="pair-options">{matches.map((a,i)=><button key={i} aria-pressed={a===match} onClick={()=>pick(i)}>
        <span>Tu {a.transitingPlanet} · su {a.natalPlanet}</span><b>{aspectName(a.type)} · {a.orb.toFixed(1)}°</b>
      </button>)}</div>:<p>Sin contactos mayores dentro de este orbe. Esto no mide la calidad del vínculo.</p>}
      {match&&<p>{ideas[match.type]}</p>}
      {joint&&<p><b>Hoy en común</b> · {planetName(joint.a.transitingPlanet)} forma {aspectName(joint.a.type).toLowerCase()} a tu {joint.a.natalPlanet} y {aspectName(joint.b.type).toLowerCase()} a su {joint.b.natalPlanet}. Orbes de hasta 2°.</p>}
      {match&&<button className="club-primary" onClick={()=>onAsk("En una sinastría parcial de cinco planetas apareció mi "+match.transitingPlanet+" en "+aspectName(match.type).toLowerCase()+" al "+match.natalPlanet+" de otra persona (orbe aproximado "+match.orb.toFixed(1)+"°). "+(other.example?"El otro pase es de ejemplo. ":"")+"Interpretá sólo ese contacto como símbolo, sin asumir qué siente nadie. Dame un ejemplo y una pregunta para conversar.")}>Preparar pregunta para {profiles[design].name}</button>}
    </article>}
  </div>;
}
