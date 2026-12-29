import {test} from "node:test";
import assert from "node:assert/strict";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {daylight,lunarLight,skyScene} from "../services/livingSky";
import {lunarPhase} from "../services/astroMath";
import type {SkySnapshot} from "../types";
import {World,WorldContext} from "../components/World";
import {Encounter,encounters} from "../components/SkyArt";
import {companions} from "../services/personality";
import NovaCompanion from "../components/NovaCompanion";

const sky:SkySnapshot={
  date:"2026-10-17T16:15:00.000Z",engine:{name:"test",version:"1"},
  moon:{elongation:90,phase:"Cuarto creciente",upcoming:[]},
  transits:[
    {name:"Moon",longitude:10,sign:"Aries",signDegree:10,isRetrograde:false},
    {name:"Mars",longitude:130,sign:"Leo",signDegree:10,isRetrograde:false},
    {name:"Mercury",longitude:359.5,sign:"Pisces",signDegree:29.5,isRetrograde:true},
  ],
  aspects:[
    {type:"Conjunction",transitingPlanet:"Mercury",natalPlanet:"Sol",nature:"Neutral",orb:.02,angleDiff:.02},
    {type:"Square",transitingPlanet:"Moon",natalPlanet:"Marte",nature:"Hard",orb:1,angleDiff:91}
  ]
};
const time=(hour:number,minute=0)=>daylight(new Date(2026,3,1,hour,minute));

test("la luz del paisaje usa la hora del dispositivo y conserva las transiciones a medianoche",()=>{
  assert.equal(time(0).day,0);
  assert.equal(time(6,30).day,.5);
  assert.equal(time(12).day,1);
  assert.equal(time(18,30).day,.5);
  assert.equal(time(22).day,0);
  assert.equal(time(23,59).day,time(0).day);
  assert.equal(time(6,30).clock,"06:30");
  assert.equal(time(18,30).period,"Atardecer");
  for(let t=0;t<24*60;t++){
    const a=time(0,t),b=time(0,t+1);
    assert.ok(Math.abs(a.day-b.day)<.006 && Math.abs(a.warm-b.warm)<.009);
  }
});
test("la hora mueve el sol y el cielo, incluso con la consola en el modo opuesto",()=>{
  const art=(hour:number,light:"light"|"dark")=>renderToStaticMarkup(createElement(WorldContext.Provider,{
    value:{theme:"garden",light,clock:time(hour)}},createElement(World,{scene:skyScene("classic",sky,false)})));
  const night=art(1,"light"),day=art(12,"dark"),rise=art(6,"light");
  assert.match(night,/garden-dark-sky/);
  assert.doesNotMatch(night,/garden-light|world-planet/);
  assert.match(day,/garden-light-planet/);
  assert.doesNotMatch(day,/garden-dark/);
  assert.match(rise,/garden-light-sky/);
  assert.match(rise,/garden-dark-sky/);
  assert.match(day,/sky-meet/);
});
test("el terminador lunar y la luz aproximada representan las dos mitades del ciclo",()=>{
  assert.deepEqual([0,45,90,135,180,225,270,315,360].map(a=>lunarLight(a).percent),[0,15,50,85,100,85,50,15,0]);
  assert.equal(lunarLight(-90).path,lunarLight(270).path);
  assert.notEqual(lunarLight(90).path,lunarLight(270).path);
  assert.match(lunarLight(90).path,/A0 20/);
});
test("una Luna menguante al 67 % sigue gibosa y los cuartos coinciden con el 50 %",()=>{
  assert.equal(lunarLight(250).percent,67);
  assert.deepEqual([0,70,90,110,180,250,270,290,360].map(lunarPhase),[
    "Luna nueva","Creciente","Cuarto creciente","Gibosa creciente","Luna llena",
    "Gibosa menguante","Cuarto menguante","Menguante","Luna nueva"
  ]);
});
test("el planeta del compañero prioriza contactos natales hasta 3° y la muestra sólo usa cielo general",()=>{
  const personal=skyScene("luma",sky,false)!;
  assert.equal(personal.kind,"tension");
  assert.match(personal.label,/Luna en cuadratura con Marte natal/);
  assert.equal(skyScene("classic",sky,false)!.kind,"meet");
  const general=skyScene("luma",sky,true)!;
  assert.equal(general.kind,"flow");
  assert.equal(general.phase?.sign,"Aries");
  assert.equal(general.personal,false);
  assert.doesNotMatch(general.question,/natal|mi carta/);
  const loose={...sky,aspects:sky.aspects.map(a=>({...a,orb:3.01}))};
  assert.deepEqual(skyScene("luma",loose,false),general);
});
test("los contactos del cielo cruzan el cero de Aries y no se inventan fases ni posiciones",()=>{
  const partial={...sky,transits:sky.transits.slice(-1),moon:undefined};
  assert.equal(skyScene("classic",partial,true)?.kind,"return");
  assert.equal(skyScene("classic",partial,true)?.phase,null);
  assert.equal(skyScene("luma",null,true),null);
  assert.equal(skyScene("luma",{...sky,transits:[]},true),null);
  const seam={...partial,transits:[...partial.transits,{...sky.transits[0],longitude:.5}]};
  assert.match(skyScene("classic",seam,true)!.label,/conjunción.*1.00°/);
});
test("cada orilla tiene un apoyo propio y las reacciones siguen el toque dentro del paisaje",()=>{
  const worlds=["garden","bloom","nebula","observatory"] as const;
  const places=worlds.map(theme=>{
    const html=renderToStaticMarkup(createElement(WorldContext.Provider,{
      value:{theme,light:"dark",clock:time(22)}},createElement(World,{scene:skyScene("classic",sky,false)})));
    assert.doesNotMatch(html,/world-dock|world-stars/);
    const place=html.match(/class="landing"[\s\S]*?<\/svg>/)?.[0];
    assert.ok(place);
    return place;
  });
  assert.equal(new Set(places).size,4);
  for(const design of companions){
    const touch=(x:number)=>renderToStaticMarkup(createElement(Encounter,{design,point:{x,y:-1}}));
    assert.match(touch(1),/left:(89|82)%;top:(12|81)%/);
    assert.match(touch(-1),/left:(11|18)%;top:(12|81)%/);
  }
});

test("cada criatura tiene un encuentro y la Luna interactiva queda en el paisaje principal",()=>{
  assert.equal(new Set(Object.values(encounters)).size,6);
  assert.equal(new Set(companions.map(design=>renderToStaticMarkup(createElement(Encounter,{design})))).size,6);
  const noop=()=>{};
  for(const home of [true,false]){
    const html=renderToStaticMarkup(createElement(NovaCompanion,{activity:"idle",sound:false,cue:{id:0,text:""},hasDraft:false,home,
      onHome:noop,onChat:noop,onCollection:noop,onSuggest:noop,liveSky:sky,now:sky.date,design:"luma"}));
    assert.match(html,/sky-moon/);
    assert.equal(html.includes("Explorar el cielo de hoy · Cuarto creciente · 50 %"),home);
  }
});
