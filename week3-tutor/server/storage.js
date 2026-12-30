import {Conversation,Message} from './models.js';
export function createMongoMemory(){
 return {
  async get(id){return (await Message.find({conversationId:id}).sort({createdAt:1,_id:1}).select('role content -_id').lean()).map(x=>({role:x.role,content:x.content}));},
  async saveTurn(id,prompt,response){
   // A multi-document write is not atomic without an explicit MongoDB transaction.
   await Conversation.updateOne({_id:id},{$setOnInsert:{title:prompt.slice(0,100)},$set:{updatedAt:new Date()}},{upsert:true});
   await Message.insertMany([{conversationId:id,role:'user',content:prompt},{conversationId:id,role:'assistant',content:response}],{ordered:true});
  },
  async list(){return (await Conversation.find({}).sort({updatedAt:-1}).select('_id title updatedAt').lean()).map(x=>({id:x._id,title:x.title,updatedAt:x.updatedAt}));},
  async messages(id){const conversation=await Conversation.exists({_id:id});if(!conversation)return null;return this.get(id);}
 };
}
