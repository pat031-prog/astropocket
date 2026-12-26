import type {IncomingMessage} from "node:http";
import {createHash,ECDH,timingSafeEqual} from "node:crypto";
import {get,put,list,del} from "@vercel/blob";
import {sendNotification} from "web-push";
import {z} from "zod";
import {searchTransits,snapshot} from "./ephemeris.js";
import {dailyMission,moonEvent,changeEvent,transitEvent,type Beacon} from "../services/club.js";
import {adventures} from "../services/expedition.js";
import {SIGNS} from "../services/astroDisplay.js";

const prefix="nova/v1/";
const point=z.number().min(0).lt(360);
const allowed=/^https:\/\/(?:web\.push\.apple\.com\/|fcm\.googleapis\.com\/(?:fcm\/send|wp)\/|updates\.push\.services\.mozilla\.com\/wpush\/v[12]\/|[a-z0-9-]+\.notify\.windows\.com\/)[a-zA-Z0-9_=.:/?%&+-]{12,1800}$/;
const subscription=z.object({
  endpoint:z.string().max(2048).regex(allowed),
  keys:z.object({
    auth:z.string().regex(/^[\w-]{22}$/),
    p256dh:z.string().regex(/^[\w-]{87}$/).refine(v=>{
      try{
        const bytes=Buffer.from(v,"base64url");
        return bytes.length===65&&bytes[0]===4&&!!ECDH.convertKey(bytes,"prime256v1");
      }catch{return false;}
    })
  })
});
const settings=z.object({mission:z.boolean(),transits:z.boolean(),lights:z.tuple([point,point]).optional()}).strict()
  .refine(p=>(p.mission||p.transits)&&(!p.lights||p.transits));
export const registration=z.object({subscription,settings}).strict();
type Prefs=z.infer<typeof settings>;
type Entry=z.infer<typeof registration>&{day?:string;focus?:Beacon};
type Message={title:string;body:string;target:"avisos"|"mision";tag:string};
const id=(s:Entry["subscription"])=>prefix+createHash("sha256").update([s.endpoint,s.keys.auth,s.keys.p256dh].join("|")).digest("hex")+".json";
const placement=(lon:number)=>({sign:SIGNS[Math.floor(lon/30)],deg:lon%30});
const outer=["Mars","Jupiter","Saturn","Uranus","Neptune","Pluto"];
const clock=(date:string)=>new Date(date).toLocaleString("es-AR",{timeZone:"Etc/GMT+3",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit",hour12:false});
export async function dailySky(instant:Date){
  // Anchor at 09:00 ART every day so delayed cron runs never skip an interval.
  const from=instant.toISOString().slice(0,10)+"T12:00:00.000Z";
  const to=new Date(Date.parse(from)+86400000).toISOString();
  const sky=await snapshot(from,{});
  const mission=dailyMission(from,sky,true);
  const lunar=sky.moon.upcoming.find(e=>e.date<to&&(e.angle===0||e.angle===180));
  const general=(await searchTransits({},from,to,["Sun","Mercury","Venus",...outer])).changes
    .filter(e=>e.date<to).sort((a,b)=>Number(b.kind==="station")-Number(a.kind==="station"));
  const global=lunar?moonEvent(lunar):general[0]?changeEvent(general[0]):undefined;
  return {from,to,mission,global};
}
export async function digest(sky:Awaited<ReturnType<typeof dailySky>>,prefs:Prefs){
  const {from,to,mission,global}=sky;
  let focus=prefs.transits?global:undefined;
  if(prefs.transits&&prefs.lights){
    const [sol,luna]=prefs.lights;
    const contacts=await searchTransits({Sol:placement(sol),Luna:placement(luna)},from,to,outer);
    const rank=(p:string)=>outer.indexOf(p);
    const best=contacts.events.filter(e=>e.date<to&&e.type!=="Sextile")
      .sort((a,b)=>rank(b.transitingPlanet)-rank(a.transitingPlanet))[0];
    if(best)focus=transitEvent(best);
  }
  if(!prefs.mission&&!focus)return;
  const message:Message={
    title:focus?"Nova · Cielo de las próximas 24 h":"Nova · Misión de hoy",
    body:[focus&&focus.title+" · "+clock(focus.date)+" ART",prefs.mission&&"Jugá con "+mission.guide.name+" · "+adventures[mission.design].title].filter(Boolean).join("\n"),
    target:focus?"avisos":"mision",tag:"nova-"+mission.day,
  };
  return {message,focus};
}
async function read(path:string){
  const res=await get(path,{access:"private",useCache:false});
  if(!res||res.statusCode!==200)return;
  const obj=await new Response(res.stream).json();
  return {entry:{...registration.parse({subscription:obj.subscription,settings:obj.settings}),day:obj.day,focus:obj.focus} as Entry,etag:res.blob.etag};
}
async function save(path:string,value:Entry,etag?:string){
  await put(path,JSON.stringify(value),{access:"private",contentType:"application/json",allowOverwrite:true,addRandomSuffix:false,...(etag?{ifMatch:etag}:{})});
}
const keys=()=>({subject:"https://astropocket-nu.vercel.app",publicKey:process.env.PUSH_VAPID_PUBLIC?.trim()||"",privateKey:process.env.PUSH_VAPID_PRIVATE?.trim()||""});
async function deliver(sub:Entry["subscription"],msg:Message){
  try{
    await sendNotification(sub,JSON.stringify(msg),{TTL:msg.tag==="nova-test"?300:43200,topic:msg.tag,timeout:9000,vapidDetails:keys()});
    return true;
  }catch(error){
    if([404,410].includes((error as {statusCode?:number}).statusCode||0))return false;
    throw Error("No se aceptó el aviso.");
  }
}
const adapter={read,save,deliver,remove:(path:string,etag:string)=>del(path,{ifMatch:etag})};
export async function sendDay(path:string,sky:Awaited<ReturnType<typeof dailySky>>,io=adapter){
  const record=await io.read(path);
  if(!record||record.entry.day===sky.mission.day)return "skipped";
  const {entry,etag}=record;
  const next=await digest(sky,entry.settings);
  if(!next)return "skipped";
  // Conditional write claims this day before sending. Never resurrect a removed device.
  await io.save(path,{...entry,day:sky.mission.day,focus:next.focus},etag);
  const current=await io.read(path);
  if(!current||current.entry.day!==sky.mission.day)return "skipped";
  try{
    if(await io.deliver(entry.subscription,next.message))return "sent";
    await io.remove(path,current.etag);
    return "expired";
  }catch{
    await io.save(path,entry,current.etag);
    return "failed";
  }
}
async function run(){
  const sky=await dailySky(new Date());
  const stats={skipped:0,sent:0,expired:0,failed:0};
  let cursor:string|undefined;
  do{
    const batch=await list({prefix,cursor,limit:100});
    for(let i=0;i<batch.blobs.length;i+=8){
      await Promise.all(batch.blobs.slice(i,i+8).map(async file=>{
        try{const outcome=await sendDay(file.pathname,sky); stats[outcome]++;}
        catch{stats.failed++;}
      }));
    }
    cursor=batch.hasMore?batch.cursor:undefined;
  }while(cursor);
  return {status:stats.failed?503:200,data:stats};
}
function authorized(header?:string){
  const secret=process.env.CRON_SECRET?.trim();
  if(!secret||!header)return false;
  const expected=Buffer.from("Bearer "+secret),actual=Buffer.from(header);
  return expected.length===actual.length&&timingSafeEqual(expected,actual);
}
const fail=(status:number,error:string)=>({status,data:{error}});
const ok=(data:object)=>({status:200,data});
let checkedUntil=0;
export async function pushRoute(action:string,req:IncomingMessage,body:()=>Promise<unknown>){
  if(action==="daily"){
    if(req.method!=="GET"||!authorized(req.headers.authorization))return fail(401,"Acceso restringido.");
    return run();
  }
  const k=keys();
  const ready=!!(k.privateKey&&k.publicKey&&process.env.CRON_SECRET&&(process.env.BLOB_READ_WRITE_TOKEN||process.env.BLOB_STORE_ID));
  if(action==="config"&&req.method==="GET"){
    if(ready&&Date.now()>checkedUntil){await list({prefix,limit:1});checkedUntil=Date.now()+300000;}
    return ok({ready,publicKey:ready?k.publicKey:""});
  }
  if(!["status","subscribe","remove","test"].includes(action)||req.method!=="POST")return fail(404,"Ruta desconocida.");
  if(!req.headers.origin||!req.headers["content-type"]?.startsWith("application/json"))return fail(403,"Origen no permitido.");
  const data=await body().catch(()=>null);
  const check=z.object({subscription}).safeParse(data);
  if(!check.success)return fail(400,"Esta suscripción no es válida.");
  const sub=check.data.subscription;
  const path=id(sub);
  if(!ready)return fail(503,"Avisos disponibles en la versión publicada.");
  if(action==="remove"){await del(path);return ok({removed:true});}
  const current=await read(path);
  const old=current?.entry;
  if(action==="status")return ok({active:!!old,mission:old?.settings.mission,transits:old?.settings.transits,personal:!!old?.settings.lights,focus:old?.focus});
  if(action==="test"&&!old)return fail(404,"Primero activá los avisos.");
  const parsed=registration.safeParse(data);
  if(action==="subscribe"&&!parsed.success)return fail(400,"Elegí qué querés recibir.");
  if(action==="test"||!old){
    const sent=await deliver(sub,{title:"Nova · Señal recibida",body:"Ya puedo avisarte aunque cierres AstroPocket.",tag:"nova-test",target:"avisos"});
    if(!sent){if(old)await del(path);return fail(410,"La suscripción venció. Volvé a activarla.");}
  }
  if(action==="subscribe"&&parsed.success){
    await save(path,{...parsed.data,day:old?.day},current?.etag);
  }
  return ok({active:true});
}
