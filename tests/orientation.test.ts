import {readFileSync} from 'node:fs';
import {describe,it,expect} from 'vitest';
import {readDestination,destinationUrl} from '../src/navigation';
import {recommend} from '../src/homeRecommendation';
import {activities} from '../shared/content';
import {cityChapter,initialRunState} from '../shared/chapters';
const empty={runs:[],vocab:null,grammar:null,activities,events:[]};
describe('orientation recommendations and links',()=>{
 it('starts a new learner with a short reading task, without a story or microphone',()=>{const r=recommend(empty);expect(r.destination).toEqual({page:'Practice',activity:'reading-1-2'});expect(r.action).toBe('Start a quick reading activity');});
 it('prioritizes the most recently updated unfinished session across areas',()=>{const run:any={id:'story',chapter:cityChapter,state:initialRunState(),updatedAt:'2026-11-01T00:00:00Z'};const vocab:any={summary:{due:5},session:{id:'words',updatedAt:'2026-11-02T00:00:00Z',status:'paused',index:1,steps:[{},{}]}};const grammar:any={due:3,pending:[{id:'grammar',updatedAt:'2026-11-03T00:00:00Z',index:0,steps:[{topic:{title:'A pattern'}}]}]};expect(recommend({...empty,runs:[run],vocab,grammar}).destination).toEqual({page:'Grammar',session:'grammar'});expect(recommend({...empty,runs:[run],vocab}).destination.session).toBe('words');});
 it('offers due reviews before new practice, and routes to the actual review tab',()=>{expect(recommend({...empty,vocab:{summary:{due:5},session:null} as any}).destination).toEqual({page:'Vocabulary',tab:'Train'});expect(recommend({...empty,grammar:{due:3,pending:[],nextDue:null}}).destination).toEqual({page:'Grammar',tab:'Review'});});
 it('does not treat retries as wider practice and uses stable skill tie order',()=>{const events=[{kind:'attempt',data:{activityId:'reading-1-1'}},{kind:'attempt',data:{activityId:'reading-1-1',parentAttemptId:'first'}}];expect(recommend({...empty,events}).destination.activity).toBe('listening-1-1');});
 it('preserves old links and round-trips exact activity, topic, tab and session destinations',()=>{expect(readDestination('?view=review').page).toBe('Vocabulary');for(const d of [{page:'Stories',session:'story'},{page:'Practice',activity:'reading-1-2'},{page:'Grammar',topic:'present-perfect-past',tab:'Review',session:'round'},{page:'Vocabulary',tab:'My words'}] as const){const url=destinationUrl(d);expect(readDestination(url.slice(1))).toEqual(d);}});
});

it('keeps secondary light-theme text readable on the actual paper and soft surfaces',()=>{const css=readFileSync('src/orientation.css','utf8'),base=readFileSync('src/immersive.css','utf8').split('\n')[0],fg=css.match(/:root:not\(\[data-theme=dark\]\)\{--muted:#([0-9a-f]{6})/)![1];const luminance=(hex:string)=>hex.match(/../g)!.map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);for(const name of ['paper','paper-light','soft']){const bg=base.match(new RegExp('--'+name+':#([0-9a-f]{6})'))![1],values=[luminance(fg),luminance(bg)].sort((a,b)=>a-b);expect((values[1]+.05)/(values[0]+.05)).toBeGreaterThanOrEqual(4.5);}});
