import mongoose from'mongoose';
import{z}from'zod';
export const id=z.string().refine(v=>mongoose.isObjectIdOrHexString(v),'Invalid MongoDB ID');
export const text=z.string().trim().min(1).max(50000);
export const short=z.string().trim().min(1).max(500);
export const goal=z.object({title:short,topics:z.array(short).min(1),deadline:z.string().datetime(),hoursPerDay:z.number().min(.25).max(24),proficiency:z.enum(['Beginner','Intermediate','Advanced'])});
export const profile=z.object({role:short,experienceLevel:z.enum(['Beginner','Intermediate','Advanced']),topics:z.array(short).min(1)});
export const criteria=z.object({name:short,description:short});
export const rubric=z.object({title:short,assignmentInstructions:text,criteria:z.array(criteria).min(1)});
export const submission=z.object({rubricId:id,projectName:short,summary:text,codeExcerpt:z.string().max(50000).default('')});
export function daysInclusive(deadline,now=new Date()){
 const utcDay=d=>Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate());
 const days=(utcDay(deadline)-utcDay(now))/86400000+1;
 if(!Number.isInteger(days)||days<1||days>30)throw Object.assign(Error('Deadline must be today through 29 days ahead'),{status:400});
 return days;
}
export function parse(schema,body){const result=schema.safeParse(body);if(!result.success)throw Object.assign(Error('Invalid input'),{status:400,details:result.error.issues});return result.data;}
export function requireEntity(entity,label){if(!entity)throw Object.assign(Error(label+' not found'),{status:404});return entity;}
