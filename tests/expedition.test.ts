import test from "node:test";
import assert from "node:assert/strict";
import {boardFor,playPath,recover,solution,walk} from "../services/expedition";
test("los 366 mapas son reproducibles y se pueden resolver con los tres cristales",()=>{
  for(let i=0;i<366;i++){
    const day=new Date(Date.UTC(2028,0,1+i)).toISOString().slice(0,10);
    const b=boardFor(day);
    assert.deepEqual(b,boardFor(day));
    const result=solution(b,{at:b.start,mask:0});
    assert.ok(result.length>=9&&result.length<=15);
    assert.deepEqual(playPath(b,result),{at:b.gate,mask:7});
    const first=playPath(b,result.slice(0,4));
    assert.equal(solution(b,first).length,result.length-4);
    assert.equal(walk(b,{at:3,mask:6},b.gate),undefined);
    assert.equal(walk(b,{at:5,mask:7},4),undefined);
  }
});
test("recuperación de una partida sin heredar decisiones de otro día",()=>{
  const day="2026-04-09",b=boardFor(day);
  const path=solution(b,{at:b.start,mask:0});
  const value={day,path,solved:true,sign:4,choice:1};
  assert.deepEqual(recover(b,day,JSON.stringify(value)),value);
  assert.equal(recover(b,day,JSON.stringify({...value,path:[4]})).solved,false);
  assert.equal(recover(b,day,JSON.stringify({...value,path:[]})).choice,undefined);
  assert.equal(recover(b,day,JSON.stringify({...value,day:"2024-02-15"})).choice,undefined);
});
