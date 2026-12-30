import express from 'express';import mongoose from 'mongoose';import{z}from'zod';
import{StudyGoal,StudyPlan,InterviewProfile,PracticeSet,AnswerReview,Rubric,Submission,Review}from'./models.js';
import{goal,profile,rubric,submission,id,text,short,parse,requireEntity,daysInclusive}from'./validate.js';
const handler=fn=>async(req,res)=>{try{await fn(req,res);}catch(e){const status=e.status|| (e.name==='ValidationError'?400:500);if(status===500)console.error('Database or application error:',e.message);if(status===502)console.error('AI error:',e.message);res.status(status).json({error:status===500?'Database or server failure':status===502?'AI provider failed or returned empty output':e.message,...(e.details?{details:e.details}:{})});}};
const aiCall=async(invoke,kind,data)=>{try{const out=await invoke(kind,data);if(typeof out!=='string'||!out.trim())throw Error('Empty AI response');return out.trim();}catch(e){throw Object.assign(Error('AI failure'),{status:502});}};
export function createApp(invoke){
 const app=express();app.use(express.json({limit:'200kb'}));
 // Week 2 Assignment 01: goal preview and confirm without implicit saving.
 app.post('/api/goals',handler(async(req,res)=>{const v=parse(goal,req.body);const result=await StudyGoal.create(v);res.status(201).json(result);}));
 app.get('/api/goals',handler(async(req,res)=>res.json(await StudyGoal.find().sort({updatedAt:-1}).lean())));
 app.patch('/api/goals/:id',handler(async(req,res)=>{parse(id,req.params.id);const patch=parse(goal.partial().refine(v=>Object.keys(v).length>0),req.body);const updated=requireEntity(await StudyGoal.findByIdAndUpdate(req.params.id,{$set:patch},{new:true,runValidators:true}),'Goal');res.json(updated);}));
 app.post('/api/plans/preview',handler(async(req,res)=>{
  const {goalId}=parse(z.object({goalId:id}),req.body);
  const goalDoc=requireEntity(await StudyGoal.findById(goalId).lean(),'Goal');
  const days=daysInclusive(new Date(goalDoc.deadline));const availableHours=days*goalDoc.hoursPerDay;
  const generatedPlan=await aiCall(invoke,'study',{title:goalDoc.title,topics:goalDoc.topics,proficiency:goalDoc.proficiency,deadline:goalDoc.deadline,hoursPerDay:goalDoc.hoursPerDay,days,availableHours});
  res.json({goalId,days,availableHours,goalVersion:new Date(goalDoc.updatedAt).toISOString(),generatedPlan});
 }));
 app.post('/api/plans/confirm',handler(async(req,res)=>{
  const{goalId,goalVersion,generatedPlan}=parse(z.object({goalId:id,goalVersion:z.string().datetime(),generatedPlan:text}),req.body);
  const goalDoc=requireEntity(await StudyGoal.findById(goalId).lean(),'Goal');
  daysInclusive(new Date(goalDoc.deadline));
  if(new Date(goalDoc.updatedAt).toISOString()!==goalVersion)throw Object.assign(Error('Goal changed: preview again'),{status:409});
  const saved=await StudyPlan.create({goalId,generatedPlan,source:'ai'});res.status(201).json(saved);
 }));
 app.get('/api/plans',handler(async(req,res)=>res.json(await StudyPlan.find().sort({createdAt:-1}).lean())));
 // Week 2 Assignment 02
 app.post('/api/profiles',handler(async(req,res)=>res.status(201).json(await InterviewProfile.create(parse(profile,req.body)))));
 app.get('/api/profiles',handler(async(req,res)=>res.json(await InterviewProfile.find().sort({createdAt:-1}).lean())));
 app.post('/api/practice/generate',handler(async(req,res)=>{
  const{profileId,questionCount}=parse(z.object({profileId:id,questionCount:z.number().int().min(1).max(10)}),req.body);
  const savedProfile=requireEntity(await InterviewProfile.findById(profileId).lean(),'Profile');
  const questionsText=await aiCall(invoke,'interviewer',{profile:savedProfile,questionCount});
  const set=await PracticeSet.create({profileId,questionsText});res.status(201).json(set);
 }));
 app.post('/api/practice/review',handler(async(req,res)=>{
  const{profileId,question,answer}=parse(z.object({profileId:id,question:text,answer:text}),req.body);
  const savedProfile=requireEntity(await InterviewProfile.findById(profileId).lean(),'Profile');
  const feedback=await aiCall(invoke,'evaluator',{profile:savedProfile,question,answer});
  const review=await AnswerReview.create({profileId,question,answer,feedback});res.status(201).json(review);
 }));
 app.get('/api/profiles/:id/reviews',handler(async(req,res)=>{const profileId=parse(id,req.params.id);requireEntity(await InterviewProfile.findById(profileId).select('_id').lean(),'Profile');res.json(await AnswerReview.find({profileId}).sort({createdAt:-1}).lean());}));
 // Week 2 Assignment 03
 app.post('/api/rubrics',handler(async(req,res)=>res.status(201).json(await Rubric.create(parse(rubric,req.body)))));
 app.get('/api/rubrics',handler(async(req,res)=>res.json(await Rubric.find().sort({createdAt:-1}).lean())));
 app.post('/api/submissions',handler(async(req,res)=>{const v=parse(submission,req.body);requireEntity(await Rubric.findById(v.rubricId).lean(),'Rubric');res.status(201).json(await Submission.create(v));}));
 app.get('/api/submissions',handler(async(req,res)=>res.json(await Submission.find().sort({createdAt:-1}).lean())));
 app.post('/api/submissions/:id/reviews',handler(async(req,res)=>{
  const submissionId=parse(id,req.params.id);
  const item=requireEntity(await Submission.findById(submissionId).lean(),'Submission');
  const matchedRubric=requireEntity(await Rubric.findById(item.rubricId).lean(),'Rubric');
  const draftFeedback=await aiCall(invoke,'reviewer',{rubric:{title:matchedRubric.title,criteria:matchedRubric.criteria,assignmentInstructions:matchedRubric.assignmentInstructions},submission:{projectName:item.projectName,summary:item.summary,codeExcerpt:item.codeExcerpt}});
  res.status(201).json(await Review.create({submissionId,draftFeedback,status:'draft'}));
 }));
 app.patch('/api/reviews/:id/approve',handler(async(req,res)=>{
  const reviewId=parse(id,req.params.id);const {finalFeedback}=parse(z.object({finalFeedback:text}),req.body);
  const record=await Review.findOneAndUpdate({_id:reviewId,status:'draft'},{$set:{finalFeedback,status:'approved'}},{new:true});
  if(!record){const exists=await Review.exists({_id:reviewId});throw Object.assign(Error(exists?'Review already approved':'Review not found'),{status:exists?409:404});}
  await Submission.findByIdAndUpdate(record.submissionId,{$set:{status:'reviewed'}});
  res.json(record);
 }));
 app.get('/api/submissions/:id/reviews',handler(async(req,res)=>{const submissionId=parse(id,req.params.id);requireEntity(await Submission.findById(submissionId).select('_id').lean(),'Submission');res.json(await Review.find({submissionId}).sort({createdAt:-1}).lean());}));
 return app;
}
