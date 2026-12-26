import {test} from "node:test";
import assert from "node:assert/strict";
import ICAL from "ical.js";
import {NATAL_DATA} from "../constants";
import {asCalendar} from "../services/clubCalendar";
import {clubLink,comparePasses,dailyMission,decodePass,encodePass,followEvent,inner,isDue,pairedEvents,readBook,ringAt,sharedSky,type Beacon} from "../services/club";
import {companions} from "../services/personality";
import {calculateAspects} from "../services/astroMath";
import type {TransitEvent,SkySnapshot} from "../types";

const code=encodePass(NATAL_DATA,"luma",true)!;
const pass=decodePass(code)!;
const partner=decodePass("A11-02k0b923l1v52j5")!;
const instant="2026-12-26T14:00:00.000Z";
const sky:SkySnapshot={date:instant,engine:{name:"Swiss",version:"2"},transits:[{name:"Moon",longitude:280.5,sign:"Capricorn",signDegree:10.5,isRetrograde:false}],aspects:[]};

test("el pase contiene sólo cinco longitudes redondeadas y su vista previa coincide con el enlace",()=>{
  assert.deepEqual(Object.keys(pass.chart),inner);
  assert.equal(pass.chart.Sol.deg,10.5);
  assert.equal(pass.example,true);
  assert.equal(pass.design,"luma");
  assert.deepEqual(decodePass(clubLink(code,"https://example.org/?s=secret#carta=personal")),pass);
  assert.equal(clubLink(code,"https://example.org/?s=secret#carta=personal"),"https://example.org/#orbita="+code);
  assert.equal(encodePass({Sol:NATAL_DATA.Sol},"mimo",false),null);
  const wrap=encodePass({...NATAL_DATA,Marte:{sign:"Piscis",deg:29.9999}},"bit",false)!;
  assert.deepEqual(decodePass(wrap)!.chart.Marte,{sign:"Aries",deg:0});
  for(const invalid of ["A11-zzz0b923l1v52j5",code+"#","",code+"-1","A89-"+code.slice(4)])assert.equal(decodePass(invalid),null);
});
test("sinastría parcial y evento compartido usan orbes reales en ambos sentidos",()=>{
  const matches=comparePasses(pass,partner);
  assert.ok(matches.every(a=>a.orb<=4));
  assert.ok(matches.find(a=>a.transitingPlanet==="Sol"&&a.natalPlanet==="Luna"&&a.type==="Trine"&&a.orb===0));
  assert.equal(matches.length,comparePasses(partner,pass).length);
  const contact=sharedSky(pass,partner,sky);
  assert.ok(contact&&contact.a.orb<=2&&contact.b.orb<=2);
  const sample:TransitEvent={id:"a",date:instant,transitingPlanet:"Moon",natalPlanet:"Sol",type:"Conjunction",longitude:280.5,retrograde:false,orb:0};
  const common=pairedEvents([sample,{...sample,id:"b"}],partner,false);
  assert.equal(common.length,1);
  assert.match(common[0].title,/Luna.*tu Sol.*su Luna/);
  assert.ok(common[0].example);
  assert.deepEqual(pairedEvents([{...sample,longitude:13.5}],partner,false),[]);
});
test("cada jornada argentina tiene un guía y una insignia y las cartas de ejemplo no reciben aspectos personales",()=>{
  const designs=Array.from({length:6},(_,i)=>dailyMission(new Date(Date.parse(instant)+i*86400000).toISOString(),sky,true).design);
  assert.deepEqual(new Set(designs),new Set(companions));
  const updated={...sky,aspects:calculateAspects(sky.transits,pass.chart)};
  assert.equal(dailyMission("2026-12-27T02:59:59Z",sky,true).design,designs[0]);
  assert.equal(dailyMission("2026-12-27T03:00:00Z",sky,true).design,designs[1]);
  assert.match(dailyMission(instant,updated,false).detail,/Sol natal/);
  assert.doesNotMatch(dailyMission(instant,updated,true).detail,/natal/);
});
test("los avisos reemplazan duplicados y recuerdan los vencidos al volver",()=>{
  const item:Beacon={date:instant,title:"Luna llena en Leo",kind:"moon"};
  const t=Date.parse(instant);
  const earlier=t-86401000;
  const first=followEvent([],item,0,earlier);
  const updated=followEvent(first,item,15,earlier);
  assert.equal(updated.length,1);
  assert.equal(ringAt(updated[0]),t-900000);
  assert.equal(isDue(updated[0],t-900001),false);
  assert.equal(isDue(updated[0],t-900000),true);
  assert.equal(isDue(updated[0],t+86400000),true);
  assert.equal(isDue({...updated[0],seen:true},t+86400000),false);
  assert.throws(()=>followEvent([],item,15,t-5));
  assert.throws(()=>followEvent([],item,0,t));
  const saved=readBook(JSON.stringify({alerts:[...updated,{}],friends:[{code,alias:"Luma"}],log:["2026-12-20","x","2026-12-20"]}));
  assert.equal(saved.alerts.length,1);
  assert.equal(saved.log.length,1);
  assert.equal(saved.friends.length,1);
  assert.deepEqual(readBook("null").alerts,[]);
});
test("el calendario conserva fecha y alarma UTC y omite los parámetros privados",()=>{
  for(const lead of [0,15,60,1440]){
    const calendar=asCalendar({date:instant,title:"Venus en trígono a Plutón natal",kind:"contact",seen:false,lead},"https://example.org/?s=clave#orbita=privado");
    assert.doesNotMatch(calendar,/clave|privado/);
    const parsed=new ICAL.Component(ICAL.parse(calendar));
    const event=parsed.getFirstSubcomponent("vevent")!;
    assert.equal(new ICAL.Event(event).startDate.toJSDate().toISOString(),instant);
    const alarm=event.getFirstSubcomponent("valarm")!;
    assert.equal((alarm.getFirstPropertyValue("trigger") as InstanceType<typeof ICAL.Duration>).toSeconds(),lead? -60*lead:0);
  }
});
