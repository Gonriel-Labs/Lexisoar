import type {Destination} from './navigation';
import type {StudyRun} from '../shared/chapters';
import type {VocabHome} from '../shared/vocabulary';
import type {GrammarSession} from '../shared/grammar';
import type {Activity,Skill} from '../shared/content';
export type HomeGrammar={due:number;pending:GrammarSession[];nextDue:string|null};
export type Suggestion={title:string;reason:string;action:string;destination:Destination;detail:string};
export function recommend({runs,vocab,grammar,activities,events}:{runs:StudyRun[];vocab:VocabHome|null;grammar:HomeGrammar|null;activities:Activity[];events:{kind:string;data:any}[]}):Suggestion{
 const pending:{date:string;suggestion:Suggestion}[]=runs.filter(r=>r.state.status!=='completed').map(r=>({date:r.updatedAt,suggestion:{title:r.chapter.title,reason:'Your story is ready to continue.',action:'Continue story',destination:{page:'Stories',session:r.id},detail:`${r.chapter.scenes[r.state.sceneIndex]?.skill??'Review'} · Step ${r.state.sceneIndex+1} of 5`}}));
 if(vocab?.session&&vocab.session.status!=='completed'){const s=vocab.session;pending.push({date:s.updatedAt,suggestion:{title:'Continue your word practice',reason:'Pick up the round you already started.',action:'Resume word training',destination:{page:'Vocabulary',tab:'Train',session:s.id},detail:`Task ${s.index+1} of ${s.steps.length}`}});}
 for(const s of grammar?.pending??[])pending.push({date:s.updatedAt,suggestion:{title:s.steps[0]?.topic.title??'Grammar practice',reason:'Continue your saved grammar round.',action:'Resume grammar practice',destination:{page:'Grammar',session:s.id},detail:`Step ${s.index+1} of ${s.steps.length}`}});
 pending.sort((a,b)=>b.date.localeCompare(a.date));if(pending.length)return pending[0].suggestion;
 if(vocab?.summary.due)return {title:`${vocab.summary.due} word reviews are ready`,reason:'These words are scheduled for another recall.',action:'Review words',destination:{page:'Vocabulary',tab:'Train'},detail:'Choose your round size before starting'};
 if(grammar?.due)return {title:`${grammar.due} grammar patterns to revisit`,reason:'A short review is available on your schedule.',action:'Review grammar',destination:{page:'Grammar',tab:'Review'},detail:'Choose your round size before starting'};
 const order:Skill[]=['Reading','Listening','Speaking','Writing'],counts=Object.fromEntries(order.map(s=>[s,0])),seen=new Set<string>();
 for(const e of events){if(e.kind!=='attempt'||seen.has(e.data.activityId)||e.data.parentAttemptId)continue;const a=activities.find(a=>a.id===e.data.activityId)??runs.flatMap(r=>r.chapter.scenes.map(s=>s.activity)).find(a=>a.id===e.data.activityId);if(a){seen.add(a.id);counts[a.skill]++;}}
 const skill=[...order].sort((a,b)=>counts[a]-counts[b])[0],candidates=activities.filter(a=>a.skill===skill),activity=(!seen.size?candidates.find(a=>a.type==='Read in Daily Life'):candidates.find(a=>!seen.has(a.id)))??candidates[0];
 return {title:activity?.title??'Try a short reading activity',reason:seen.size?`You have fewer first responses in ${skill.toLowerCase()}. Choose this or explore another area.`:'Start with one short text and a question. No setup needed.',action:seen.size?`Practise ${skill.toLowerCase()}`:'Start a quick reading activity',destination:activity?{page:'Practice',activity:activity.id}:{page:'Practice'},detail:activity?`${activity.skill} · About ${activity.minutes} min`:'Choose an activity'};
}
