import CurriculumLink from './CurriculumLink';
import {useEffect,useState} from 'react';
import {ArrowRight,BookOpen,Compass,Layers,Shapes} from 'lucide-react';
import {api} from './api';
import type {VocabHome} from '../shared/vocabulary';
import type {StudyRun} from '../shared/chapters';
import type {Activity} from '../shared/content';
import type {Account} from './App';
import type {Destination} from './navigation';
import {recommend,type HomeGrammar} from './homeRecommendation';

/* Decorative waveform for the "next step" card: the brand mark, drawn once on load. */
const wave=Array.from({length:34},(_,i)=>Math.round(22+68*Math.abs(Math.sin(i*1.73+.6)*Math.cos(i*.41))));
function Wave(){return <div className="home-next-wave" aria-hidden="true">{wave.map((h,i)=><i key={i} style={{'--h':h,'--d':i} as React.CSSProperties}/>)}</div>;}

const paths=[
 {page:'Stories',icon:BookOpen,title:'Stories',text:'Read, listen, speak and write in one situation.',detail:'10 stories · About 25 min',button:'Browse stories'},
 {page:'Practice',icon:Compass,title:'Skill practice',text:'Choose a short Reading, Listening, Speaking or Writing task.',detail:'One skill at a time',button:'Open Practice'},
 {page:'Vocabulary',icon:Layers,title:'Vocabulary',text:'Choose words, recall meanings and review them later.',detail:'Words and examples in English',button:'Open Vocabulary'},
 {page:'Grammar',icon:Shapes,title:'Grammar',text:'Understand a pattern, then practise using it.',detail:'24 topics · Start anywhere',button:'Open Grammar'},
];

export default function LearningHome({navigate,go}:{navigate:(page:string)=>void;go:(d:Destination)=>Promise<boolean>;runs:StudyRun[];account:Account}){
 const [data,setData]=useState<{vocab:VocabHome;grammar:HomeGrammar;activities:Activity[];events:any[];runs:StudyRun[]}|null>(null),[error,setError]=useState(''),[refresh,setRefresh]=useState(0);
 useEffect(()=>{let active=true;void Promise.all([api<VocabHome>('vocabulary/entries'),api<HomeGrammar>('grammar/catalog'),api('catalog'),api('progress'),api('study-sessions')]).then(([vocab,grammar,catalog,progress,stories])=>{if(active){setData({vocab,grammar,activities:catalog.activities,events:progress.events,runs:stories.runs});setError('');}}).catch(e=>{if(active)setError(e.message);});return()=>{active=false;};},[refresh]);
 const suggestion=data?recommend(data):null;
 return <main className="learning-home">
  <div className="home-welcome compact" data-stagger><span className="kicker">YOUR NEXT STEP</span><h1>Ready to <em>practise?</em></h1><p>Continue where you paused, or choose something new.</p></div>
  <CurriculumLink/>
  <div className="home-top">
   <section className="home-next" aria-label="Suggested next activity" data-ready={suggestion?'true':undefined}>
    <Wave/>
    {suggestion?<div className="home-next-body" key="suggestion"><span className="kicker">{suggestion.detail}</span><h2>{suggestion.title}</h2><p>{suggestion.reason}</p><button className="v2-button" onClick={()=>void go(suggestion.destination)}>{suggestion.action}<ArrowRight size={18}/></button><small>Suggested from your saved work. You can always choose another activity.</small></div>
    :error?<div className="home-next-body" role="alert" key="error"><h2>Your next activity could not load.</h2><p>Your saved work has not been changed. You can still explore below.</p><button className="v2-button" onClick={()=>setRefresh(n=>n+1)}>Try again</button></div>
    :<p className="home-next-loading" role="status">Finding your next activity…</p>}
   </section>
   {(data||!error)&&<section className="home-pending" aria-label="Available reviews"><h2>Ready to review</h2>
    {data?<><button className="home-pending-action" data-due={data.vocab.summary.due>0||undefined} onClick={()=>void go({page:'Vocabulary',tab:'Train'})}><span className="home-pending-icon"><Layers size={20}/></span><span><strong>{data.vocab.summary.due} word reviews ready</strong><small>{data.vocab.summary.due?'Recall words from your collection.':data.vocab.summary.selected?'No words are due yet. Explore or choose new words.':'Choose words to start your collection.'}</small></span><ArrowRight size={18}/></button>
     <button className="home-pending-action" data-due={data.grammar.due>0||undefined} onClick={()=>void go({page:'Grammar',tab:'Review'})}><span className="home-pending-icon"><Shapes size={20}/></span><span><strong>{data.grammar.due} grammar patterns ready</strong><small>{data.grammar.due?'Revisit a pattern you studied.':'No patterns are due yet. Try a lesson first.'}</small></span><ArrowRight size={18}/></button></>
    :<div className="home-pending-skeleton" aria-hidden="true"><span/><span/></div>}
   </section>}
  </div>
  <div className="home-choice-heading"><h2>Choose what to practise</h2><p>Each area works on its own.</p></div>
  <section className="home-paths" aria-label="Ways to practise" data-stagger>{paths.map(({page,icon:Icon,title,text,detail,button})=><article className={'home-path home-path-'+page.toLowerCase()} key={page}><span className="home-path-icon"><Icon size={22}/></span><h2>{title}</h2><p>{text}</p><small>{detail}</small><button className="v2-link" onClick={()=>navigate(page)}>{button}<ArrowRight size={18}/></button></article>)}</section>
 </main>;
}
