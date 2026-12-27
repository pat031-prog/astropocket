import test from "node:test";
import assert from "node:assert/strict";
import {readBook,dailyMission} from "../services/club";
import {win,growth} from "../services/growth";
import {companions} from "../services/personality";
import {threadFor,focusFor,rankWindow,validMilestones} from "../services/skyFocus";
import {storedQuest,optionsFor,questionFor,questSeed} from "../services/quest";
import {boardFor,solution} from "../services/expedition";
import {readingLens,readingWindow,windowData} from "../server/readingFocus";
import {snapshot} from "../server/ephemeris";
import {renderToStaticMarkup} from "react-dom/server";
import {createElement} from "react";
import NovaActor from "../components/NovaActor";
import type {Aspect,SkySnapshot,TransitEvent,NatalChart} from "../types";

const date="2026-12-22T13:00:00.000Z",day=date.slice(0,10);
const chart:NatalChart={Sol:{sign:"Aries",deg:10},Luna:{sign:"Géminis",deg:14},Asc:{sign:"Virgo",deg:12},Venus:{sign:"Libra",deg:4},MC:{sign:"Tauro",deg:3},Marte:{sign:"Leo",deg:8},Jupiter:{sign:"Cáncer",deg:16},Saturno:{sign:"Leo",deg:3},Mercurio:{sign:"Aries",deg:15}};
const aspects:Aspect[]=[
  {transitingPlanet:"Saturn",natalPlanet:"MC",type:"Square",phase:"applying",nature:"Hard",angleDiff:89,orb:1},
  {transitingPlanet:"Venus",natalPlanet:"Luna",type:"Trine",phase:"separating",nature:"Soft",angleDiff:120.5,orb:.5}];
const sky:SkySnapshot={date,engine:{name:"Test",version:"1"},aspects,transits:[
  {name:"Saturn",longitude:122,sign:"Leo",signDegree:2,natalHouse:10,isRetrograde:false},
  {name:"Venus",longitude:194.5,sign:"Libra",signDegree:14.5,natalHouse:7,isRetrograde:false}]};
const focus=focusFor(sky,{thread:"work",mode:"HELLENISTIC"},false)!;
test("retoma el tema del usuario, no la última sugerencia automática ni el texto del asistente",()=>{
  assert.equal(threadFor([{role:"user",content:"Me da miedo la entrevista de laburo"},{role:"model",content:"Tu pareja o tu deuda"},{role:"user",content:"y mañana?"}]),"interview");
  assert.equal(threadFor([{role:"model",content:"mi pareja"}]),"open");
  assert.equal(threadFor([{role:"user",content:"¿qué onda la mudanza?"}]),"move");
  assert.equal(threadFor([{role:"user",content:"en mi casa 10"}]),"open");
  assert.equal(threadFor([{role:"user",content:"Mi relación"},{role:"user",content:"En la misión de Mimo sobre trabajo"}]),"love");
});
test("el tema cambia el contacto, el tablero y el cierre sin atribuirle la carta de ejemplo",()=>{
  const other=focusFor(sky,{thread:"love",mode:"HELLENISTIC"},false)!;
  assert.equal(other.body,"Venus");assert.equal(focus.body,"Saturn");
  assert.notEqual(questSeed(other,"classic"),questSeed(focus,"classic"));
  assert.notDeepEqual(optionsFor(other,"mimo"),optionsFor(focus,"mimo"));
  assert.match(questionFor(focus,"classic",1,"no"),/No me resonó/);
  assert.match(questionFor(focus,"classic",1,"no"),/Medio Cielo natal/);
  const general=focusFor(sky,{thread:"love",mode:"MODERN"},true)!;
  assert.ok(!general.contact&&!general.house);
  assert.equal(focusFor({...sky,aspects:[{...aspects[0],orb:3.01}]},{thread:"work",mode:"MODERN"},false)!.contact,undefined);
});
test("la partida conserva el contacto durante el día y evita usarlo con la carta de ejemplo",()=>{
  const b=boardFor(day,questSeed(focus,"classic"));
  const path=solution(b,{at:b.start,mask:0});
  const data=JSON.stringify({path,day,design:"classic",example:false,focus,sign:focus.sign,choice:0,solved:true,result:"no"});
  assert.equal(storedQuest(day,"classic",false,data).result,"no");
  assert.equal(storedQuest(day,"classic",true,data).focus,undefined);
  assert.equal(storedQuest(day,"bit",false,data).focus,undefined);
  assert.equal(storedQuest("2026-12-23","classic",false,data).focus,undefined);
});
test("cada diseño evoluciona por separado en 1, 3 y 7 días, incluida la migración de insignias",()=>{
  const previous=readBook(JSON.stringify({log:[day,day]}));
  assert.equal(growth(dailyMission(date,null,false).design,previous.wins).n,1);
  for(const id of companions){
    let wins={};
    const drawings=new Set<string>();
    for(let i=0;i<=7;i++){
      const form=growth(id,wins);
      assert.equal(form.level,[0,1,1,2,2,2,2,3][i]);
      drawings.add(renderToStaticMarkup(createElement(NovaActor,{design:id,evolution:form.level})));
      const d=new Date(Date.parse(date)+i*86400000).toISOString().slice(0,10);
      wins=win(wins,id,d);
      assert.equal(win(wins,id,d),wins);
      assert.ok(companions.filter(p=>p!==id).every(p=>!growth(p,wins).n));
    }
    assert.equal(drawings.size,4);
  }
  const both=win(win({},"classic",day),"bit",day);
  const saved=readBook(JSON.stringify({wins:both,log:[day]}));
  assert.deepEqual(saved.wins,both);
});
test("las pasadas agrupan la misma rama angular y omiten casas sin hora verificada",()=>{
  const e:TransitEvent={type:"Square",transitingPlanet:"Saturn",natalPlanet:"Sol",longitude:100,retrograde:false,orb:0,date,id:"1"};
  const events=[e,{...e,date:"2026-12-23T13:00:00.000Z",retrograde:true},{...e,longitude:280,date:"2026-12-25T13:00:00.000Z"}];
  const ctx={thread:"work",mode:"HELLENISTIC"} as const;
  const marked=rankWindow(events,ctx,chart,true);
  assert.ok(validMilestones(marked));assert.equal(marked.length,2);
  assert.deepEqual(marked[0].retro,[false,true]);
  assert.equal(marked[0].ruler,"Luna");assert.equal(marked[0].house,11);
  assert.equal(rankWindow(events,ctx,chart,false)[0].house,undefined);
});
test("intervalos locales respetan Argentina, fin de mes y años bisiestos",()=>{
  assert.equal(readingWindow("el próximo mes","2026-01-01T02:00:00Z")?.from,"2026-01-01T03:00:00.000Z");
  assert.equal(readingWindow("para el 2028",date)?.to,"2029-01-01T02:59:59.999Z");
  assert.equal(readingWindow("los próximos 14 días",date)?.to,"2027-01-05T13:00:00.000Z");
  assert.equal(readingWindow("próximos 2 meses","2027-12-31T13:00:00Z")?.to,"2028-02-29T13:00:00.000Z");
  assert.equal(readingWindow("en abril de 2027",date),undefined);
});
test("las fechas destacadas se calculan sobre el intervalo completo y coinciden con Swiss",async()=>{
  const range={from:"2026-01-01T12:00:00.000Z",to:"2027-01-01T12:00:00.000Z",planets:["Mercury","Venus","Jupiter","Saturn","Mars","Sun"]};
  const {result,all}=await windowData({messages:[{role:"user",content:"Saturno y mi trabajo"}],mode:"HELLENISTIC",natal:chart},range);
  assert.ok(all.length>100);assert.equal(result.events.length,100);
  assert.ok(result.highlights.some(h=>h.dates.some(d=>d>result.events[99].date)));
  for(const h of result.highlights)for(const date of h.dates){
    const s=await snapshot(date,chart);
    assert.ok(s.aspects.some(a=>a.orb<.001&&a.type===h.type&&a.natalPlanet===h.point&&a.transitingPlanet===h.body));
  }
});
test("la misión conserva el tema elegido incluso si el chat iba por otro lado",()=>{
  const f={...focus,thread:"interview" as const};
  const content=questionFor(f,"pocket",0,"no");
  assert.match(content,/entrevista/);
  assert.doesNotMatch(content,/proyecto/);
  const ctx=readingLens({natal:chart,mode:"HELLENISTIC",messages:[{role:"user",content:"Mi mudanza"},{role:"user",content}]});
  assert.equal(ctx.thread,"interview");
  assert.ok(readingWindow(content,date));
});
