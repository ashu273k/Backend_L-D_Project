import express from 'express';
import {z} from 'zod';
import {createMapMemory} from './memory.js';
import {createMongoMemory} from './storage.js';
const idSchema=z.string().min(1).max(100).regex(/^[a-zA-Z0-9_-]+$/);
const bodySchema=z.object({conversationId:idSchema,prompt:z.string().trim().min(1)});
export function createApp({invoke,memory=createMapMemory(),persistent=null}){
 const app=express();app.use(express.json());
 const chatHandler=async(req,res)=>{
  const parsed=bodySchema.safeParse(req.body);
  if(!parsed.success)return res.status(400).json({error:'Invalid conversationId or prompt'});
  const {conversationId,prompt}=parsed.data;
  let history;
  try{history=await memory.get(conversationId);}
  catch(e){console.error('History query failed',e.message);return res.status(500).json({error:'Database unavailable'});}
  let response;
  try{response=await invoke([...history,{role:'user',content:prompt}]);if(!response?.trim())throw Error('Empty model response');}
  catch(e){console.error('Tutor model failed',e.message);return res.status(502).json({error:'Model unavailable or returned empty output'});}
  try{await memory.saveTurn(conversationId,prompt,response);}
  catch(e){console.error('History save failed',e.message);return res.status(500).json({error:'Unable to save conversation'});}
  return res.json({conversationId,response});
 };
 app.post('/api/tutor/chat',chatHandler);
 app.post('/api/ai/chat',chatHandler);
 app.post('/api/tutor/stateless',async(req,res)=>{
  const parsed=bodySchema.safeParse(req.body);
  if(!parsed.success)return res.status(400).json({error:'Invalid conversationId or prompt'});
  try{const response=await invoke([{role:'user',content:parsed.data.prompt}]);return response?.trim()?res.json({conversationId:parsed.data.conversationId,response}):res.status(502).json({error:'Empty model answer'});}
  catch(e){return res.status(502).json({error:'Model unavailable'});}
 });
 app.delete('/api/tutor/conversations/:id',async(req,res)=>{
  if(!idSchema.safeParse(req.params.id).success)return res.status(400).json({error:'Invalid ID'});
  // Map-only endpoint: never delete durable Mongo history through this demo route.
  if(persistent)return res.status(409).json({error:'Clear is only supported in the in-memory demo'});
  memory.clear(req.params.id);return res.sendStatus(204);
 });
 app.get('/api/conversations',async(req,res)=>{
  if(!persistent)return res.status(503).json({error:'Persistent storage disabled'});
  try{return res.json(await persistent.list());}catch(e){return res.status(500).json({error:'Database unavailable'});}
 });
 app.get('/api/conversations/:id/messages',async(req,res)=>{
  if(!persistent)return res.status(503).json({error:'Persistent storage disabled'});
  if(!idSchema.safeParse(req.params.id).success)return res.status(400).json({error:'Invalid ID'});
  try{const messages=await persistent.messages(req.params.id);return messages===null?res.status(404).json({error:'Conversation not found'}):res.json({conversationId:req.params.id,messages});}
  catch(e){return res.status(500).json({error:'Database unavailable'});}
 });
 return app;
}
export function createPersistentApp(invoke){const storage=createMongoMemory();return createApp({invoke,memory:storage,persistent:storage});}
