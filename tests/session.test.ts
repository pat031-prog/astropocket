import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer, request } from "node:http";
import type { AddressInfo } from "node:net";
import { createApiMiddleware } from "../server/api";
import { AI_MODELS, DEFAULT_MODEL } from "../services/aiModels";

test("el modo público nunca usa la clave del dueño y valida por visitante",async()=>{
  const seen:string[]=[];
  const middleware=createApiMiddleware(process.cwd(),{remote:true,env:{DEEPINFRA_API_KEY:"owner-must-never-be-used",DEEPINFRA_MODEL:DEFAULT_MODEL},fetch:(async(url,options)=>{
    assert.equal(String(url),"https://api.deepinfra.com/v1/openai/models");
    const key=new Headers(options?.headers).get("Authorization")!.replace(/^Bearer /,"");seen.push(key);
    if(key==="unavailable-catalog")return new Response("{}",{status:503});
    if(key==="missing-permission")return new Response("{}",{status:403});
    return new Response(JSON.stringify({data:AI_MODELS.map(model=>({id:model.id}))}),{status:key==="rejected-visitor-key"?401:200});
  }) as typeof fetch});
  const server=createServer((req,res)=>void middleware(req,res));
  await new Promise<void>(r=>server.listen(0,"127.0.0.1",r));
  const base=`http://127.0.0.1:${(server.address()as AddressInfo).port}`;
  try {
    const state=await(await fetch(base+"/api/status")).json();
    assert.equal(state.demo,true);assert.equal(state.configured,false);assert.equal(state.localAvailable,false);
    assert.equal((await fetch(base+"/api/session",{method:"POST",headers:{"Content-Type":"application/json"},body:'{"useLocal":true}'})).status,401);
    const connect=(key:string,model=DEFAULT_MODEL)=>fetch(base+"/api/session",{method:"POST",headers:{"Content-Type":"application/json","x-astropocket-key":key,"x-astropocket-model":model},body:"{}"});
    assert.equal((await connect("first-visitor-key")).status,200);
    const switched=await(await connect("second-visitor-key",AI_MODELS[2].id)).json();
    assert.equal(switched.model,AI_MODELS[2].id);
    assert.equal((await connect("rejected-visitor-key")).status,401);
    assert.equal((await connect("sk-ant-old-provider-key")).status,401);
    assert.equal((await connect("first-visitor-key","external/model" as typeof DEFAULT_MODEL)).status,400);
    assert.deepEqual(seen,["first-visitor-key","second-visitor-key","rejected-visitor-key"]);
    const unavailable=await connect("unavailable-catalog");
    assert.equal(unavailable.status,502);
    assert.doesNotMatch((await unavailable.json()).error,/clave/i);
    assert.equal((await connect("missing-permission")).status,403);
    assert.equal((await fetch(base+"/api/config",{method:"POST"})).status,405);
    const body={messages:[{role:"user",content:"Hola"}],natal:{Sol:{sign:"Aries",deg:0}},profileName:"Demo",date:"2026-10-18T12:00:00-03:00",mode:"MODERN"};
    assert.equal((await fetch(base+"/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)})).status,401);
    const voice=(key?:string,text="Hola")=>fetch(base+"/api/voice",{method:"POST",headers:{"Content-Type":"application/json",...(key?{"x-astropocket-key":key}:{})},body:JSON.stringify({text,voice:"ef_dora"})});
    assert.equal((await voice()).status,401);
    assert.equal((await voice("rejected-visitor-key")).status,401);
    assert.equal((await voice("first-visitor-key","x".repeat(241))).status,400);
    assert.equal((await fetch(base+"/api/status",{headers:{Origin:"https://external.example"}})).status,403);
    assert.ok(!JSON.stringify(state).includes("owner-must-never-be-used"));
  } finally {await new Promise<void>(r=>server.close(()=>r()));}
});
