import test from "node:test";
import assert from "node:assert/strict";
import {generateVAPIDKeys,generateRequestDetails} from "web-push";
import {randomBytes} from "node:crypto";
import {dailySky,digest,pushRoute,registration,sendDay} from "../server/push";
import {snapshot} from "../server/ephemeris";
import type {IncomingMessage} from "node:http";
const subscription={endpoint:"https://web.push.apple.com/"+randomBytes(48).toString("hex"),keys:{p256dh:generateVAPIDKeys().publicKey,auth:randomBytes(16).toString("base64url")}};
const settings={mission:true,transits:true};
const entry={subscription,settings};
test("acepta Web Push con claves válidas y rechaza destinos no autorizados y datos extra",()=>{
  assert.ok(registration.safeParse(entry).success);
  for(const endpoint of ["http://web.push.apple.com/test","https://web.push.apple.com.attacker.test/test","https://localhost/","https://web.push.apple.com@localhost/example12345678"]){
    assert.ok(!registration.safeParse({subscription:{...subscription,endpoint},settings}).success);
  }
  assert.ok(!registration.safeParse({...entry,settings:{...settings,chat:"x"}}).success);
  assert.ok(!registration.safeParse({...entry,settings:{mission:true,transits:false,lights:[0,90]}}).success);
  const request=generateRequestDetails(subscription,"prueba",{vapidDetails:{subject:"https://example.org",...generateVAPIDKeys()},topic:"nova-test"});
  assert.ok(request.body?.length);
  assert.ok(!request.body?.toString().includes("prueba"));
});
test("cron privado y permiso de envío independiente de las claves de IA",async()=>{
  const cron=await pushRoute("daily",{method:"GET",headers:{}} as IncomingMessage,async()=>entry);
  assert.equal(cron.status,401);
  const cross=await pushRoute("subscribe",{method:"POST",headers:{}} as IncomingMessage,async()=>entry);
  assert.equal(cross.status,403);
});
test("un contacto de Saturno calculado por Swiss tiene prioridad, sin usar una carta de ejemplo",async()=>{
  const sky=await dailySky(new Date("2026-06-10T12:46:00Z"));
  assert.equal(sky.from,"2026-06-10T12:00:00.000Z");
  const target=await snapshot("2026-06-10T17:00:00Z",{});
  const lon=target.transits.find(t=>t.name==="Saturn")!.longitude;
  const d=await digest(sky,{...settings,lights:[lon,1]});
  assert.match(d!.message.body,/Saturno.*Sol natal/);
  assert.match(d!.message.body,/Jugá con/);
  assert.equal(d!.message.target,"avisos");
  const quiet=await digest({...sky,global:undefined},{mission:false,transits:true});
  assert.equal(quiet,undefined);
  assert.equal((await digest(sky,{mission:true,transits:false}))?.message.target,"mision");
});
test("un envío diario por dispositivo, reintento y descarte de la suscripción vencida",async()=>{
  const sky=await dailySky(new Date("2026-02-17T12:00:00Z"));
  const item=await digest(sky,{mission:false,transits:true});
  assert.match(item!.message.body,/Luna nueva/);
  let count=0,removed=false;
  let stored:typeof entry&{day?:string}=entry;
  const io:NonNullable<Parameters<typeof sendDay>[2]>={
    read:async()=>({entry:stored,etag:"e"}),
    save:async(_,value)=>{stored=value;},
    deliver:async()=>{count++;return true;},
    remove:async()=>{removed=true;}
  };
  assert.equal(await sendDay("test",sky,io),"sent");
  assert.equal(await sendDay("test",sky,io),"skipped");
  assert.equal(count,1);
  stored=entry;
  assert.equal(await sendDay("test",sky,{...io,deliver:async()=>{throw Error();}}),"failed");
  assert.equal(stored.day,undefined);
  assert.equal(await sendDay("test",sky,{...io,deliver:async()=>false}),"expired");
  assert.ok(removed);
});
