import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { createApiMiddleware } from "../server/api";
import { AI_MODELS } from "../services/aiModels";

function completion(model: string, delta: unknown, finishReason: string) {
  const chunk = (content: unknown, finish: string | null) => ({
    id: "mock-completion", object: "chat.completion.chunk", created: 0, model,
    choices: [{ index: 0, delta: content, finish_reason: finish }],
  });
  return new Response([chunk(delta, null), chunk({}, finishReason)].map(value => "data: " + JSON.stringify(value) + "\n\n").join("") + "data: [DONE]\n\n", {
    headers: { "Content-Type": "text/event-stream" },
  });
}

test("Río solicita español rioplatense con la clave del visitante y devuelve audio sin caché", async () => {
  const sample = Buffer.from("ID3" + "test".repeat(80));
  const middleware = createApiMiddleware(process.cwd(), {remote:true, fetch:(async (url, options) => {
    assert.equal(String(url),"https://api.deepinfra.com/v1/inference/Qwen/Qwen3-TTS-VoiceDesign");
    assert.equal(new Headers(options?.headers).get("Authorization"), "Bearer test-only-visitor-key");
    const data = JSON.parse(String(options?.body));
    assert.equal(data.language,"Spanish");
    assert.match(data.voice,/Rioplatense/);
    assert.equal(data.input,"Hola");
    return Response.json({audio:"data:audio/mpeg;base64,"+sample.toString("base64")});
  }) as typeof fetch});
  const server = createServer((req,res) => void middleware(req,res));
  await new Promise<void>(resolve => server.listen(0,"127.0.0.1",resolve));
  try {
    const response = await fetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}/api/voice`,{
      method:"POST",headers:{"Content-Type":"application/json","x-astropocket-key":"test-only-visitor-key"},
      body:JSON.stringify({text:"Hola",voice:"rio"}),
    });
    assert.equal(response.status,200);
    assert.equal(response.headers.get("content-type"),"audio/mpeg");
    assert.equal(response.headers.get("cache-control"),"no-store");
    assert.deepEqual(Buffer.from(await response.arrayBuffer()),sample);
  } finally {await new Promise<void>(resolve => server.close(() => resolve()));}
});

test("el reparto usa el timbre de cada compañero y rechaza perfiles desconocidos antes de llamar al proveedor",async()=>{
  let calls=0;
  const middleware=createApiMiddleware(process.cwd(),{remote:true,fetch:(async(url,options)=>{
    calls++;
    assert.equal(String(url),"https://api.deepinfra.com/v1/inference/Qwen/Qwen3-TTS");
    assert.equal(new Headers(options?.headers).get("Authorization"),"Bearer test-only-visitor-key");
    const data=JSON.parse(String(options?.body));
    assert.equal(data.voice,"Aiden");
    assert.match(data.instruct,/Rioplatense.*playful/);
    assert.equal(data.language,"Spanish");
    return Response.json({audio:Buffer.from("ID3"+"test".repeat(80)).toString("base64")});
  }) as typeof fetch});
  const server=createServer((req,res)=>void middleware(req,res));
  await new Promise<void>(resolve=>server.listen(0,"127.0.0.1",resolve));
  try{
    const send=(companion:string)=>fetch("http://127.0.0.1:"+(server.address() as AddressInfo).port+"/api/voice",{
      method:"POST",headers:{"Content-Type":"application/json","x-astropocket-key":"test-only-visitor-key"},
      body:JSON.stringify({text:"Hola",voice:"cast",companion}),
    });
    assert.equal((await send("bit")).status,200);
    assert.equal((await send("no-existe")).status,400);
    assert.equal(calls,1);
  }finally{await new Promise<void>(resolve=>server.close(()=>resolve()));}
});

for (const selected of AI_MODELS) test(`${selected.name}: el proveedor recibe la clave del visitante y cierra la lectura después de Swiss`, async () => {
  const calls: Record<string, any>[] = [];
  const middleware = createApiMiddleware(process.cwd(), { remote: true, fetch: (async (url, options) => {
    assert.equal(String(url), "https://api.deepinfra.com/v1/openai/chat/completions");
    assert.equal(new Headers(options?.headers).get("Authorization"), "Bearer test-only-visitor-key");
    const body = JSON.parse(String(options?.body));
    calls.push(body);
    assert.match(body.messages.find((m:any)=>m.role==="system").content,/Sos Volt, compañero de AstroPocket/);
    assert.equal(body.model, selected.id);
    assert.equal(body.reasoning_effort, "low");
    if (calls.length === 1) return completion(selected.id, { tool_calls: [{ index: 0, id: "call-sky", type: "function", function: {
      name: "skyAtDate", arguments: JSON.stringify({ date: "2026-12-22T12:00:00Z" }),
    } }] }, "tool_calls");
    const result = body.messages.find((message: any) => message.role === "tool");
    assert.ok(result);
    assert.match(result.content, /Swiss Ephemeris/);
    assert.match(result.content, /2026-12-22/);
    return completion(selected.id, { content: "El cielo está calculado. Esta es la lectura final, separada de la interpretación simbólica. En tu carta, el Sol en cuadratura con la Luna es un ejemplo." }, "stop");
  }) as typeof fetch });
  const server = createServer((req, res) => void middleware(req, res));
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
  try {
    const response = await fetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}/api/chat`, {
      method: "POST", headers: { "Content-Type": "application/json", "x-astropocket-key": "test-only-visitor-key", "x-astropocket-model": selected.id },
      body: JSON.stringify({ companion:"pocket", messages: [{ role: "user", content: "Calculá el cielo y explicame la cuadratura de mi carta natal con un dibujo." }], natal: { Sol: { sign: "Aries", deg: 0 },Luna:{sign:"Cáncer",deg:0} }, profileName: "Prueba", mode: "MODERN", date: "2026-12-22T12:00:00Z" }),
    });
    assert.equal(response.status, 200);
    const events = (await response.text()).trim().split("\n").map(line => JSON.parse(line));
    assert.ok(events.some(event => event.type === "sky"));
    assert.ok(events.some(event=>event.type==="drawing"&&event.drawing.source==="natal"&&event.drawing.angle===90));
    assert.ok(events.some(event => event.type === "text" && event.text.includes("lectura final")));
    assert.ok(!events.some(event => event.type === "error"));
    assert.equal(events.at(-1).type, "done");
    assert.equal(calls.length, 2);
  } finally { await new Promise<void>(resolve => server.close(() => resolve())); }
});
