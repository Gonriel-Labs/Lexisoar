import {useEffect, useRef, useState, type FormEvent} from 'react';
import {ArrowRight, AudioLines, BookOpen, Check, Compass, Headphones, Layers, Mic, PenLine, Shapes} from 'lucide-react';
import {api} from './api';
import {useLeaveGuard,useNavigation} from './navigation';
import {speak,useVoice} from './useVoice';
import {areas,levels,type Area,type Level,type units} from '../shared/curriculum';
import PilotFeedback from './PilotFeedback';
import './curriculum.css';

type Unit = typeof units[number];
type Attempt = {id:string;unitId:string;area:Area;answers:string[];correct:boolean[]|null};
type CurriculumData = {units:Unit[];attempts:Attempt[];tutor?:boolean};
const levelExamples=['Introduce yourself','Arrange a meeting','Explain a decision','Compare arguments','Adapt your register','Interpret ambiguity'];

const icons={Reading:BookOpen,Listening:Headphones,Speaking:Mic,Writing:PenLine,Vocabulary:Layers,Grammar:Shapes};
function description(unit:Unit,area:Area){
 switch(area){
  case 'Reading':return unit.reading[1];
  case 'Listening':return unit.listening[1];
  case 'Speaking':return unit.speaking;
  case 'Writing':return unit.writing;
  case 'Vocabulary':return 'Recall words such as '+unit.vocabulary.slice(0,2).map(([word])=>word).join(' and ')+'.';
  case 'Grammar':return unit.grammar.title;
 }
}
function count(data:CurriculumData,level:Level|null){
 const ids=new Set(data.units.filter(u=>u.level===level).map(u=>u.id));
 return data.attempts.filter(a=>ids.has(a.unitId)).length;
}
const taskKey=(unit:Unit,area:Area)=>unit.id+'/'+area;
export default function Curriculum(){
 const {route,go}=useNavigation();
 const [data,setData]=useState<CurriculumData|null>(null),[level,setLevel]=useState<Level|null>(null);
 const [exploring,setExploring]=useState(false);
 const [error,setError]=useState(''),[busy,setBusy]=useState(false);
 useEffect(()=>{
  let live=true;
  void Promise.all([api<CurriculumData>('curriculum'),api<{level:Level|null}>('learning-preferences')])
   .then(([path,pref])=>{if(live){setData(path);setLevel(pref.level);}})
   .catch(e=>{if(live)setError(e.message);});
  return()=>{live=false;};
 },[]);
 async function choose(next:Level|null){
  setBusy(true);setError('');
  try{await api('learning-preferences',{level:next},'PATCH');setLevel(next);setExploring(false);}
  catch(e){setError((e as Error).message);}finally{setBusy(false);}
 }
 const active=data?.units.find(unit=>areas.some(area=>taskKey(unit,area)===route.topic));
 const area=active&&areas.find(a=>taskKey(active,a)===route.topic);
 function open(unit:Unit,area:Area){void go({page:'Levels',topic:taskKey(unit,area)});}
 const attempts=data?.attempts??[];
 const nextArea=area&&areas[areas.indexOf(area)+1];
 if(active&&area)return <Lesson key={route.topic} unit={active} area={area} previous={attempts.find(a=>a.unitId===active.id&&a.area===area)}
  tutor={!!data?.tutor} onNext={nextArea?()=>open(active,nextArea):undefined} onSaved={saved=>setData(current=>current&&({...current,attempts:[...current.attempts.filter(a=>a.unitId!==saved.unitId||a.area!==saved.area),saved]}))}/>;
 const shown=data?.units.filter(unit=>unit.level===(level??'A1'))??[];
 const next=shown.flatMap(unit=>areas.map(area=>({unit,area}))).find(({unit,area})=>!attempts.some(a=>a.unitId===unit.id&&a.area===area));
 const nextLevel=level&&levels[levels.indexOf(level)+1];
 const sample=data?.units.find(unit=>unit.level===nextLevel);
 const completed=data&&level?count(data,level):0;
 return <main className="explore-page curriculum curriculum-overview">
 <header className="levels-heading"><h1>Learning levels</h1><p>Choose a level to practise. You can switch levels at any time.</p></header>
 {!exploring&&data&&level&&<section className="level-progress"><div><h2>{level} learning path</h2>
 <p>{completed} of 12 activities completed</p><progress aria-label="Learning path progress" value={completed} max={12}/>
 {next&&<p>Up next · {next.unit.title}</p>}</div>
 {next?<button className="v2-button" onClick={()=>open(next.unit,next.area)}>Continue with {next.area}<ArrowRight size={17}/></button>
 :sample?<button className="v2-button" onClick={()=>open(sample,'Reading')}>Try the next level<ArrowRight size={17}/></button>
 :<p>Revisit any advanced activity for more practice.</p>}</section>}
 <div className="level-options" role="group" aria-label="Learning level">
 {levels.map((option,index)=><button key={option} aria-pressed={level===option} className="level-card" disabled={!data||busy}
  onClick={()=>void choose(option)}><strong>{option}</strong><span>{levelExamples[index]}</span>
  {level===option&&<small aria-hidden="true"><Check size={14}/> Selected</small>}</button>)}
 </div>
 <button className="v2-link" disabled={!data} onClick={()=>setExploring(value=>!value)} aria-expanded={exploring}><Compass size={17}/>{exploring?'Back to learning path':'Explore all levels'}</button>
 {!data&&!error&&<p role="status">Loading learning paths…</p>}
 {error&&<p role="alert">{error}</p>}
 {exploring&&data?<section className="level-index" aria-label="All levels">
 {levels.map(option=><section key={option}><h2>{option}</h2>{data.units.filter(unit=>unit.level===option).map(unit=><details key={unit.id}>
 <summary>{unit.title}</summary><p>{unit.objective}</p><div className="level-index-actions">{areas.map(area=><button key={area} className="v2-link" onClick={()=>open(unit,area)}>{area}<ArrowRight size={14}/></button>)}</div>
 </details>)}</section>)}</section>:<>

 {data&&!level&&<p className="level-preview">A1 preview · Select a level above to set your path.</p>}
 {shown.map(unit=><section className="route-unit" key={unit.id}><header><span className="kicker">{unit.level}</span><h2>{unit.title}</h2><p>{unit.objective}</p></header>
 <div className="route-activities">{areas.map(area=>{
  const Icon=icons[area],done=attempts.some(a=>a.unitId===unit.id&&a.area===area);
  return <button className="route-activity" key={area} onClick={()=>open(unit,area)}><Icon className="route-activity-icon" size={20} aria-hidden="true"/>
  <span className="route-activity-copy"><strong>{area}</strong>{done&&<small><Check size={14}/> Completed</small>}<span>{description(unit,area)}</span></span>
  <ArrowRight className="route-activity-arrow" size={17} aria-hidden="true"/></button>;
 })}</div></section>)}</>}
 <nav className="level-independent" aria-label="Independent practice"><h2>Practise independently</h2><div>{(['Stories','Practice','Vocabulary','Grammar'] as const).map(page=>
 <button className="v2-link" key={page} onClick={()=>void go({page})}>{page}<ArrowRight size={15}/></button>)}</div></nav>
 <p className="subtle">Levels guide practice. Completing a path is not a proficiency certificate.</p></main>;
}

function Lesson({unit,area,previous,tutor,onNext,onSaved}:{unit:Unit;area:Area;previous?:Attempt;tutor:boolean;onNext?:()=>void;onSaved:(a:Attempt)=>void}){
 const {go}=useNavigation();
 const [saved,setSaved]=useState(previous),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const requestId=useRef<string|null>(null);
 const item=area==='Reading'?unit.reading:area==='Listening'?unit.listening:null;
 const questions=item?[item[1]]:area==='Grammar'?unit.grammar.items.map(item=>item[0]):area==='Vocabulary'?unit.vocabulary.map(([,meaning])=>meaning):[area==='Speaking'?unit.speaking:unit.writing];
 const expected=item?[item[2]]:area==='Grammar'?unit.grammar.items.map(item=>item[1]):area==='Vocabulary'?unit.vocabulary.map(([word])=>word):[];
 const choices=area==='Reading'?unit.readingOptions:area==='Listening'?unit.listeningOptions:null;
 const [answers,setAnswers]=useState<string[]>(previous?.answers??questions.map(()=>''));
 const changes=answers.some((answer,i)=>answer!==(saved?.answers[i]??''));
 const voice=useVoice(text=>change(0,text));
 function change(index:number,text:string){
  requestId.current=null;
  setAnswers(current=>current.map((answer,i)=>i===index?text:answer));
 }
 useLeaveGuard(async()=>{
  if(busy)return false;
  if(voice.recording||voice.stopping)await voice.stopAndWait();
  return !(changes||voice.recording||voice.stopping)||window.confirm('Leave without saving this response?');
 },true,3);
 useEffect(()=>()=>window.speechSynthesis?.cancel(),[]);
 useEffect(()=>{
  function warn(event:BeforeUnloadEvent){
   if(changes||busy||voice.recording||voice.stopping)event.preventDefault();
  }
  window.addEventListener('beforeunload',warn);
  return()=>window.removeEventListener('beforeunload',warn);
 },[changes,busy,voice.recording,voice.stopping]);
 async function submit(event:FormEvent){
  event.preventDefault();
  if(busy||voice.recording||voice.stopping)return;
  const id=requestId.current??=crypto.randomUUID();
  setBusy(true);setError('');
  try{const result=await api<Attempt>('curriculum/attempts',{id,unitId:unit.id,area,answers});setSaved(result);setAnswers(result.answers);onSaved(result);}
  catch(e){setError((e as Error).message);}finally{setBusy(false);}
 }
 return <main className="explore-page curriculum curriculum-lesson"><button className="v2-link" onClick={()=>void go({page:'Levels'})}>Back to learning path</button>
 <span className="kicker">{unit.level} · {area}</span><h1>{area==='Grammar'?unit.grammar.title:unit.title}</h1>
 {area==='Reading'&&<p className="route-source">{item?.[0]}</p>}
 {area==='Listening'&&<><button className="v2-button" disabled={!('speechSynthesis' in window)} onClick={()=>speak(item![0],unit.level==='A1'?0.8:0.95)}><AudioLines size={18}/>Play audio</button>
 <details><summary>Read transcript</summary><p>{item?.[0]}</p></details></>}
 {area==='Grammar'&&<p className="route-source">{unit.grammarNote}</p>}
 {area==='Vocabulary'&&<details><summary>Study the six words</summary><dl>{unit.vocabulary.map(([word,meaning])=><div key={word}><dt>{word}</dt><dd>{meaning}</dd></div>)}</dl></details>}
 {['A1','A2'].includes(unit.level)&&!expected.length&&<details><summary>Need a starting phrase?</summary><p>{unit.id==='route-a1-1'?'“My name is…” or “I come by…”':unit.id==='route-a1-2'?'“I would like…” or “How much is…?”':unit.id==='route-a2-1'?'“We cannot go on… Can we meet at…?”':'“Let’s go to… first because…”'}</p></details>}
 {area==='Speaking'&&<p>Speak and review the transcript, or type your response.</p>}
 {area==='Speaking'&&<button className="v2-link" disabled={busy||voice.stopping} onClick={()=>voice.recording?void voice.stopAndWait():void voice.start()}>{voice.recording?'Stop recording':'Speak'}</button>}
 {area==='Speaking'&&voice.error&&<p role="status">{voice.error}</p>}
 <form className="route-form" onSubmit={submit}>
 {choices&&<fieldset disabled={busy}><legend>{questions[0]}</legend>{choices.map(option=><label className="route-choice" key={option}><input type="radio" name="choice" checked={answers[0]===option} onChange={()=>change(0,option)}/>{option}</label>)}
 {!changes&&saved?.correct&&<p>{saved.correct[0]?'Correct':'Suggested answer: '+expected[0]}</p>}</fieldset>}
 {!choices&&questions.map((q,i)=><label key={q}>{q}{expected.length?<input required value={answers[i]} maxLength={2000} disabled={busy} onChange={e=>change(i,e.target.value)}/>
 :<textarea required value={answers[i]} maxLength={2000} disabled={busy||voice.recording||voice.stopping} onChange={e=>change(i,e.target.value)}/>}
 {!changes&&saved?.correct&&<small>{saved.correct[i]?'Correct':'Suggested answer: '+expected[i]}</small>}</label>)}
 <button className="v2-button" disabled={busy||voice.recording||voice.stopping||answers.some(a=>!a.trim())}>{busy?'Working…':'Save response'}</button>
 </form>
 {saved&&!changes&&<div className="route-actions"><p role="status">Response saved.</p>
 <button className="v2-link" onClick={onNext??(()=>void go({page:'Levels'}))}>{onNext?'Continue to the next activity':'Return to learning path'}<ArrowRight size={16}/></button></div>}
 {saved&&!changes&&!expected.length&&<section><h2>Self-review</h2><p>Check that you answered every part of the task and kept your meaning clear.</p>
 {tutor&&<PilotFeedback key={saved.id} id={saved.id}/>}</section>}
 {error&&<p role="alert">{error}</p>}
 </main>;
}
