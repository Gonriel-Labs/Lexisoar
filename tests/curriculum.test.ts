import {describe,expect,it,vi} from 'vitest';
import {randomUUID} from 'node:crypto';
import {buildApp} from '../server/app';
import {Store} from '../server/store';
import {areas,levels,units,type Area} from '../shared/curriculum';
import {findPilotInput,generatePilot,pilotFeedback} from '../server/groq-pilot';

function answers(unit:typeof units[number],area:Area){
 if(area==='Reading')return [unit.reading[2]];
 if(area==='Listening')return [unit.listening[2]];
 if(area==='Grammar')return unit.grammar.items.map(item=>item[1]);
 if(area==='Vocabulary')return unit.vocabulary.map(item=>item[0]);
 return ['I would ask for another time.'];
}
describe('curriculum',()=>{
 it('completes all six paths, keeps progress across level changes and restores backup',async()=>{
  const store=new Store(':memory:');
  const app=await buildApp({store,remote:{owner:'learner',label:'Learner',csrf:'test'}});
  const headers={host:'127.0.0.1:4180',origin:'http://127.0.0.1:4180','x-csrf-token':'test'};
  try{
   expect(units).toHaveLength(12);
   for(const level of levels){
    const local=units.filter(unit=>unit.level===level);
    expect(local).toHaveLength(2);
    expect((await app.inject({method:'PATCH',url:'/api/learning-preferences',headers,payload:{level}})).json()).toEqual({level});
    for(const unit of local){
     expect(unit.vocabulary).toHaveLength(6);
     expect(unit.grammar.items).toHaveLength(4);
     for(const area of areas){
      const id=randomUUID();
      const saved=await app.inject({method:'POST',url:'/api/curriculum/attempts',headers,payload:{id,unitId:unit.id,area,answers:answers(unit,area)}});
      expect(saved.statusCode).toBe(200);
      const result=saved.json();
      expect(result.correct).toEqual(['Speaking','Writing'].includes(area)?null:result.answers.map(()=>true));
      expect(findPilotInput(store,'other',id)).toBeNull();
      if(area==='Writing')expect(findPilotInput(store,'learner',id)?.level).toBe(level);
     }
    }
    expect((await app.inject({url:'/api/curriculum/summary',headers})).json()).toEqual({level,completed:12,next:null});
   }
   expect((await app.inject({url:'/api/curriculum',headers})).json().attempts).toHaveLength(72);
   const backup=(await app.inject({url:'/api/backup',headers})).json();
   const preview=await app.inject({method:'POST',url:'/api/backup/preview',headers,payload:backup});
   expect(preview.statusCode).toBe(200);
  }finally{await app.close();}
 });
 it('requires valid tutor output and rejects overlong text before calling the provider',async()=>{
  const input={task:'Describe your day',area:'Writing',answer:'I go to school.',level:'A1' as const};
  const response={choices:[{finish_reason:'stop',message:{content:JSON.stringify({strength:'Clear sentence.',focus:'No changes needed',example:'',retryPrompt:'No changes needed'})}}]};
  const mock=(async()=>Response.json(response)) as typeof fetch;
  expect((await generatePilot(input,'test',mock)).feedback.focus).toBe('No changes needed');
  const bad=(async()=>Response.json({choices:[{finish_reason:'stop',message:{content:'{}'}}]})) as typeof fetch;
  await expect(generatePilot(input,'test',bad)).rejects.toThrow();
  await expect(generatePilot({...input,answer:'a'.repeat(2000)},'test',mock)).rejects.toMatchObject({statusCode:413});
  const limited=(async()=>new Response(null,{status:429})) as typeof fetch;
  await expect(generatePilot(input,'test',limited)).rejects.toMatchObject({statusCode:429});
 });
});

it('preserves saved work across concurrent feedback, exhausted quota and provider timeouts',async()=>{
 const store=new Store(':memory:');
 vi.stubEnv('LEXISOAR_GROQ_ENABLED','true');
 vi.stubEnv('GROQ_API_KEY','test');
 const id=randomUUID();
 store.append('learner','curriculum-attempt',{unitId:units[0].id,area:'Writing',answers:['My name is Ali.'],correct:null},id);
 let state='reserved';
 let feedback:unknown;
 const rpc=vi.fn(async()=>{
  const result=state;
  if(state==='reserved')state='pending';
  return {data:result,error:null};
 });
 const admin={
  rpc,
  from:()=>{
   const query={
    eq:()=>query,
    select:()=>query,
    update:(values:{status:string;feedback:unknown})=>{state=values.status;feedback=values.feedback;return query;},
    maybeSingle:async()=>({data:{feedback}}),
   };
   return query;
  }
 } as unknown as Parameters<typeof pilotFeedback>[0];
 const result={strength:'You introduced yourself.',focus:'No changes needed',example:'',retryPrompt:'No changes needed'};
 let release!:()=>void;
 const wait=new Promise<void>(resolve=>{release=resolve;});
 const generate=vi.fn(async()=>{await wait;return {feedback:result,tokens:10};});
 const body={id,consent:true};
 try{
  expect((await pilotFeedback(admin,store,'other',body,generate)).status).toBe(404);
  expect(rpc).not.toHaveBeenCalled();
  const first=pilotFeedback(admin,store,'learner',body,generate);
  expect((await pilotFeedback(admin,store,'learner',body,generate)).status).toBe(409);
  release();
  expect((await first).data).toEqual(result);
  expect((await pilotFeedback(admin,store,'learner',body,generate)).data).toEqual(result);
  expect(generate).toHaveBeenCalledTimes(1);
  state='limited';
  expect((await pilotFeedback(admin,store,'learner',body,generate)).status).toBe(429);
  expect(generate).toHaveBeenCalledTimes(1);
  state='reserved';
  const timeout=vi.fn(async()=>{throw new DOMException('Timed out','TimeoutError');});
  expect((await pilotFeedback(admin,store,'learner',body,timeout)).status).toBe(503);
  expect(state).toBe('failed');
  expect(store.list('learner','curriculum-attempt')).toHaveLength(1);
 }finally{
  release();
  vi.unstubAllEnvs();
  store.close();
 }
});
