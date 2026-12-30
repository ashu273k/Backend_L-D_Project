import'dotenv/config';import mongoose from'mongoose';import{createApp}from'./app.js';import{buildAI}from'./ai.js';
if(!process.env.MONGODB_URI)throw Error('MONGODB_URI required');
await mongoose.connect(process.env.MONGODB_URI);
createApp(buildAI()).listen(process.env.PORT||3012,()=>console.log('Week 2 MERN backend ready'));
