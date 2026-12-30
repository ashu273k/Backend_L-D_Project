import{test}from'node:test';import assert from'node:assert/strict';import{createSharedArrayDemo,createMapMemory}from'../server/memory.js';import{createApp}from'../server/app.js';
const mem=createMapMemory();
test('map starts empty',()=>assert.deepEqual(mem.get('a'),[]));
test('separate ids',()=>{mem.saveTurn('a','I like JS','Great');mem.saveTurn('b','I like Python','Great');assert.equal(mem.get('a')[0].content,'I like JS');assert.equal(mem.get('b')[0].content,'I like Python');});
test('clearing A does not clear B',()=>{mem.clear('a');assert.equal(mem.get('a').length,0);assert.equal(mem.get('b').length,2)});
test('shared array leaks synthetic conversation content',()=>{const a=createSharedArrayDemo();a.append('a','user','JavaScript');assert.equal(a.history()[0].content,'JavaScript');});
async function call(app,path,body){const server=app.listen(0);try{const res=await fetch('http://127.0.0.1:'+server.address().port+path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});return{status:res.status,body:await res.json()};}finally{server.close();}}
test('success stores both messages once',async()=>{const m=createMapMemory();const a=createApp({memory:m,invoke:async msgs=>'reply to '+msgs.at(-1).content});const r=await call(a,'/api/tutor/chat',{conversationId:'c1',prompt:'hello'});assert.equal(r.status,200);assert.equal(m.get('c1').length,2);});
test('missing id is rejected',async()=>{const a=createApp({invoke:async()=> 'ok'});assert.equal((await call(a,'/api/tutor/chat',{conversationId:'bad id',prompt:'hi'})).status,400)});
test('model error does not persist messages',async()=>{const m=createMapMemory();const a=createApp({memory:m,invoke:async()=>{throw Error('offline')}});assert.equal((await call(a,'/api/tutor/chat',{conversationId:'c1',prompt:'hi'})).status,502);assert.equal(m.get('c1').length,0)});
test('stateless does not persist',async()=>{const m=createMapMemory();const a=createApp({memory:m,invoke:async()=> 'fine'});assert.equal((await call(a,'/api/tutor/stateless',{conversationId:'c2',prompt:'hi'})).status,200);assert.equal(m.get('c2').length,0)});
