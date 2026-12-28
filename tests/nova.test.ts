import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NOVAS, novaFor } from "../components/NovaShell";
import NovaActor from "../components/NovaActor";
import NovaScene from "../components/NovaScene";
import NovaCompanion from "../components/NovaCompanion";
import AstroWheel from "../components/AstroWheel";
import { moodFor, planetSignal } from "../services/novaBehavior";
import { BODIES } from "../services/astroMath";

test("los seis compañeros tienen un astro, una señal y una reacción propios", () => {
  assert.equal(NOVAS.length, 6);
  for (const field of ["id","number","planet","trick","question","greeting","home"] as const)
    assert.equal(new Set(NOVAS.map(nova => nova[field])).size, NOVAS.length);
  for (const nova of NOVAS) {
    assert.ok(BODIES.includes(nova.planet));
    const html = renderToStaticMarkup(createElement(NovaActor, {design:nova.id, activity:"speaking"}));
    assert.ok(html.includes("mood-speaking") && html.includes("nova-wave"));
    assert.ok(html.includes("Saludar a " + nova.name));
    assert.equal(html.includes('class="nova-eyes"'),nova.id==="classic");
    assert.equal(html.includes('class="pet-gaze"'),nova.id!=="classic");
  }
});

test("los seis paisajes tienen flores y referencias SVG locales sin colisiones", () => {
  const html = renderToStaticMarkup(createElement("div", {}, ...NOVAS.map(nova =>
    createElement(NovaScene, {design:nova.id, mood:"star", key:nova.id}))));
  const ids = Array.from(html.matchAll(/ id="([^"]+)"/g), m => m[1]);
  assert.equal(new Set(ids).size,ids.length);
  assert.equal(html.match(/class="scene-bloom"/g)?.length,NOVAS.length);
  for (const ref of html.matchAll(/(?:url\(#|href="#)([^")]+)/g)) assert.ok(ids.includes(ref[1]));
});

test("el paisaje y la charla mantienen una única mascota interactiva y los efectos del mundo", () => {
  for (const home of [true,false]) {
    const noop=()=>{};
    const html = renderToStaticMarkup(createElement(NovaCompanion, {
      activity:"idle",sound:false,cue:{id:1,text:"Hola"},compact:true,home,design:"luma",hasDraft:false,
      onHome:noop,onChat:noop,onCollection:noop,onSuggest:noop,
    }));
    for(const layer of ["world-live","world-dust","world-meteor"]) assert.ok(html.includes(layer));
    assert.equal(html.match(/<img /g)?.length,4);
    assert.equal(html.match(/nova-robot nova-actor/g)?.length,1);
    assert.equal(html.includes("Tocar a Luma para charlar"),home);
    assert.equal(html.includes("Volver al paisaje de Luma"),!home);
    assert.ok(!html.includes("pet-choices"));
  }
});

test("una conjunción múltiple conserva todos los símbolos sin superponer cartas", () => {
  const transits = ["Sun","Moon","Mars","Venus","Saturn"].map(name =>
    ({name, longitude:0, sign:"Aries", signDegree:0, isRetrograde:false}));
  const natalChart = Object.fromEntries(["Sol","Luna","Asc","Marte","Saturno"].map(
    name=>[name,{sign:"Aries",deg:0}]));
  const html = renderToStaticMarkup(createElement(AstroWheel, {comparison:true, transits, natalChart}));
  const centers = Array.from(html.matchAll(/<circle cx="([^"]+)" cy="([^"]+)" r="10"/g), m => [+m[1],+m[2]]);
  assert.equal(centers.length,10);
  centers.forEach(([x,y],i) => {
    for (const [a,b] of centers.slice(i+1)) assert.ok(Math.hypot(a-x,b-y)>=21);
  });
});

test("las lecturas conservan la identidad del compañero y las anteriores muestran a Nova", () => {
  assert.equal(novaFor("luma").name, "Luma");
  assert.equal(novaFor("unknown").id, "classic");
  assert.equal(novaFor().number, "09");
});

test("el radar usa los grados y el signo del planeta del visor, sin inventar datos", () => {
  const sky = [{ name:"Moon", longitude: 42.75, sign:"Taurus", signDegree:12.75, isRetrograde:false }];
  const luma = NOVAS.find(nova=>nova.id==="luma")!;
  const signal = planetSignal(luma,sky);
  assert.equal(signal.position,"Luna en Tauro · 12° 45′");
  assert.match(signal.prompt,/de la Luna en la fecha del visor/);
  assert.ok(signal.prompt.endsWith(luma.question));
  assert.equal(planetSignal(NOVAS[0],sky),null);
  assert.equal(planetSignal(luma),null);
  assert.equal(planetSignal(luma,[{...sky[0],signDegree:NaN}]),null);
  assert.match(planetSignal(NOVAS[0],[{...sky[0],name:"Mercury",isRetrograde:true}]).position,/Mercurio.*℞/);
});

test("las reacciones se interrumpen al arrastrar y al terminar vuelven al estado del chat", () => {
  assert.equal(moodFor("idle",null,false,"sleeping"),"sleeping");
  assert.equal(moodFor("listening",null,false,"sleeping"),"listening");
  assert.equal(moodFor("scanning","star",true,"idle"),"dragging");
  assert.equal(moodFor("scanning","star",false,"idle"),"star");
  assert.equal(moodFor("speaking",null,false,"curious"),"speaking");
  assert.equal(moodFor("idle",null,false,"curious"),"curious");
});
