import {describe,it,expect} from 'vitest';
import {randomUUID} from 'node:crypto';
import {buildApp} from '../server/app';
import {Store} from '../server/store';
import {dumpWorkspace} from '../server/workspace';
import {previewBackup,combineBackup} from '../server/backup-merge';
const owner='device',headers={host:'127.0.0.1:4180',origin:'http://127.0.0.1:4180','x-csrf-token':'csrf'};
const empty=()=>({version:2,events:[] as any[],studySessions:[] as any[],assessments:[],vocabulary:null,grammar:null});
const event=(answer='A saved response',id=randomUUID())=>({id,kind:'attempt',createdAt:'2026-11-16T12:00:00Z',data:{answer,source:'typed',assisted:false,mode:'practice'}});
async function context(){const store=new Store(':memory:'),app=await buildApp({store,remote:{owner,label:'Test',csrf:'csrf'}});return {store,app};}
describe('previewed non-destructive backup combination',()=>{
 it('rolls back the complete union if storage fails during confirmation',async()=>{const {store,app}=await context();try{
  store.append(owner,'conversation',{message:'Keep current data'});const e=event(),b={...empty(),events:[e]},p=previewBackup(store,owner,b),before=dumpWorkspace(store,owner);
  store.raw.exec(`CREATE TRIGGER reject_test BEFORE INSERT ON events WHEN NEW.id='${e.id}' BEGIN SELECT RAISE(ABORT,'simulated storage failure'); END`);
  expect(()=>combineBackup(store,owner,b,p.hash,p.revision)).toThrow('simulated storage failure');expect(dumpWorkspace(store,owner)).toEqual(before);
 }finally{await app.close();}});
 it('previews without mutation, combines with existing work, and remains idempotent across different files',async()=>{const {store,app}=await context();try{
  store.append(owner,'conversation',{message:'Current work'});const a={...empty(),events:[event()]},b={...empty(),events:[event('Another response')]};const before=dumpWorkspace(store,owner),p=previewBackup(store,owner,a);expect(dumpWorkspace(store,owner)).toEqual(before);expect(p.summary.added).toBe(1);
  combineBackup(store,owner,a,p.hash,p.revision);const q=previewBackup(store,owner,b);combineBackup(store,owner,b,q.hash,q.revision);const again=previewBackup(store,owner,a);expect(again.summary).toMatchObject({added:0,duplicates:1});combineBackup(store,owner,a,again.hash,again.revision);expect(store.list(owner)).toHaveLength(3);
 }finally{await app.close();}});
 it('keeps conflicting responses and omits their dependent retries',async()=>{const {store,app}=await context();try{const original=event();store.append(owner,'attempt',original.data,original.id,original.createdAt);const retry=event();retry.data={...retry.data,parentAttemptId:original.id} as any;const b={...empty(),events:[{...original,data:{...original.data,answer:'Changed'}},retry]},p=previewBackup(store,owner,b);expect(p.summary).toMatchObject({added:0,conflicts:1,omitted:1});combineBackup(store,owner,b,p.hash,p.revision);expect(store.list(owner)[0].data.answer).toBe(original.data.answer);}finally{await app.close();}});
 it('rejects stale previews, changed files and malformed files without partial writes',async()=>{const {store,app}=await context();try{const b={...empty(),events:[event()]},p=previewBackup(store,owner,b);store.append(owner,'conversation',{message:'Newer work'});expect(()=>combineBackup(store,owner,b,p.hash,p.revision)).toThrow('changed');const q=previewBackup(store,owner,b);expect(()=>combineBackup(store,owner,{...b,events:[event('tampered')]},q.hash,q.revision)).toThrow('changed');expect(()=>previewBackup(store,owner,{...b,studySessions:[{}]})).toThrow();expect(store.list(owner)).toHaveLength(1);}finally{await app.close();}});
 it('strips credentials and audio links, ignores the supplied owner and does not trust imported scores',async()=>{const {store,app}=await context();try{const e=event();const b={...empty(),access_token:'never import',events:[{...e,owner:'someone-else',data:{...e.data,result:{correct:true},audioId:randomUUID()}}]},p=previewBackup(store,owner,b);combineBackup(store,owner,b,p.hash,p.revision);const saved=store.list(owner)[0];expect(saved.owner).toBe(owner);expect(saved.data.result.correct).toBeNull();expect(saved.data.audioId).toBeUndefined();expect(JSON.stringify(dumpWorkspace(store,owner))).not.toContain('never import');}finally{await app.close();}});
 it('refuses identities already owned by another local account',async()=>{const {store,app}=await context();try{const e=event();store.append('other','attempt',e.data,e.id);expect(()=>previewBackup(store,owner,{...empty(),events:[e]})).toThrow('identity');expect(store.list(owner)).toHaveLength(0);expect(store.list('other')).toHaveLength(1);}finally{await app.close();}});
 it('keeps a conflicting story run as a complete unit',async()=>{const source=await context(),target=await context();try{
  const chapters=(await source.app.inject({url:'/api/chapters',headers})).json();const run=(await source.app.inject({method:'POST',url:'/api/study-sessions',headers,payload:{chapterId:chapters.chapters[0].id}})).json().run;
  const b=(await source.app.inject({url:'/api/backup',headers})).json(),p=previewBackup(target.store,owner,b);combineBackup(target.store,owner,b,p.hash,p.revision);
  target.store.raw.prepare('UPDATE study_runs SET revision=revision+1 WHERE id=?').run(run.id);const q=previewBackup(target.store,owner,b);expect(q.summary.conflicts).toBeGreaterThan(0);const before=dumpWorkspace(target.store,owner);combineBackup(target.store,owner,b,q.hash,q.revision);expect(dumpWorkspace(target.store,owner)).toEqual(before);
 }finally{await source.app.close();await target.app.close();}});
 it('preserves current word selection and FSRS cards while importing new sessions',async()=>{const source=await context(),target=await context();try{
  const catalog=(await source.app.inject({url:'/api/vocabulary/catalog',headers})).json();await source.app.inject({method:'POST',url:'/api/vocabulary/entries',headers,payload:{catalogId:catalog.entries[0].id}});
  await source.app.inject({method:'POST',url:'/api/vocabulary/sessions',headers,payload:{id:randomUUID(),newLimit:1,reviewLimit:0}});
  const b=(await source.app.inject({url:'/api/backup',headers})).json(),p=previewBackup(target.store,owner,b);combineBackup(target.store,owner,b,p.hash,p.revision);
  const old=JSON.parse(dumpWorkspace(target.store,owner).vocabulary_workspace[0].data),key=Object.keys(old.words)[0];old.words[key].selected=false;target.store.raw.prepare('UPDATE vocabulary_workspace SET data=? WHERE owner=?').run(JSON.stringify(old),owner);
  const q=previewBackup(target.store,owner,b);combineBackup(target.store,owner,b,q.hash,q.revision);const kept=JSON.parse(dumpWorkspace(target.store,owner).vocabulary_workspace[0].data);expect(kept.words[key].selected).toBe(false);expect(kept.cards).toEqual(old.cards);expect(kept.sessions).toEqual(old.sessions);
 }finally{await source.app.close();await target.app.close();}});
});
