import test from "node:test";
import assert from "node:assert/strict";
import type { ChatMessage } from "../types";
import {revisit} from "../services/revisit";

const reading:ChatMessage={id:"x",role:"model",saved:true,timestamp:Date.parse("2026-01-02T01:15Z"),
  content:"**Un poco de calma.**",timeline:[{title:"Venus en trígono",body:"Venus",point:"Sol",type:"Trine",
    sign:"Leo",interpretation:"",dates:["2026-02-03T10:00Z","2026-02-01T01:00Z"],retro:[true,false]}]};

test("A saved contact uses the first future pass, then the last one that actually passed, in ART",()=>{
  const before=revisit(reading,reading.timestamp);
  assert.match(before.focus,/31\/1\/2026/);
  assert.match(before.draft,/observar/);
  const between=revisit(reading,Date.parse("2026-02-02T12:00Z"));
  assert.equal(between.focus,before.focus);
  assert.match(between.draft,/distinto/);
  assert.match(revisit(reading,Date.parse("2026-02-03T10:00Z")).focus,/3\/2\/2026/);
});
test("Revisiting a reading without a timeline quotes a short excerpt, never invents a contact",()=>{
  const result=revisit({...reading,timeline:undefined,content:reading.content+"a".repeat(500)},reading.timestamp);
  assert.match(result.focus,/1\/1\/2026/);
  assert.match(result.draft,/Un poco de calma/);
  assert.ok(result.draft.length<420);
});
test("The bookmark uses a complete first sentence when possible",()=>{
  const result=revisit({...reading,timeline:undefined,content:"**Miralo con calma.** ¿Cómo lo ves?"},reading.timestamp);
  assert.match(result.draft,/«Miralo con calma\.»/);
  assert.doesNotMatch(result.draft,/Cómo/);
});
