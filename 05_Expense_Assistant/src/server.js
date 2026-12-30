import 'dotenv/config';
import express from 'express';import {ChatGoogle} from '@langchain/google';import {createAgent} from 'langchain';import {tool} from '@langchain/core/tools';import {z} from 'zod';
import {totalExpenses,categoryExpenses,expenseBreakdown,budgetStatus} from './expenses.js';
export function makeApp(invoke){const app=express();app.use(express.json());app.post('/expenses/chat',async(req,res)=>{const v=z.object({prompt:z.string().trim().min(1)}).safeParse(req.body);if(!v.success)return res.status(400).json({error:'Invalid prompt'});try{const response=await invoke(v.data.prompt);return response?.trim()?res.json({response}):res.status(502).json({error:'Empty AI response'});}catch(e){console.error(e.message);return res.status(502).json({error:'AI unavailable'});}});return app;}
export function buildAgent(){
 if(!process.env.GEMINI_API_KEY)throw Error('GEMINI_API_KEY required');
 const mk=(name,description,fn,schema)=>tool(async args=>{console.log('[tool]',name,args);return JSON.stringify(fn(args));},{name,description,schema});
 const tools=[
  mk('get_total_expenses','Exact total spent in INR',()=>({amount:totalExpenses(),currency:'INR'}),z.object({})),
  mk('get_category_expenses','Look up recorded spend for a named category',({category})=>categoryExpenses(category),z.object({category:z.string().min(1)})),
  mk('get_expense_breakdown','Exact spending totals grouped by category',()=>({breakdown:expenseBreakdown(),currency:'INR'}),z.object({})),
  mk('get_budget_status','Exact remaining budget; optional proposed extra purchase amount for exact arithmetic',({proposedAmount=0})=>budgetStatus(proposedAmount),z.object({proposedAmount:z.number().finite().min(0).optional()}))
 ];
 const agent=createAgent({model:new ChatGoogle({model:process.env.GEMINI_MODEL||'gemini-2.5-flash',apiKey:process.env.GEMINI_API_KEY}),tools,systemPrompt:'You are a budgeting assistant. ALWAYS invoke one or more expense tools before quoting numbers or proposing grounded suggestions. JavaScript tool results are authoritative; never do independent arithmetic. Only fictional INR monthly budget data exists; missing categories are unrecorded. Do not invent amounts. All spending data is simulated.'});
 return async prompt=>{const result=await agent.invoke({messages:[{role:'user',content:prompt}]});const raw=result.messages?.at(-1)?.content;return typeof raw==='string'?raw.trim():Array.isArray(raw)?raw.filter(v=>v.type==='text').map(v=>v.text).join('\n').trim():'';};
}
if(process.argv[1]?.endsWith('/src/server.js'))makeApp(buildAgent()).listen(process.env.PORT||3005,()=>console.log('Expense assistant ready'));
