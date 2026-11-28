import {Store} from './store.js';
import {backupDigest,dumpWorkspace,normalizeBackup,workspaceTables,type Workspace} from './workspace.js';

export type MergeSummary={added:number;duplicates:number;conflicts:number;omitted:number;details:{id:string;reason:string}[]};
const error409=()=>Object.assign(Error('Your progress changed. Preview this backup again before combining.'),{statusCode:409});
function canonical(value:any):any{
 if(Array.isArray(value))return value.map(canonical);
 if(value&&typeof value==='object')return Object.fromEntries(Object.keys(value).sort().filter(k=>!['owner','synced','imported','result','correct','audioId'].includes(k)).map(k=>[k,canonical(value[k])]));
 return value;
}
const equal=(a:any,b:any)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
const decoded=(row:any)=>Object.fromEntries(Object.entries(row).map(([k,v])=>[k,['data','state','chapter'].includes(k)&&typeof v==='string'?JSON.parse(v):v]));
export function mergePlan(store:Store,owner:string,input:unknown){
 let incoming:Workspace;
 try{incoming=normalizeBackup(store,owner,input);}catch(error){throw Object.assign(error as Error,{statusCode:400});}
 const current=dumpWorkspace(store,owner),state=structuredClone(current);
 for(const table of ['events','study_runs','study_feedback'] as const)for(const row of incoming[table]){
  const key=table==='study_feedback'?'attempt_id':'id';
  if(store.raw.prepare(`SELECT 1 FROM ${table} WHERE ${key}=? AND owner<>?`).get(row[key],owner))throw Error('A backup identity is unavailable. Nothing was imported.');
 }
 const summary:MergeSummary={added:0,duplicates:0,conflicts:0,omitted:0,details:[]};
 const note=(id:string,reason:string)=>{summary.details.push({id,reason});};
 const classify=(a:any,b:any,id:string)=>{if(!b){summary.added++;return true;}if(equal(decoded(a),decoded(b))){summary.duplicates++;return false;}summary.conflicts++;note(id,'Current data kept');return false;};
 const incomingEvents=new Map(incoming.events.map(r=>[r.id,r]));
 const handled=new Set<string>();
 for(const run of incoming.study_runs){
  const events=incoming.events.filter(e=>JSON.parse(e.data).runId===run.id),ids=new Set(events.map(e=>e.id));
  const feedback=incoming.study_feedback.filter(f=>ids.has(f.attempt_id));
  const units:[typeof workspaceTables[number],any][]=[['study_runs',run],...events.map(e=>['events',e] as [typeof workspaceTables[number],any]),...feedback.map(e=>['study_feedback',e] as [typeof workspaceTables[number],any])];
  const key=(table:string,row:any)=>table==='study_feedback'?row.attempt_id:row.id;
  const collision=units.some(([t,r])=>{const old=current[t].find(o=>key(t,o)===key(t,r));if(!old)return false;const clean=(v:any)=>{const d=decoded(v);if(t==='study_feedback'){delete d.updated_at;const f=d.data.feedback;d.data={feedback:Object.fromEntries(['strength','focus','example','retryPrompt'].map(k=>[k,f?.[k]]))};}return d;};return !equal(clean(r),clean(old));});
  const refs=Object.values(JSON.parse(run.state).scenes).flatMap((s:any)=>s.attemptIds) as string[];
  if(refs.some(id=>!ids.has(id)))throw Object.assign(Error('A story backup is missing a referenced response.'),{statusCode:400});
  for(const e of events){const parent=JSON.parse(e.data).parentAttemptId;if(parent&&!ids.has(parent))throw Object.assign(Error('A story retry is missing its original response.'),{statusCode:400});}
  events.forEach(e=>handled.add(e.id));
  if(collision){summary.conflicts++;summary.omitted+=units.length;note(run.id,'Entire story run omitted because an identity conflicts');continue;}
  for(const [t,r] of units){if(current[t].some(o=>key(t,o)===key(t,r)))summary.duplicates++;else{state[t].push(r);summary.added++;}}
 }
 const visiting=new Set<string>();
 const addEvent=(row:any):boolean=>{
  if(handled.has(row.id))return state.events.some(e=>e.id===row.id&&equal(decoded(e),decoded(row)));
  if(visiting.has(row.id))throw Object.assign(Error('Invalid circular response reference.'),{statusCode:400});visiting.add(row.id);
  const data=JSON.parse(row.data),parent=data.parentAttemptId;
  const words=current.vocabulary_workspace[0]?JSON.parse(current.vocabulary_workspace[0].data).words:{};
  if(row.kind==='review'&&(Object.values(words).some((w:any)=>w.entry.word===data.word)||current.events.some(e=>e.kind==='review'&&JSON.parse(e.data).word===data.word))){
   const old=current.events.find(e=>e.id===row.id);if(old&&equal(decoded(old),decoded(row)))summary.duplicates++;else{summary.omitted++;note(row.id,'Current review scheduling kept');}handled.add(row.id);return false;
  }
  if(row.kind==='learning-preference'&&current.events.some(e=>e.kind==='learning-preference')&&!current.events.some(e=>e.id===row.id)){
   summary.omitted++;note(row.id,'Current level preference kept');handled.add(row.id);visiting.delete(row.id);return false;
  }
  if(data.runId&&!state.study_runs.some(r=>r.id===data.runId)){summary.omitted++;note(row.id,'Referenced story is unavailable');handled.add(row.id);return false;}
  if(parent){const p=incomingEvents.get(parent);if(p&&!addEvent(p)||!p&&!current.events.some(e=>e.id===parent)){summary.omitted++;note(row.id,'Referenced response is unavailable');handled.add(row.id);return false;}}
  const old=current.events.find(e=>e.id===row.id),accept=classify(row,old,row.id);if(accept)state.events.push(row);handled.add(row.id);visiting.delete(row.id);return accept||!!old&&equal(decoded(row),decoded(old));
 };
 incoming.events.filter(e=>!handled.has(e.id)).forEach(addEvent);
 for(const table of ['vocabulary_workspace','grammar_workspace'] as const){
  if(!incoming[table].length)continue;
  const data=JSON.parse(incoming[table][0].data),old=current[table][0],out=old?JSON.parse(old.data):Object.fromEntries(Object.entries(data).map(([k,v])=>[k,Array.isArray(v)?[]:{}]));
  const blockedWords=new Set<string>(),blockedSessions=new Set<string>();
  for(const field of ['words','cards','sessions','feedback','assist','reviews','assistance']){
   if(!(field in data))continue;
   for(const [key,value] of Array.isArray(data[field])?data[field].map((v:any)=>[v.id,v]):Object.entries(data[field])){
    const item=value as any;
    const depends=field==='cards'&&table==='vocabulary_workspace'&&Object.keys(out.words??{}).some(id=>key.startsWith(id+'/')&&!!old&&!!JSON.parse(old.data).words[id])&&!out.cards[key]||field==='sessions'&&item.steps?.some((s:any)=>s.entry&&blockedWords.has(s.entry.id))||['feedback','assist'].includes(field)&&blockedWords.has(item.entryId)||['reviews','assistance'].includes(field)&&blockedSessions.has(item.sessionId);
    if(depends){summary.omitted++;note(key,'Referenced word or session conflicts');if(field==='sessions')blockedSessions.add(key);continue;}
    const existing=Array.isArray(out[field])?out[field].find((v:any)=>v.id===key):out[field]?.[key];
    if(existing){if(equal(item,existing))summary.duplicates++;else{summary.conflicts++;note(key,'Current '+field+' kept');if(field==='words')blockedWords.add(key);if(field==='sessions')blockedSessions.add(key);}continue;}
    if(Array.isArray(out[field]))out[field].push(item);else (out[field]??={})[key]=item;summary.added++;
   }
  }
  state[table]=[{owner,data:JSON.stringify(out)}];
 }
 summary.omitted+=(input as any).assessments?.length??0;
 if((input as any).assessments?.length)note('assessments','Imported assessments are not promoted to verified evidence');
 return {state,summary,hash:backupDigest(input),revision:backupDigest(current)};
}
export function previewBackup(store:Store,owner:string,input:unknown){const {state,...preview}=mergePlan(store,owner,input);return {...preview,recordingsImported:false};}
export function combineBackup(store:Store,owner:string,input:unknown,hash:string,revision:string){
 return store.raw.transaction(()=>{
  const plan=mergePlan(store,owner,input);if(plan.hash!==hash||plan.revision!==revision)throw error409();
  // Only this owner's rows are replaced with their validated union, atomically.
  for(const t of workspaceTables)store.raw.prepare(`DELETE FROM ${t} WHERE owner=?`).run(owner);
  for(const t of workspaceTables)for(const row of plan.state[t]){const columns=Object.keys(row);store.raw.prepare(`INSERT INTO ${t} (${columns.join(',')}) VALUES (${columns.map(()=>'?').join(',')})`).run(...columns.map(k=>row[k]));}
  return {imported:true,recordingsImported:false,summary:plan.summary};
 })();
}
