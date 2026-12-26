import {test} from "node:test";
import assert from "node:assert/strict";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {artDay,bondFor,profiles,todayPulse,topicForTurn,topicOf,characterPrompt} from "../services/personality";
import {NOVAS} from "../components/NovaShell";
import {ReadingFigure} from "../components/ReadingFigure";
import {decorateText,emotes} from "../components/Emotes";
import {drawingFor,validDrawing} from "../services/illustration";
import {spokenText} from "../services/speech";
import type {SkySnapshot} from "../types";

const sky:SkySnapshot={
  date:"2026-10-18T02:58:00Z",engine:{name:"Swiss Ephemeris",version:"2.10.03"},
  moon:{phase:"Luna llena",elongation:179.43,upcoming:[]},
  transits:[{name:"Moon",longitude:45,sign:"Taurus",signDegree:15,isRetrograde:false}],
  aspects:[{transitingPlanet:"Moon",natalPlanet:"Sol",type:"Square",orb:1,nature:"Hard",angleDiff:91}],
};

test("el vínculo cuenta jornadas con cuidados en Argentina, sin rachas obligatorias",()=>{
  const day=artDay(sky.date);
  assert.equal(day,"2026-10-17");
  const first=bondFor(undefined,day,"feed");
  assert.deepEqual(bondFor(first,day,"feed"),first);
  assert.deepEqual(bondFor(first,day,"play"),{day,days:1,care:["feed","play"]});
  assert.deepEqual(bondFor(first,"2026-10-20"),{day:"2026-10-20",days:1,care:[]});
  assert.equal(bondFor(first,"2026-10-20","rest").days,2);
});
test("perfiles, planetas y seis voces se corresponden con las ilustraciones",()=>{
  for(const nova of NOVAS){
    assert.equal(profiles[nova.id].planet,nova.planet);
    assert.equal(profiles[nova.id].name,nova.name);
    assert.ok(characterPrompt(nova.id).startsWith("Sos "+nova.name+","));
  }
  assert.equal(new Set(NOVAS.map(n=>profiles[n.id].speaker)).size,6);
  assert.equal(todayPulse("luma",sky,false)?.kind,"tension");
  assert.equal(todayPulse("luma",sky,true)?.kind,"orbit");
  assert.equal(todayPulse("pocket",sky,false),null);
  assert.match(todayPulse("luma",sky,false)!.question,/Luna en Tauro.*cuadratura a mi Sol natal/);
});
test("el contexto de charla respeta el compañero, la sensibilidad y las reacciones",()=>{
  const question={role:"user",content:"¡Gracias! Estoy preocupado por mi laburo.",timestamp:1,id:"a"} as const;
  const reply={role:"model",companion:"pocket",content:"",timestamp:2,id:"b",inProgress:true} as const;
  assert.equal(topicForTurn([question,reply],"pocket"),"soft");
  assert.equal(topicForTurn([question,reply],"luma"),"hello");
  assert.equal(topicOf("Mi proyecto"),"work");
  assert.equal(topicOf("💗"),"love");
  assert.equal(topicOf("Estoy feliz"),"joy");
  assert.equal(topicOf("¿Y el próximo año?"),"future");
  const html=renderToStaticMarkup(createElement("p",{},decorateText(emotes.map(item=>item[0]).join(" "))));
  assert.equal(html.match(/role="img"/g)?.length,8);
  assert.equal(spokenText("**23/10/2026** ✨ 3.5° □ Venus"),"23 de octubre de 2026 3,5 grados cuadratura Venus");
});
test("cada figura tiene un cálculo explícito, una fecha inequívoca y una fuente",()=>{
  const answer="La Luna forma una cuadratura con tu Sol natal.";
  const actual=drawingFor(answer,"hoy",[sky],[],[],false)!;
  assert.ok(validDrawing(actual)&&actual.kind==="aspect"&&actual.source==="sky");
  assert.equal(actual.angle,91);
  assert.match(renderToStaticMarkup(createElement(ReadingFigure,{drawing:actual})),/91°/);
  assert.equal(drawingFor("No hay un aspecto.","dibujame un ejemplo de cuadratura",[sky],[],[],false),undefined);
  assert.equal(drawingFor(answer,"en mi carta natal",[sky],[],[],false),undefined);
  const both=[sky,{...sky,date:"2026-11-18T02:58:00Z"}];
  assert.equal(drawingFor(answer,"con un ejemplo",both,[],[],false),undefined);
  assert.equal(drawingFor("El 17 de noviembre "+answer,"",both,[],[],false)?.date,both[1].date);
  assert.equal(drawingFor("El 17/10/2026 "+answer,"",both,[],[],false)?.date,sky.date);
  assert.equal(drawingFor("El 17/10/2024 "+answer,"",[sky],[],[],false),undefined);
  const lunar=drawingFor("Luna llena.","fase lunar",[sky],[],[],false);
  assert.ok(validDrawing(lunar)&&lunar.kind==="moon");
  assert.ok(!validDrawing({...lunar,angle:361}));
  assert.ok(!validDrawing({...actual,date:"no existe"}));
});
