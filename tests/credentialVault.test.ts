import "fake-indexeddb/auto";
import { test } from "node:test";
import assert from "node:assert/strict";
import { rememberConnection,recallConnection,forgetConnection } from "../services/credentialVault";
import { AI_MODELS } from "../services/aiModels";
test("recordar una clave conserva sólo texto cifrado, permite recuperarla y la elimina al desconectar",async()=>{
  const secret="deepinfra-test-only-never-a-real-key";
  await rememberConnection({kind:"key",key:secret});
  const db=await new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open("astropocket-deepinfra-connection-v1");r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
  const values=await new Promise<unknown[]>((resolve,reject)=>{const r=db.transaction("vault").objectStore("vault").getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
  db.close();
  assert.ok(!JSON.stringify(values).includes(secret));
  const key=values.find(v=>v instanceof CryptoKey) as CryptoKey;
  assert.equal(key.extractable,false);
  assert.deepEqual(await recallConnection(),{kind:"key",key:secret});
  await forgetConnection();assert.equal(await recallConnection(),null);
  await rememberConnection({kind:"local"});assert.deepEqual(await recallConnection(),{kind:"local"});
  await forgetConnection();
});
test("la conexión DeepInfra conserva el modelo y no recupera la bóveda antigua de Anthropic",async()=>{
  const legacy=await new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open("astropocket-connection-v1",1);r.onupgradeneeded=()=>r.result.createObjectStore("vault");r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
  await new Promise<void>((resolve,reject)=>{const t=legacy.transaction("vault","readwrite");t.objectStore("vault").put({kind:"local"},"connection");t.oncomplete=()=>resolve();t.onerror=()=>reject(t.error);});
  legacy.close();
  assert.equal(await recallConnection(),null);
  const connection={kind:"key" as const,key:"test-only-deepinfra-token",model:AI_MODELS[2].id};
  await rememberConnection(connection);
  assert.deepEqual(await recallConnection(),connection);
  await forgetConnection();
});
