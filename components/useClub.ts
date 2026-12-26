import {useCallback,useEffect,useRef,useState} from "react";
import {artDay} from "../services/personality";
import {readBook,defaultBook,isDue,eventKey,ringAt,type Beacon,type ClubBook} from "../services/club";
export type Page="today"|"friends"|"alerts";
const store="astropocket.club.v1";
export default function useClub(now:string){
  const [book,setBook]=useState(()=>{try{return readBook(localStorage.getItem(store));}catch{return defaultBook();}});
  const [page,setPage]=useState<Page|null>(null);
  const [incoming,invite]=useState("");
  const [pending,setPending]=useState<Beacon|null>(null);
  const [notice,setNotice]=useState("");
  const [volatile,setVolatile]=useState(false);
  const played=useRef(new Set<string>());
  const day=artDay(now);
  const [instant,setInstant]=useState(()=>Date.now());
  const due=book.alerts.filter(a=>isDue(a,Math.max(instant,Date.parse(now))));
  useEffect(()=>{
    const ms=Date.now();
    const next=book.alerts.filter(a=>!a.seen).map(ringAt).filter(t=>t>ms);
    if(!next.length)return;
    const timer=setTimeout(()=>setInstant(Date.now()),Math.min(2147483647,Math.min(...next)-ms+15));
    return ()=>clearTimeout(timer);
  },[book,instant,now]);
  const patch=useCallback((change:Partial<ClubBook>)=>setBook(prev=>({...prev,...change})),[]);
  const open=useCallback((p:Page,event?:Beacon)=>{
    setNotice("");
    setPending(event||null);
    setPage(p);
    if(p==="today")patch({opened:day});
  },[day,patch]);
  const close=()=>{setPage(null);setPending(null);invite("");};
  useEffect(()=>{
    const load=()=>{
      const hash=location.hash;
      if(hash==="#avisos")open("alerts");
      else if(hash==="#mision")open("today");
      else if(hash.startsWith("#orbita=")){invite(hash.slice(8,88));open("friends");}
      else return;
      history.replaceState(history.state,"",location.pathname+location.search);
    };
    load();
    window.addEventListener("hashchange",load);
    return ()=>window.removeEventListener("hashchange",load);
  },[open]);
  useEffect(()=>{
    try{localStorage.setItem(store,JSON.stringify(book));setVolatile(false);}catch{setVolatile(true);}
  },[book]);
  useEffect(()=>{
    if(document.hidden)return;
    const fresh=due.filter(a=>!played.current.has(eventKey(a)));
    if(!fresh.length)return;
    fresh.forEach(a=>played.current.add(eventKey(a)));
    if(!page)setNotice(fresh.length===1?fresh[0].title:fresh.length+" avisos en el Club orbital");
  },[book,now,page,instant]);
  useEffect(()=>{
    if(!notice)return;
    const timer=setTimeout(()=>setNotice(""),12000);
    return ()=>clearTimeout(timer);
  },[notice]);
  return {book,patch,page,open,close,incoming,dismissInvite:()=>invite(""),pending,setPending,notice,volatile,due,day};
}
export type ClubState=ReturnType<typeof useClub>;
