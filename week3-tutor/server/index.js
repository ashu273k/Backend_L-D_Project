import 'dotenv/config';
import mongoose from 'mongoose';import {createApp,createPersistentApp} from './app.js';import{createMapMemory}from'./memory.js';import{createModel}from'./ai.js';
const mode=process.env.MEMORY_MODE||'mongo';
if(mode==='mongo'){if(!process.env.MONGODB_URI)throw Error('MONGODB_URI required');await mongoose.connect(process.env.MONGODB_URI);}
const invoke=createModel();
const app=mode==='mongo'?createPersistentApp(invoke):createApp({invoke,memory:createMapMemory()});
app.listen(process.env.PORT||3013,()=>console.log('Week 3 tutor running with',mode,'memory'));
