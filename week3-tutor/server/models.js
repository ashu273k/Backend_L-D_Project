import mongoose from 'mongoose';
const options={timestamps:true};
const conversationSchema=new mongoose.Schema({
 _id:{type:String,required:true},
 title:{type:String,required:true,maxlength:100}
},options);
const messageSchema=new mongoose.Schema({
 conversationId:{type:String,required:true,index:true,ref:'Conversation'},
 role:{type:String,required:true,enum:['user','assistant']},
 content:{type:String,required:true}
},options);
messageSchema.index({conversationId:1,createdAt:1,_id:1});
export const Conversation=mongoose.models.Conversation||mongoose.model('Conversation',conversationSchema);
export const Message=mongoose.models.Message||mongoose.model('Message',messageSchema);
