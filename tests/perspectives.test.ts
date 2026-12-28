import test from "node:test";
import assert from "node:assert/strict";
import {perspective} from "../services/perspectives";
import type {SkySnapshot,NatalProfile} from "../types";
const sky:SkySnapshot={date:"2026-10-17T12:00:00Z",engine:{name:"test",version:"1"},
  transits:[{name:"Mercury",sign:"Aries",longitude:14,signDegree:14,isRetrograde:false}],
  aspects:[{type:"Square",natalPlanet:"Luna",transitingPlanet:"Mercury",nature:"Hard",angleDiff:89,orb:1}],
  moon:{elongation:270,phase:"Cuarto menguante",upcoming:[
    {date:"2026-10-16T02:00Z",phase:"Pasada",angle:90,sign:"Leo",signDegree:5},
    {date:"2026-10-19T02:00Z",phase:"Luna nueva",angle:0,sign:"Leo",signDegree:5}
  ]}};
const data:Parameters<typeof perspective>[1]={
  sky,design:"classic",example:false,chart:{Sol:{sign:"Aries",deg:1},Luna:{sign:"Cáncer",deg:15},Asc:{sign:"Leo",deg:3}},
  profile:null,mode:"HELLENISTIC",messages:[{id:"q",role:"user",timestamp:0,content:"Tengo una entrevista"}]
};
test("hoy toma el tema de la charla y separa los contactos del cielo de ejemplo",()=>{
  const actual=perspective("today",data);
  assert.match(actual.heading,/Entrevista/);
  assert.match(actual.fact,/cuadratura a Luna natal/);
  assert.doesNotMatch(perspective("today",{...data,example:true}).fact,/natal/);
  assert.equal(perspective("today",{...data,sky:null}).prompt,undefined);
});
test("sin hora confirmada no se interpreta el regente ni la secta",()=>{
  assert.equal(perspective("lord",data).prompt,undefined);
  const profile={birth:{timeKnown:true},cusps:Array(12).fill(0),sect:{sect:"day",borderline:true}} as NatalProfile;
  const lord=perspective("lord",{...data,profile});
  assert.match(lord.fact,/Sol en casa 9/);
  assert.doesNotMatch(lord.detail,/diurna|nocturna/);
});
test("la fase siguiente usa el horario argentino y las luminarias usan la carta",()=>{
  assert.match(perspective("natal",data).fact,/Fuego y agua/);
  const moon=perspective("moon",data);
  assert.match(moon.detail,/Luna nueva.*18.*23:00/);
  assert.equal(moon.angle,270);
});
