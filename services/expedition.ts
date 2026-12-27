import type {Companion} from "./personality.js";
export const adventures:Record<Companion,{title:string;intro:string;options:[string,string][];color:string}>={
  classic:{title:"El faro de las voces",intro:"¿Me ayudás a encender la antena?",color:"#7ceaff",options:[
    ["Mandar un mensaje","Escribí la frase que venís ensayando. Leela una vez antes de mandarla."],
    ["Escuchar mejor","Preguntale a alguien cómo le fue con eso que te contó. Dejá que termine antes de opinar."]]},
  mimo:{title:"El jardín dormido",intro:"Juntá luz para que brote mi jardín.",color:"#9df5bc",options:[
    ["Cuidar a alguien","Mandale a alguien una foto de un lugar que te hizo pensar en esa persona."],
    ["Darme un gusto","Prepará algo que te guste y disfrutalo diez minutos sin el teléfono."]]},
  pocket:{title:"La central del rayo",intro:"¡Me falta chispa para el salto!",color:"#ffe186",options:[
    ["Arrancar algo","Poné cinco minutos en el reloj y hacé la parte más fácil de esa tarea que evitás."],
    ["Soltar tensión","Antes de contestar un mensaje difícil, caminá una vuelta y elegí de nuevo las palabras."]]},
  orbit:{title:"La torre del tiempo",intro:"Carguemos el reloj de la torre.",color:"#ffd197",options:[
    ["Reservar tiempo","Marcá en el calendario diez minutos para algo tuyo. Tratá ese rato como una cita."],
    ["Poner un límite","Elegí una tarea que no te entra hoy y avisá cuándo podrías retomarla."]]},
  bit:{title:"El archipiélago espejo",intro:"Hay otro mundo detrás de ese aro.",color:"#cfacff",options:[
    ["Comprobar una idea","Anotá lo que sabés de una situación y lo que estás suponiendo. ¿Qué dato te falta?"],
    ["Imaginar otro final","Dibujá dos finales distintos para la misma escena. ¿Cuál te da curiosidad probar?"]]},
  luma:{title:"La laguna de los sueños",intro:"Devolvamos la luz a mi laguna.",color:"#ffb1d7",options:[
    ["Armar un refugio","Elegí un rincón y cambiá una sola cosa para estar más a gusto. Probá con la luz o con el sonido."],
    ["Pedir compañía","Pensá con quién podés bajar la guardia y proponé un rato tranquilo juntos."]]}
};
export const elements=[
  {name:"Fuego",clue:"Buscá la llama. Habla del impulso de empezar.",lesson:"El fuego representa iniciativa. ¿Qué te gustaría poner en marcha?"},
  {name:"Tierra",clue:"Buscá la montaña. Habla de darle forma a una idea.",lesson:"La tierra representa lo concreto. ¿Qué paso podés dar con lo que tenés a mano?"},
  {name:"Aire",clue:"Buscá el viento. Habla de ideas que viajan.",lesson:"El aire representa intercambio. ¿Con quién te serviría hablar?"},
  {name:"Agua",clue:"Buscá la gota. Habla de lo que sentís.",lesson:"El agua representa sensibilidad. ¿Qué emoción te pide atención?"}
];
export const cols=5,rows=4;
export type Board={start:number;gate:number;rocks:number[];gems:number[]};
export type Trail={at:number;mask:number};
export type Progress={day:string;path:number[];solved:boolean;choice?:number;sign?:number};
export function neighbors(at:number){
  return [at-cols,at+1,at+cols,at-1].filter(t=>t>=0&&t<cols*rows&&(Math.abs(t-at)===cols||Math.floor(at/cols)===Math.floor(t/cols)));
}
export function walk(board:Board,state:Trail,to:number):Trail|undefined{
  if(!neighbors(state.at).includes(to)||board.rocks.includes(to)||to===board.gate&&state.mask!==7)return;
  const index=board.gems.indexOf(to);
  return {at:to,mask:index<0?state.mask:state.mask|(1<<index)};
}
export function solution(board:Board,initial:Trail){
  const queue=[{...initial,path:[] as number[]}];
  const seen=new Set<number>();
  for(const state of queue){
    if(state.at===board.gate)return state.path;
    const key=state.at*8+state.mask;
    if(seen.has(key))continue;
    seen.add(key);
    for(const to of neighbors(state.at)){
      const next=walk(board,state,to);
      if(next)queue.push({...next,path:[...state.path,to]});
    }
  }
  return [];
}
export function boardFor(day:string,seedText=""):Board{
  let seed=(Date.parse(day)/86400000)|0;
  for(const ch of seedText)seed=(Math.imul(seed,31)+ch.charCodeAt(0))|0;
  const roll=(max:number)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*max);};
  const start=15,gate=4;
  for(let tries=0;tries<80;tries++){
    const cells=Array.from({length:20},(_,i)=>i).filter(i=>i!==gate&&i!==start);
    const pick=()=>cells.splice(roll(cells.length),1)[0];
    const board={start,gate,rocks:[pick(),pick(),pick(),pick()],gems:[pick(),pick(),pick()]};
    const path=solution(board,{at:start,mask:0});
    if(path.length>=9&&path.length<=15)return board;
  }
  return {start,gate,rocks:[1,8,11,18],gems:[0,13,19]};
}
export function playPath(board:Board,path:number[]){
  let state:Trail={at:board.start,mask:0};
  for(const move of path){
    const next=walk(board,state,move);
    if(!next||state.at===board.gate)throw Error("Movimiento inválido");
    state=next;
  }
  return state;
}
export function recover(board:Board,day:string,json:string|null):Progress{
  try{
    const p=JSON.parse(json||"{}");
    if(p.day===day&&Array.isArray(p.path)&&p.path.length<=4096&&p.path.every(Number.isInteger)){
      const arrived=playPath(board,p.path).at===board.gate;
      const sign=arrived&&Number.isInteger(p.sign)&&p.sign>=0&&p.sign<12?p.sign:undefined;
      const solved=arrived&&p.solved===true&&sign!==undefined;
      return {day,path:p.path,solved,sign,choice:solved&&[0,1].includes(p.choice)?p.choice:undefined};
    }
  }catch{}
  return {day,path:[],solved:false};
}
