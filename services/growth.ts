import {companions,type Companion} from "./personality.js";
export type Wins=Partial<Record<Companion,string[]>>;
const stages:Record<Companion,string[]>={
  classic:["Exploradora","Radioestrella","Cosmonauta","Supernova"],
  mimo:["Semilla","Brote","Flor de jade","Jardín celeste"],
  pocket:["Chispa","Centella","Rayo azul","Tormenta solar"],
  orbit:["Vigía","Custodio","Trono","Serafín áureo"],
  bit:["Mota","Eco","Espejismo","Multiverso"],
  luma:["Gotita","Burbuja","Sirena","Marea lunar"],
};
export function growth(id:Companion,wins:Wins={}){
  const n=wins[id]?.length||0;
  const level=n>=7?3:n>=3?2:n>=1?1:0;
  const next=[1,3,7][level];
  return {level,n,name:stages[id][level],next,nextName:stages[id][level+1],remaining:next?next-n:0};
}
export function win(wins:Wins,id:Companion,day:string):Wins{
  const days=wins[id]||[];
  return days.includes(day)?wins:{...wins,[id]:[...days,day].slice(-3660)};
}
export function restoreWins(raw:unknown,legacy:string[]):Wins{
  const wins:Wins={};
  const saved=raw as Wins|undefined;
  for(const id of companions){
    const days=saved?.[id];
    if(Array.isArray(days))wins[id]=[...new Set(days.filter(d=>legacy.includes(d)))].slice(-3660);
  }
  for(const day of legacy){
    if(!companions.some(id=>wins[id]?.includes(day))){
      const index=Math.floor(Date.parse(day)/86400000);
      const id=companions[(index%6+6)%6];
      (wins[id]??=[]).push(day);
    }
  }
  return wins;
}
