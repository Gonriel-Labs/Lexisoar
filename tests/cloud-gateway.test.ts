import {afterEach,beforeEach,describe,it,expect,vi} from 'vitest';
import {randomUUID} from 'node:crypto';
const fake=vi.hoisted(()=>({owner:'10000000-0000-4000-8000-000000000001',invited:true,signedIn:true,states:new Map<string,any>(),recordings:new Map<string,any>(),uploaded:new Map<string,any>(),signs:0,commitFailOnce:false}));
const signup=vi.hoisted(()=>({open:false,feedback:vi.fn(async()=>({status:200,data:{ok:true}}))}));
vi.mock('../server/groq-pilot',()=>({pilotFeedback:signup.feedback,tutorEnabled:()=>true}));
vi.mock('../server/cloud-auth',()=>({
 cloudConfig:()=>({origin:'https://lexisoar.example'}),cookieValue:()=> 'encrypted',unseal:async()=>({access:'access',refresh:'refresh',csrf:'csrf'}),seal:async()=> 'encrypted',webCookie:()=> '__Host-lexisoar_session=encrypted; Secure; HttpOnly',
 newCsrf:()=> 'csrf',
 oauthClient:()=>({auth:{exchangeCodeForSession:async()=>({data:{session:{access_token:'access',refresh_token:'refresh'}},error:null}),signOut:async()=>({error:null})}}),
 verifiedSession:async()=>fake.signedIn?{user:{id:fake.owner,email:'invited@example.com',user_metadata:{}},session:{access:'access',refresh:'refresh',csrf:'csrf'}}:null,
 supabaseClient:()=>({storage:{from:()=>({info:async(path:string)=>fake.uploaded.has(path)?{data:fake.uploaded.get(path),error:null}:{data:null,error:{statusCode:'404',message:'not found'}},createSignedUploadUrl:async(path:string)=>{fake.signs++;return {data:{signedUrl:'https://storage.example/'+path},error:null};},remove:async()=>({error:null})})},from:(table:string)=>{
  const filters:Record<string,unknown>={};let update:any;const selected=()=>table==='lexisoar_signup_settings'?{open_signup:signup.open}:table==='lexisoar_invites'?(fake.invited?{email:'invited@example.com'}:null):table==='lexisoar_recordings'?[...fake.recordings.values()].find(r=>Object.entries(filters).every(([k,v])=>r[k]===v))??null:(fake.states.get(String(filters.user_id))??null);
  const chain:any={select:()=>chain,eq:(k:string,v:unknown)=>{filters[k]=v;return chain;},neq:()=>chain,lt:()=>chain,in:()=>chain,update:(v:any)=>{update=v;return chain;},upsert:async()=>({error:null}),single:async()=>({data:selected(),error:null}),maybeSingle:async()=>({error:null,data:selected()}),then:(resolve:any)=>{if(update){const row=selected();if(row)Object.assign(row,update);return Promise.resolve({error:null}).then(resolve);}return Promise.resolve({data:[],error:null}).then(resolve);}};return chain;
 },rpc:async(name:string,args:any)=>{if(name==='reserve_lexisoar_recording'){const old=fake.recordings.get(args.p_id);if(old&&(old.user_id!==args.p_user_id||old.bytes!==args.p_bytes||old.mime!==args.p_mime))return {error:{message:'recording_identity_conflict'}};if(!old)fake.recordings.set(args.p_id,{id:args.p_id,user_id:args.p_user_id,bytes:args.p_bytes,mime:args.p_mime,status:'pending'});return {error:null};}if(name!=='commit_lexisoar_workspace')throw Error('Unexpected RPC');if(fake.commitFailOnce){fake.commitFailOnce=false;return {error:{message:'workspace_conflict'}};}const old=fake.states.get(args.p_user_id);if((old?.revision??-1)!==args.p_revision)return {error:{message:'workspace_conflict'}};const revision=args.p_revision+1;fake.states.set(args.p_user_id,{revision,state:structuredClone(args.p_state),import_hash:args.p_import_hash});return {data:revision,error:null};}})
}));
import handler from '../api/web';
async function call(path:string,method='GET',body?:unknown,csrf='csrf'){
 let payload='';const response:any={statusCode:200,headers:{} as Record<string,any>,setHeader(k:string,v:any){this.headers[k.toLowerCase()]=v;},end(v:any){payload=Buffer.isBuffer(v)?v.toString():String(v??'');}};
 await handler({url:path,method,headers:{cookie:'encrypted',origin:'https://lexisoar.example','x-csrf-token':csrf},body} as any,response);return {status:response.statusCode,headers:response.headers,data:payload?JSON.parse(payload):null};
}
beforeEach(()=>{fake.states.clear();fake.recordings.clear();fake.uploaded.clear();fake.signs=0;fake.commitFailOnce=false;fake.owner='10000000-0000-4000-8000-000000000001';fake.invited=true;fake.signedIn=true;});
describe('Vercel web gateway with simulated Supabase transport',()=>{
 beforeEach(()=>{vi.stubEnv('LEXISOAR_OPEN_SIGNUP','false');signup.open=false;signup.feedback.mockClear();});
 afterEach(()=>vi.unstubAllEnvs());
 it.each([[false,true],[true,false]])('requires both signup switches (server %s, database %s)',async(server,database)=>{
  vi.stubEnv('LEXISOAR_OPEN_SIGNUP',String(server));signup.open=database;fake.invited=false;
  expect((await call('/api/session')).data).toMatchObject({openSignup:false,needsLogin:true,tutor:false});
  expect((await call('/api/progress')).status).toBe(403);
 });
 it('admits an uninvited Google account without granting tutor access or consuming quota',async()=>{
  vi.stubEnv('LEXISOAR_OPEN_SIGNUP','true');signup.open=true;fake.invited=false;
  expect((await call('/api/session')).data).toMatchObject({openSignup:true,signedIn:true,tutor:false});
  expect((await call('/api/curriculum')).data.tutor).toBe(false);
  expect((await call('/api/pilot-feedback','POST',{})).status).toBe(403);
  expect(signup.feedback).not.toHaveBeenCalled();
  expect((await call('/api/attempts','POST',{id:randomUUID(),activityId:'reading-1-1',answer:'restore',source:'typed',assisted:false,mode:'practice'})).status).toBe(200);
  fake.owner='10000000-0000-4000-8000-000000000002';fake.invited=true;
  expect((await call('/api/progress')).data.events).toHaveLength(0);
  expect((await call('/api/session')).data.tutor).toBe(true);
  expect((await call('/api/curriculum')).data.tutor).toBe(true);
  expect((await call('/api/pilot-feedback','POST',{})).status).toBe(200);
  expect(signup.feedback).toHaveBeenCalledOnce();
  fake.invited=false;
  expect((await call('/api/pilot-feedback','POST',{})).status).toBe(403);
  expect(signup.feedback).toHaveBeenCalledOnce();
  fake.signedIn=false;
  expect((await call('/api/progress')).status).toBe(401);
 });
 it('checks verified identity and rollout mode in the Google callback',async()=>{
  fake.invited=false;
  const path='/auth/google/callback?code=synthetic';
  expect((await call(path)).headers.location).toBe('/?login=not-invited');
  vi.stubEnv('LEXISOAR_OPEN_SIGNUP','true');signup.open=true;
  expect((await call(path)).headers.location).toBe('/');
  fake.signedIn=false;
  expect((await call(path)).headers.location).toBe('/?login=failed');
 });
 it('combines an actual exported file including metadata and rejects stale preview after another save',async()=>{
  const backup=(await call('/api/backup')).data;backup.events.push({id:randomUUID(),kind:'attempt',createdAt:new Date().toISOString(),data:{answer:'A restored answer'}});
  const p=(await call('/api/backup/preview','POST',backup)).data;
  expect((await call('/api/backup/import','POST',{backup,hash:p.hash,revision:p.revision})).status).toBe(200);
  expect((await call('/api/progress')).data.events).toHaveLength(1);
  const q=(await call('/api/backup/preview','POST',backup)).data;
  await call('/api/attempts','POST',{id:randomUUID(),activityId:'reading-1-1',answer:'restore',source:'typed',assisted:false,mode:'practice'});
  expect((await call('/api/backup/import','POST',{backup,hash:q.hash,revision:q.revision})).status).toBe(409);
  expect((await call('/api/progress')).data.events).toHaveLength(2);
 });
 it('shows a login gate and refuses data without a verified session',async()=>{fake.signedIn=false;expect((await call('/api/session')).data.needsLogin).toBe(true);expect((await call('/api/grammar/catalog')).status).toBe(401);});
 it('rejects uninvited identities and cross-site mutations',async()=>{fake.invited=false;expect((await call('/api/progress')).status).toBe(403);fake.invited=true;expect((await call('/api/attempts','POST',{},'wrong')).status).toBe(403);expect(fake.states.size).toBe(0);});
 it('persists an attempt across cold invocations and deduplicates retry',async()=>{const body={id:randomUUID(),activityId:'reading-1-1',answer:'restore',source:'typed',assisted:false,mode:'practice'};
  expect((await call('/api/attempts','POST',body)).data.result.correct).toBe(true);expect((await call('/api/attempts','POST',body)).status).toBe(200);expect((await call('/api/progress')).data.events).toHaveLength(1);
  fake.owner='10000000-0000-4000-8000-000000000002';expect((await call('/api/progress')).data.events).toHaveLength(0);
 });
 it('returns a real conflict for concurrent cold writes instead of losing a confirmed save',async()=>{const body=()=>({id:randomUUID(),activityId:'reading-1-1',answer:'restore',source:'typed',assisted:false,mode:'practice'});const results=await Promise.all([call('/api/attempts','POST',body()),call('/api/attempts','POST',body())]);expect(results.map(r=>r.status).sort()).toEqual([200,409]);expect((await call('/api/progress')).data.events).toHaveLength(1);});
 it('opens progress without generating feedback and explicitly gates hosted GPT',async()=>{expect((await call('/api/progress/summary?period=28&timeZone=America%2FLima')).status).toBe(200);expect(fake.states.size).toBe(0);expect((await call('/api/tutor','POST',{message:'help'})).status).toBe(503);expect((await call('/api/web?route=api/session')).data.remote).toBe(true);});
 it('requires a preview and combines text without importing credentials',async()=>{const backup={version:2,events:[],studySessions:[],assessments:[],vocabulary:null,grammar:null};expect((await call('/api/backup/import','POST',backup)).status).toBe(400);const p=await call('/api/backup/preview','POST',backup);expect(p.data.hash).toBeTruthy();const result=await call('/api/backup/import','POST',{backup,hash:p.data.hash,revision:p.data.revision});expect(result.data.imported).toBe(true);const q=await call('/api/backup/preview','POST',backup);expect(q.data.summary.added).toBe(0);const exported=await call('/api/backup');expect(JSON.stringify(exported.data)).not.toContain('access_token');});
});

describe('recording recovery over simulated Storage',()=>{
 it('resumes an already uploaded file after a workspace conflict without another URL or event',async()=>{const id=randomUUID(),input={id,size:64,mime:'audio/webm'};expect((await call('/api/audio/reserve','POST',input)).data.status).toBe('pending');fake.uploaded.set(fake.owner+'/'+id,{size:64,contentType:'audio/webm'});fake.commitFailOnce=true;expect((await call('/api/audio/finalize','POST',{id})).status).toBe(409);expect((await call('/api/audio/reserve','POST',input)).data).toMatchObject({id,status:'ready'});expect(fake.signs).toBe(1);expect((await call('/api/audio/finalize','POST',{id})).status).toBe(200);expect((await call('/api/audio/finalize','POST',{id})).status).toBe(200);expect((await call('/api/progress')).data.events.filter((e:any)=>e.kind==='audio')).toHaveLength(1);});
 it('does not finalize missing or mismatched bytes and refuses another owner',async()=>{const id=randomUUID(),input={id,size:64,mime:'audio/webm'};await call('/api/audio/reserve','POST',input);expect((await call('/api/audio/finalize','POST',{id})).status).toBe(503);fake.uploaded.set(fake.owner+'/'+id,{metadata:{size:65,mimetype:'audio/webm'}});expect((await call('/api/audio/finalize','POST',{id})).status).toBe(503);expect((await call('/api/progress')).data.events).toHaveLength(0);fake.owner='10000000-0000-4000-8000-000000000002';expect((await call('/api/audio/reserve','POST',input)).status).toBe(503);expect((await call('/api/audio/finalize','POST',{id})).status).toBe(503);});
});

it('persists a selected new story through cold gateway invocations and keeps a restarted run separate',async()=>{const id=randomUUID(),first=await call('/api/study-sessions','POST',{id,chapterId:'changing-exhibition'});expect(first.data.run.chapter.presentation.document.issuer).toBe('Harbour Museum');const run=first.data.run;run.state.scenes.briefing={draft:{text:'Private museum draft',source:'typed',helped:false,choices:{}},attemptIds:[],view:'respond'};expect((await call('/api/study-sessions/'+id,'PATCH',{revision:run.revision,state:run.state})).status).toBe(200);expect((await call('/api/study-sessions/'+id)).data.run.state.scenes.briefing.draft.text).toBe('Private museum draft');const restarted=await call('/api/study-sessions','POST',{chapterId:'changing-exhibition'});expect(restarted.data.run.id).not.toBe(id);expect((await call('/api/study-sessions')).data.runs).toHaveLength(2);fake.owner='10000000-0000-4000-8000-000000000002';expect((await call('/api/study-sessions')).data.runs).toHaveLength(0);});
