import type {ChatMessage,SkySnapshot,TraditionMode} from "../types.js";
import {adventures,boardFor,recover,type Progress} from "./expedition.js";
import {artDay,profiles,type Companion} from "./personality.js";
import {askedBodies,focusFor,focusLabel,threadFor,threads,validFocus,angleOf,type Focus,type Thread} from "./skyFocus.js";
import {aspectName,planetName,SIGNS} from "./astroDisplay.js";

type Option=[string,string];
const paths:Record<Exclude<Thread,"open">,Option[]>={
  interview:[
    ["Preparar dos preguntas","Para la entrevista, anotá una pregunta sobre el rol y otra sobre el equipo. ¿Qué respuesta te daría más claridad?"],
    ["Ensayar mi historia","Contá en un minuto algo que resolviste. Qué pasaba, qué hiciste y qué cambió. Elegí la parte que querés destacar en la entrevista."],
    ["Definir mis condiciones","Antes de la entrevista, anotá una condición que para vos sea importante y cómo la preguntarías sin darla por supuesta."]],
  exam:[
    ["Probar sin apuntes","Elegí una pregunta que podría aparecer en el examen e intentá responderla sin mirar. Marcá la parte que falta repasar."],
    ["Explicar un concepto","Contale a alguien una idea del temario con un ejemplo tuyo. ¿Dónde se trabó la explicación?"],
    ["Acotar el repaso","Anotá tres temas del examen. Dale diez minutos al que todavía no podés explicar en una frase."]],
  move:[
    ["Imaginar un martes","Recorré mentalmente un día normal después de la mudanza. ¿Qué parte de la rutina te falta resolver?"],
    ["Probar el recorrido","Elegí un trayecto frecuente y compará cómo sería desde los lugares que barajás."],
    ["Separar deseos y límites","Elegí algo que te ilusiona de mudarte y una condición imprescindible. ¿Hay una opción que cuide las dos?"]],
  breakup:[
    ["Escribir sin enviar","Escribí una frase sobre lo que extrañás y otra sobre lo que hoy necesitás cuidar. Guardalas para vos."],
    ["Recuperar algo propio","Elegí un plan chico que disfrutabas por tu cuenta. ¿Cómo podés volver a hacerlo a tu ritmo?"],
    ["Pedir apoyo","Pensá en quién podría escucharte sin apurarte. Escribí en una línea qué te gustaría pedirle."]],
  work:[
    ["Pedir claridad","Escribí la pregunta que más te cuesta hacer sobre el trabajo. ¿Qué respuesta cambiaría tu plan?"],
    ["Probar una idea","Armá en diez minutos la versión más chica de tu idea y mostrásela a alguien que pueda darte una devolución concreta."],
    ["Cuidar una hora","Separá lo que te pidieron de lo que vos asumiste. Elegí una tarea que podés renegociar hoy."]],
  love:[
    ["Decir lo que necesito","Completá «Me gustaría que…» con un pedido posible. Leelo en voz alta antes de decidir si querés compartirlo."],
    ["Buscar un momento","Pensá en un gesto que disfrutaron los dos. ¿Cómo podrías proponer algo parecido dejando lugar para un sí o un no?"],
    ["Mirar la reciprocidad","Anotá un gesto que diste y uno que recibiste. ¿Qué te gustaría que fuese más parejo?"]],
  funds:[
    ["Ordenar lo pendiente","Elegí un gasto que te genera dudas y marcá qué dato te falta para entenderlo."],
    ["Reconocer un recurso","Hacé una lista de tres recursos que ya tenés para esa idea. Incluí tiempo, herramientas o ayuda."],
    ["Revisar un acuerdo","Buscá un pago o una fecha que dabas por sobreentendida y anotá qué necesitarías aclarar."]],
  home:[
    ["Pedir una mano","Elegí una tarea de la casa que te gustaría compartir y poné en palabras cómo se repartiría."],
    ["Hacer lugar","Probá un cambio pequeño en tu espacio. Fijate si te facilita algo que hacés todos los días."],
    ["Definir mi espacio","Pensá qué parte de tu rutina querés conservar aunque cambie el lugar donde vivís."]],
  voice:[
    ["Ensayar un mensaje","Escribí dos versiones del mensaje. En la segunda sacá todo lo que adivina las intenciones de la otra persona."],
    ["Escuchar primero","Armá una pregunta abierta que te permita descubrir algo que todavía no sabés de esa conversación."],
    ["Dejarlo reposar","Guardá el borrador y volvé a leerlo en un rato. ¿Qué parte seguís queriendo decir?"]],
  path:[
    ["Dibujar una ruta","Elegí un destino o una habilidad y marcá qué te gustaría haber aprendido al llegar."],
    ["Explorar una pista","Dale diez minutos a una fuente nueva sobre lo que te interesa. Guardá una pregunta para seguir mañana."],
    ["Comparar dos caminos","Para cada opción escribí qué ganarías y qué tiempo te pediría. ¿Qué duda te queda?"]],
  rest:[
    ["Bajar el ruido","Elegí una interrupción que puedas silenciar diez minutos y fijate qué cambia en tu atención."],
    ["Recuperar energía","Volvé a un gesto sencillo que te haya dado calma antes. Después poné una palabra a cómo fue esta vez."],
    ["Pedir compañía","Anotá el nombre de alguien con quien te sientas a gusto y qué tipo de compañía te serviría hoy."]],
};
export function optionsFor(f:Focus,design:Companion):Option[]{
  const day=Math.floor(Date.parse(artDay(f.date))/86400000);
  const offset=(day+f.sign+Object.keys(profiles).indexOf(design)+120000)%2;
  const pair=f.thread==="open"?adventures[design].options:paths[f.thread];
  const adjustment=f.contact?.nature==="Hard"?2:f.contact?.nature==="Soft"?1:0;
  const first=adjustment%pair.length;
  const second=(first+1+(pair.length>2?offset:0))%pair.length;
  return [pair[first],pair[second]];
}
export function questSeed(f:Focus,id:Companion){
  return [id,f.thread,f.body,f.sign,f.contact?.type,f.contact?.natalPlanet].join("/");
}
export function chooseFocus(messages:ChatMessage[],design:Companion,sky:SkySnapshot|null,mode:TraditionMode,example:boolean,override?:Thread){
  if(!sky)return;
  return focusFor(sky,{mode,thread:override??threadFor(messages),asked:override?[]:askedBodies(messages),guide:profiles[design].planet},example);
}
export type Save=Progress&{focus?:Focus;result?:"yes"|"part"|"no"};
export function storedQuest(day:string,design:Companion,example:boolean,raw:string|null):Save{
  const empty={day,path:[],solved:false};
  try{
    const p=JSON.parse(raw||"null");
    if(!p||!validFocus(p.focus)||p.example!==example||artDay(p.focus.date)!==day||p.design!==design)return empty;
    const board=boardFor(day,questSeed(p.focus,design));
    const restored=recover(board,day,raw);
    if(restored.sign!==undefined&&restored.sign!==p.focus.sign)return empty;
    if(!restored.path.length)return empty;
    return {...restored,focus:p.focus,result:restored.choice!==undefined&&["yes","part","no"].includes(p.result)?p.result:undefined};
  }catch{return empty;}
}
export const feedback={yes:"Me sirvió",part:"Algo cambió",no:"No me resonó"};
export function lastQuest(day:string,design:Companion,example:boolean){
  const p=storedQuest(day,design,example,localStorage.getItem("astropocket.mission.v2."+design));
  if(!p.focus||p.choice===undefined)return;
  return {
    action:optionsFor(p.focus,design)[p.choice][0],label:focusLabel(p.focus),
    status:p.result?feedback[p.result]:"¿Cómo te fue?",
    prompt:questionFor(p.focus,design,p.choice,p.result)
  };
}
export function questionFor(f:Focus,design:Companion,choice:number,result?:Save["result"]){
  const action=optionsFor(f,design)[choice];
  const thread=f.thread==="open"?"": " sobre "+threads[f.thread].label.toLowerCase();
  const date=new Date(f.date).toLocaleString("es-AR",{timeZone:"Etc/GMT+3",day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit",hour12:false});
  return "En la misión de "+profiles[design].name+thread+" elegí «"+action[0]+"». La propuesta fue «"+action[1]+"»."+
    (result?" Mi balance fue «"+feedback[result]+"». ":" ")+
    "Vimos "+focusLabel(f)+" el "+date+" ART. "+(result==="no"?"¿Qué otra lectura cabe si eso no me resonó? ":"¿Cómo se relaciona con lo que veníamos hablando? ")+
    "Revisá los próximos 14 días y proponeme una fecha para volver a observarlo.";
}
export function clue(f:Focus,index:number){
  const a=f.contact;
  if(index===1)return planetName(f.body)+" está en "+SIGNS[f.sign]+(f.retro?" y se mueve retrógrado.":".");
  if(index===2&&a)return aspectName(a.type)+" con tu "+planetName(a.natalPlanet)+" natal. Mirá la distancia angular.";
  if(index===3&&a)return aspectName(a.type)+" forma un ángulo de "+angleOf(a.type)+"°. Andá al portal.";
  return index===2?"El signo es la llave. ¿Recordás su elemento?":"Portal abierto. Llevá al guía hasta el aro.";
}
