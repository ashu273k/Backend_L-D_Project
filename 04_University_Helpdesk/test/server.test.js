import { test } from 'node:test';import assert from 'node:assert/strict';import {lookup,makeApp} from '../src/server.js';
test('library policy',()=>assert.match(lookup(' LIBRARY ').information,/10 PM/));
test('attendance',()=>assert.match(lookup('attendance').information,/75%/));
test('fee deadline',()=>assert.match(lookup('fees').information,/December 5/));
test('unknown',()=>assert.equal(lookup('wifi').found,false));
test('case insensitivity',()=>assert.equal(lookup('SCHOLARSHIP').topic,'scholarship'));
test('invalid prompt 400',async()=>{const s=makeApp(async()=> 'ok').listen(0);try{const r=await fetch('http://127.0.0.1:'+s.address().port+'/helpdesk/chat',{method:'POST',headers:{'content-type':'application/json'},body:'{}'});assert.equal(r.status,400)}finally{s.close()}});
