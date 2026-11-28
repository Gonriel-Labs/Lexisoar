import {z} from 'zod';
import type {FastifyInstance} from 'fastify';
import type {Store} from './store.js';
import {areas, levels, units} from '../shared/curriculum.js';

export const preferenceSchema = z.object({level:z.enum(levels).nullable()}).strict();
export const submissionSchema = z.object({
 id:z.uuid(), unitId:z.string().refine(id=>units.some(unit=>unit.id===id)),
 area:z.enum(areas), answers:z.array(z.string().trim().min(1).max(2000)).min(1).max(6)
}).strict();

const normalize = (text:string) => text.normalize('NFKC').trim().toLowerCase().replace(/[.!?]+$/, '').replace(/\s+/g,' ');
export function scoreSubmission({unitId,area,answers}:z.infer<typeof submissionSchema>){
  const unit=units.find(unit=>unit.id===unitId)!;
  const expected=area==='Grammar'?unit.grammar.items.map(item=>item[1]):
   area==='Vocabulary'?unit.vocabulary.map(item=>item[0]):
   area==='Reading'?[unit.reading[2]]:area==='Listening'?[unit.listening[2]]:null;
  if(answers.length!==(expected?.length??1)) throw Object.assign(Error('Answer each part before saving.'),{statusCode:400});
  const correct=expected?.map((value,i)=>normalize(value)===normalize(answers[i]))??null;
  return {unitId,area,answers,correct};
}
export function curriculumRoutes(app:FastifyInstance, store:Store, session:(req:any, reply:any)=>{owner:string}) {
 app.get('/api/learning-preferences',(req,reply)=>{
  const owner=session(req,reply).owner;
  return store.list(owner,'learning-preference').at(-1)?.data??{level:null};
 });
 app.patch('/api/learning-preferences',(req,reply)=>{
  const data=preferenceSchema.parse(req.body);
  store.append(session(req,reply).owner,'learning-preference',data);
  return data;
 });
 app.get('/api/curriculum/summary',(req,reply)=>{
  const owner=session(req,reply).owner;
  const {level}=preferenceSchema.parse(store.list(owner,'learning-preference').at(-1)?.data??{level:null});
  const done=new Set(store.list(owner,'curriculum-attempt').map(e=>e.data.unitId+'/'+e.data.area));
  const tasks=units.filter(u=>u.level===level).flatMap(u=>areas.map(area=>({unitId:u.id,area})));
  return {level,completed:tasks.filter(task=>done.has(task.unitId+'/'+task.area)).length,
   next:tasks.find(task=>!done.has(task.unitId+'/'+task.area))??null};
 });
 app.get('/api/curriculum',(req,reply)=>{
  const owner=session(req,reply).owner;
  const latest=new Map<string,{id:string;unitId:string;area:string;answers:string[];correct:boolean[]|null}>();
  for(const e of store.list(owner,'curriculum-attempt')){
   latest.set(e.data.unitId+'/'+e.data.area,{...e.data,id:e.id});
  }
  return {units,attempts:[...latest.values()]};
 });
 app.post('/api/curriculum/attempts',(req,reply)=>{
  const {id,unitId,area,answers}=submissionSchema.parse(req.body);
  const record=scoreSubmission({id,unitId,area,answers});
  store.append(session(req,reply).owner,'curriculum-attempt',record,id);
  return {...record,id};
 });
}
