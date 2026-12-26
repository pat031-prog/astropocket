import {test} from "node:test";
import assert from "node:assert/strict";
import {calculateAspects, searchContacts} from "../services/astroMath";
import {snapshot,searchTransits} from "../server/ephemeris";
import {chartForLens,hellenistic,wholeSigns} from "../services/tradition";
import {calculateNatal} from "../server/natal";
import {normalizeAppearance,THEMES} from "../services/appearance";
import {readFileSync} from "node:fs";

test("cada tema tiene dos modos, con contraste de texto sobre fondos principales ≥ 4.5",()=>{
  const css=["light","worlds"].map(file=>readFileSync(new URL("../styles/"+file+".css",import.meta.url),"utf8")).join("\n");
  for(const {id} of THEMES) for(const mode of ["light","dark"] as const) {
    const block=css.split('[data-theme="'+id+'"][data-light="'+mode+'"] {').slice(1).map(s=>s.split("}")[0]).join(" ");
    const lum=(token:string)=>{
      const color=block.split("--"+token+":#").at(-1)!.slice(0,6);
      return 0.05+color.match(/../g)!.reduce((sum,c,i)=>{
        const x=parseInt(c,16)/255;
        return sum+[0.2126,0.7152,0.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
      },0);
    };
    for(const fg of ["ink","strong","reading-ink","muted","quiet","purple","green","cyan","amber","pink","on-key"])
      for(const bg of fg==="on-key"?["key"]:["panel","void","surface","raised","input","user-bg"]) {
        const ratio=lum(fg)/lum(bg);
        assert.ok(Math.max(ratio,1/ratio)>=4.5,[id,mode,fg,bg].join(" "));
      }
    assert.equal(normalizeAppearance({theme:id,light:mode}).light,mode);
  }
  assert.equal(normalizeAppearance({theme:"bloom"}).light,"light");
  assert.equal(normalizeAppearance({theme:"nebula"}).light,"dark");
});
test("las ocho versiones del paisaje incluyen los cuatro planos del mismo tamaño",()=>{
  for (const theme of THEMES) for (const mode of ["light","dark"]) for (const layer of ["sky","planet","shore","front"]){
    const file = new URL(`../public/worlds/${theme.id}-${mode}-${layer}.png`,import.meta.url);
    const png = readFileSync(file);
    assert.equal(png.toString("ascii",1,4),"PNG");
    assert.equal(png.readUInt32BE(16),544);
    assert.equal(png.readUInt32BE(20),272);
  }
});
test("la fase de un aspecto usa la velocidad instantánea aunque la Luna esté a segundos de la exactitud",()=>{
  const check=(longitude:number,speed:number)=>calculateAspects([{longitude,speed,name:"Moon",isRetrograde:speed<0,sign:"Aries",signDegree:0}],{Sol:{sign:"Aries",deg:0}})[0];
  assert.equal(check(359.9999,14).phase,"applying");
  assert.equal(check(90.001,-.6).phase,"applying");
  assert.equal(check(179.99,-.5).phase,"separating");
  assert.equal(check(180,1).phase,"exact");
  assert.equal(check(60.01,0).phase,"stationary");
});
test("conserva dos pasos separados por treinta minutos y divide en la estación", async()=>{
  const start=Date.parse("2026-02-01T00:00Z");
  const hour=(date:Date)=>(date.getTime()-start)/3600000;
  const result=await searchContacts({Sol:{sign:"Aries",deg:5}},new Date(start).toISOString(),new Date(start+21600000).toISOString(),["Mercury","Mercury"],undefined,
    (_,date)=>5+((hour(date)-3)**2-.0625)/100,(_,date)=>.48*(hour(date)-3));
  assert.equal(result.changes?.length,1);
  assert.deepEqual(result.events.map(e=>e.retrograde),[true,false]);
  assert.ok(Math.abs(Date.parse(result.events[1].date)-Date.parse(result.events[0].date)-1800000)<200);
});
test("fases principales de la Luna comparadas con USNO en 2026",async()=>{
  // https://aa.usno.navy.mil/calculated/moon/phases?year=2026
  const dates=["01-03T10:03","01-10T15:48","01-18T19:52","01-26T04:47"];
  const sky=await snapshot("2026-01-01T00:00:00Z",{});
  assert.deepEqual(sky.moon.upcoming.map(t=>t.angle),[180,270,0,90]);
  sky.moon.upcoming.forEach((t,i)=>assert.ok(Math.abs(Date.parse(t.date)-Date.parse("2026-"+dates[i]+":00Z"))<90000,t.date));
  assert.equal((await snapshot("2100-12-31T23:59:59Z",{})).moon.upcoming.length,0);
});
test("estaciones de Mercurio e ingreso solar de Aries detectados con Swiss",async()=>{
  const r=await searchTransits({},"2026-02-15T00:00Z","2026-03-30T00:00Z",["Mercury","Sun"]);
  const stations=r.changes!.filter(c=>c.kind==="station");
  assert.deepEqual(stations.map(s=>[s.date.slice(0,10),s.retrograde]),[["2026-02-26",true],["2026-03-20",false]]);
  assert.ok(r.changes!.some(c=>c.kind==="ingress" && c.planet==="Sun" && c.sign==="Aries" && c.date.startsWith("2026-03-20")));
});
test("signos enteros preservan el MC, invierten los lotes de noche y no mutan el mapa base",async()=>{
  const natal={Asc:{sign:"Piscis",deg:25},Sol:{sign:"Aries",deg:3},Luna:{sign:"Tauro",deg:2},MC:{sign:"Escorpio",deg:4}};
  const bySign=wholeSigns(natal)!;
  assert.deepEqual(bySign.cusps.slice(0,3),[330,0,30]);
  assert.equal(bySign.chart.MC.house,9);
  assert.equal("house" in natal.Sol,false);
  const day=hellenistic(natal,{sect:"day",sunElevation:22,borderline:false})!;
  const night=hellenistic(natal,{sect:"night",sunElevation:-22,borderline:false})!;
  assert.deepEqual(day.lots!.fortuna,night.lots!.espiritu);
  assert.equal(day.lots!.fortuna.house,2);
  assert.equal(day.ascendantRuler,"Jupiter");
  assert.equal(hellenistic(natal,{sect:"day",sunElevation:0.2,borderline:true})!.lots,null);
  assert.equal(hellenistic({Sol:natal.Sol}),null);
});
test("hora desconocida desactiva secta y casas, la lente helenística proyecta los tránsitos sobre la carta entera",async()=>{
  const data={date:"2000-01-01",time:"12:00",timeKnown:true,place:{id:"1",name:"Buenos Aires",country:"AR",latitude:-34.61,longitude:-58.38,zone:"America/Argentina/Buenos_Aires"},timeZone:"America/Argentina/Buenos_Aires",houseSystem:"P" as const};
  const {profile,natal}=await calculateNatal(data);
  assert.equal(profile.sect?.sect,"day");
  const lens=chartForLens(natal,profile,"HELLENISTIC");
  assert.equal(lens.system,"W");
  assert.deepEqual(lens.cusps,(await calculateNatal({...data,houseSystem:"W"})).profile.cusps);
  assert.equal(chartForLens(natal,profile,"MODERN").system,"P");
  const sky=await snapshot(profile.instant,lens.chart,lens.cusps);
  assert.equal(sky.transits[0].natalHouse,lens.chart.Sol.house);
  const unknown=await calculateNatal({...data,timeKnown:false});
  assert.equal(unknown.profile.sect,undefined);
  assert.equal(chartForLens(unknown.natal,unknown.profile,"HELLENISTIC").cusps,null);
});
