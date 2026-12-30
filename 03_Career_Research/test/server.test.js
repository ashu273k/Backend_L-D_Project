import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeApp, finalText } from '../src/server.js';
async function request(body, invoke = async () => 'Research-backed roadmap') {
 const server = makeApp(invoke).listen(0);
 try {
  const r = await fetch('http://127.0.0.1:' + server.address().port + '/career/analyze', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  return { status:r.status, data: await r.json() };
 } finally { server.close(); }
}
const base = { targetRole:'Backend Developer', currentSkills:['Node.js'], experienceLevel:'Fresher', location:'India' };
test('valid profile',async()=> assert.equal((await request(base)).status,200));
test('empty skills allowed',async()=> assert.equal((await request({...base,currentSkills:[]})).status,200));
test('missing role 400',async()=> assert.equal((await request({...base,targetRole:''})).status,400));
test('invalid skills 400',async()=> assert.equal((await request({...base,currentSkills:'JS'})).status,400));
test('empty output 502',async()=> assert.equal((await request(base,async()=>'' )).status,502));
test('failed research 502',async()=> assert.equal((await request(base,async()=>{throw Error('search down')})).status,502));
test('extract text',()=>assert.equal(finalText({messages:[{content:[{type:'text',text:'OK'}]}]}),'OK'));
