import 'dotenv/config';import express from'express';import{ChatGoogle}from'@langchain/google';import{TavilySearch}from'@langchain/tavily';import{createAgent}from'langchain';import{tool}from'@langchain/core/tools';import{z}from'zod';import{searchProduct,filterProducts,checkStock}from'./catalog.js';
export function makeApp(invoke){const app=express();app.use(express.json());app.post('/shopping/chat',async(req,res)=>{const v=z.object({prompt:z.string().trim().min(1)}).safeParse(req.body);if(!v.success)return res.status(400).json({error:'Invalid prompt'});try{const response=await invoke(v.data.prompt);return response?.trim()?res.json({response}):res.status(502).json({error:'Empty AI response'});}catch(e){console.error(e.message);return res.status(502).json({error:'Search or AI unavailable'});}});return app;}
export function buildAgent(){
 if(!process.env.GEMINI_API_KEY||!process.env.TAVILY_API_KEY)throw Error('GEMINI_API_KEY and TAVILY_API_KEY required');
 const mk=(name,description,fn,schema)=>tool(async args=>{console.log('[tool]',name,args);return JSON.stringify(fn(args));},{name,description,schema});
 const tools=[
  mk('search_product','Find fictional store products by name',({productName})=>searchProduct(productName),z.object({productName:z.string().min(1)})),
  mk('filter_products','Apply category, inclusive max INR price and minimum RAM filters in store catalog',args=>filterProducts(args),z.object({category:z.string().min(1),maxPrice:z.number().nonnegative().optional(),minRamGB:z.number().nonnegative().optional()})),
  mk('check_stock','Check fictional store stock by product name',({productName})=>checkStock(productName),z.object({productName:z.string().min(1)})),
  new TavilySearch({maxResults:5,searchDepth:'basic'})
 ];
 const agent=createAgent({model:new ChatGoogle({model:process.env.GEMINI_MODEL||'gemini-2.5-flash',apiKey:process.env.GEMINI_API_KEY}),tools,systemPrompt:'You are a shopping assistant for a FICTIONAL INR-priced store. Use custom tools to retrieve store prices and stock; recommend only stock > 0 for immediate purchase. For online market comparisons and current external prices, use Tavily search and cite retrieved URLs only. Never confuse fictional internal prices with real market offers. Model identifiers are incomplete: explain comparison limitations and avoid unsupported price claims. Do not invoke external search for routine store questions.'});
 return async prompt=>{const result=await agent.invoke({messages:[{role:'user',content:prompt}]});const raw=result.messages?.at(-1)?.content;return typeof raw==='string'?raw.trim():Array.isArray(raw)?raw.filter(v=>v.type==='text').map(v=>v.text).join('\n').trim():'';};
}
if(process.argv[1]?.endsWith('/src/server.js'))makeApp(buildAgent()).listen(process.env.PORT||3006,()=>console.log('Shopping advisor ready'));
