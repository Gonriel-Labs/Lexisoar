import CurriculumLink from './CurriculumLink';
const Curriculum=lazy(()=>import('./Curriculum'));
import {useEffect,useRef,useState,lazy,Suspense} from 'react';
import {ArrowRight,AudioLines,BookOpen,ChevronDown,Layers,Moon,Shapes,Sun,X,Home,Compass,ChartNoAxesCombined} from 'lucide-react';
import {animateThemeSwitch} from './themeTransition';
import SectionBoundary from './SectionBoundary';
import {useNavigation,type Page} from './navigation';
import {WebLogin,WebAccount} from './WebAccount';
import LearningHome from './LearningHome';
import {api,setCsrf} from './api';
import type {Chapter,StudyRun} from '../shared/chapters';
import type {StudySnapshot} from './useStudy';
import {useDialogFocus} from './useDialogFocus';
import {IndicatorLayer,useIndicator,usePresence} from './motion';
// Lazy sections are declared after the imports: Vite's dev transform turns imports into
// const bindings, so using `lazy` above its import throws in development.
const StoriesView=lazy(()=>import('./StoriesView'));
const VocabularyView=lazy(()=>import('./VocabularyView'));
const GrammarView=lazy(()=>import('./GrammarView'));
const LegacyApp=lazy(()=>import('./LegacyApp'));
const ChapterPlayer=lazy(()=>import('./ChapterPlayer'));
const ProgressView=lazy(()=>import('./ProgressView'));
export type Account={label:string;csrf:string;chatgpt:boolean;signedIn:boolean;cloudConfigured:boolean;remote?:boolean;openSignup?:boolean;tutor?:boolean;needsLogin?:boolean;owner?:string};
const mainPages=['Home','Stories','Practice','Vocabulary','Grammar','Progress'];
const mobilePages=[{name:'Home',Icon:Home},{name:'Explore',Icon:Compass},{name:'Progress',Icon:ChartNoAxesCombined}];
const explore=[{name:'Stories',Icon:BookOpen,text:'Read, listen, speak and write in one situation.'},{name:'Practice',Icon:Compass,text:'Choose one of the four English skills.'},{name:'Vocabulary',Icon:Layers,text:'Learn words and review their meanings.'},{name:'Grammar',Icon:Shapes,text:'Understand a pattern and build sentences.'}];
function AppContent(){
 const {route,go}=useNavigation();
 const [account,setAccount]=useState<Account|null>(null),[chapter,setChapter]=useState<Chapter|null>(null),[runs,setRuns]=useState<StudyRun[]>([]),[active,setActive]=useState<StudySnapshot|null>(null),[page,setPage]=useState('Home'),[menu,setMenu]=useState(false),[error,setError]=useState(''),[busy,setBusy]=useState(false),[setup,setSetup]=useState(false),[consent,setConsent]=useState(false),[models,setModels]=useState<{id:string;name:string}[]>([]),[model,setModel]=useState('');
 const [chapters,setChapters]=useState<Chapter[]>([]);
 const [targetActivity,setTargetActivity]=useState('');
 const [grammarTopic,setGrammarTopic]=useState('');
 const [vocabTraining,setVocabTraining]=useState(false);
 const [dark,setDark]=useState(()=>localStorage.getItem('stride-theme')==='dark');
 const dialogRef=useDialogFocus(setup,()=>{if(!busy)setSetup(false);});
 const setupLayer=usePresence(setup,180),menuLayer=usePresence(menu,120);
 const exploring=['Stories','Practice','Vocabulary','Grammar','Levels'].includes(page);
 const desktopNav=useIndicator<HTMLElement>(page),mobileNav=useIndicator<HTMLDivElement>((exploring?'Explore':page)+(vocabTraining?':hidden':''));
 const tools=useRef<HTMLDivElement>(null),menuButton=useRef<HTMLButtonElement>(null);
 useEffect(()=>{document.documentElement.dataset.theme=dark?'dark':'light';localStorage.setItem('stride-theme',dark?'dark':'light');},[dark]);
 // The account menu closes on an outside press or Escape, returning focus to its button.
 useEffect(()=>{if(!menu)return;const press=(e:PointerEvent)=>{if(!tools.current?.contains(e.target as Node))setMenu(false);};const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){setMenu(false);menuButton.current?.focus();}};document.addEventListener('pointerdown',press);document.addEventListener('keydown',key);return()=>{document.removeEventListener('pointerdown',press);document.removeEventListener('keydown',key);};},[menu]);
 async function load(){const a=await api<Account>('session');setCsrf(a.csrf);setAccount(a);if(a.needsLogin)return;const s=await api('study-sessions');setRuns(s.runs);}
 useEffect(()=>{if(!account||account.needsLogin||route.page!=='Stories'||chapters.length)return;let cancelled=false;void api('chapters').then(c=>{if(!cancelled){setChapters(c.chapters);setChapter(previous=>c.chapters.find((chapter:Chapter)=>chapter.id===previous?.id)??c.chapters[0]);}}).catch(e=>{if(!cancelled)setError(e.message);});return()=>{cancelled=true;};},[!!account,account?.needsLogin,route.page,chapters.length]);
 const booted=useRef(false),routeRequest=useRef(0),startId=useRef<string|null>(null);
 useEffect(()=>{if(booted.current)return;booted.current=true;void load().catch(e=>setError(e.message));},[]);
 useEffect(()=>{if(!account||account.needsLogin)return;const token=++routeRequest.current;setPage(route.page);setTargetActivity(route.activity??'');setGrammarTopic(route.topic??'');setMenu(false);setError('');if(route.page==='Stories'&&route.session){setActive(null);setBusy(true);void api<StudySnapshot>('study-sessions/'+route.session).then(snapshot=>{if(token===routeRequest.current)setActive(snapshot);}).catch(e=>setError(e.message)).finally(()=>setBusy(false));}else setActive(null);},[route,!!account,account?.needsLogin]);
 useEffect(()=>{if(setup&&account?.chatgpt)void api('models').then(c=>{setModels(c.models);setModel(c.selected);}).catch(e=>setError(e.message));},[setup,account?.chatgpt]);
 function navigate(p:string){if(p==='Review')return void go({page:'Vocabulary',tab:'Train'});if(p==='Library')p='Practice';void go({page:p as Page});}
 function openGrammar(topic?:string){void go({page:'Grammar',topic});}
 function practise(id?:string){void go({page:'Practice',activity:id});}
 async function open(run:Pick<StudyRun,'id'>){await go({page:'Stories',session:run.id});}
 async function start(){if(!chapter)return;setBusy(true);setError('');try{const s=await api<StudySnapshot>('study-sessions',{chapterId:chapter.id,id:startId.current??=crypto.randomUUID()});if(consent){s.run.state.consent=true;s.run.state.model=model||undefined;s.run=(await api('study-sessions/'+s.run.id,{revision:s.run.revision,state:s.run.state},'PATCH')).run;}startId.current=null;setSetup(false);await go({page:'Stories',session:s.run.id},{bypass:true});await load();}catch(e){setError((e as Error).message);}finally{setBusy(false);}}
 async function exit(){await go({page:'Stories'},{bypass:true});try{await load();}catch(e){setError((e as Error).message);}}
 const toggleTheme=(e?:{clientX:number;clientY:number})=>animateThemeSwitch(!dark,()=>setDark(!dark),e);
 if(account?.needsLogin)return <WebLogin openSignup={account.openSignup}/>;
 if(active&&account)return <ChapterPlayer key={active.run.id} initial={active} account={account} onExit={exit} dark={dark} toggleTheme={toggleTheme} onNew={()=>{startId.current=null;setChapter(active.run.chapter);setActive(null);setSetup(true);}}/>;
 return <div className="stride-v2">
  <header className={"site-header"+(vocabTraining?" vocab-focused":"")}>
   <button className="wordmark" onClick={()=>navigate('Home')} aria-label="LexiSoar home"><span className="brand-mark" aria-hidden="true"><AudioLines size={21}/></span>LexiSoar<span className="wordmark-period">.</span></button>
   <nav className="desktop-nav" aria-label="Main navigation" ref={desktopNav.host}>{mainPages.map(p=><button aria-current={page===p?'page':undefined} className={page===p?'current':''} key={p} onClick={()=>navigate(p)}>{p}</button>)}<IndicatorLayer layer={desktopNav.layer}>{mainPages.map(p=><span key={p}>{p}</span>)}</IndicatorLayer></nav>
   <div className="header-tools" ref={tools}>
    <button className="quiet-icon theme-toggle" aria-label={dark?'Use light theme':'Use dark theme'} onClick={toggleTheme}>{dark?<Sun size={18}/>:<Moon size={18}/>}</button>
    <button className="account-button" ref={menuButton} onClick={()=>setMenu(!menu)} aria-expanded={menu} aria-label="Open menu"><span>{account?.signedIn?account.label[0].toUpperCase():'Y'}</span><ChevronDown size={14}/></button>
    {menuLayer.mounted&&<div className="account-menu" data-state={menuLayer.state} aria-hidden={menuLayer.closing||undefined} inert={menuLayer.closing}>{['Tutor','Settings'].map(p=><button key={p} onClick={()=>navigate(p)}>{p}</button>)}<small>{account?.signedIn?account.label:'Local workspace'}</small></div>}
   </div>
  </header>
  {error&&<div className="v2-error" role="alert">{error}<button onClick={()=>void load().then(()=>setError('')).catch(e=>setError(e.message))}>Try again</button></div>}
  {!account?<main className="learning-home" role="status">Loading LexiSoar…</main>
  :page==='Levels'?<Curriculum/>
  :page==='Home'?<LearningHome navigate={navigate} go={go} runs={runs} account={account}/>
  :page==='Vocabulary'?<Suspense fallback={<main className="vocabulary-page" role="status">Loading Vocabulary…</main>}><VocabularyView account={account} onTrainingChange={setVocabTraining}/></Suspense>
  :page==='Grammar'?<Suspense fallback={<main className="grammar-page" role="status">Loading Grammar…</main>}><GrammarView key={'Grammar'} account={account} targetTopic={grammarTopic} onTrainingChange={setVocabTraining}/></Suspense>
  :page==='Stories'?<StoriesView chapters={chapters} runs={runs} busy={busy} onOpen={r=>void open(r)} onStart={c=>{startId.current=null;setChapter(c);setSetup(true);}}/>
  :page==='Explore'?<main className="explore-page"><span className="kicker">CHOOSE WHAT TO PRACTISE</span><h1>Explore</h1><CurriculumLink/><p>Four ways to learn. Start anywhere.</p><div className="explore-grid" data-stagger>{explore.map(({name,Icon,text})=><button key={name} onClick={()=>navigate(name)}><span className="explore-icon" aria-hidden="true"><Icon size={22}/></span><strong>{name==='Practice'?'Skill practice':name}</strong><span>{text}</span><ArrowRight size={18}/></button>)}</div></main>
  :page==='Progress'?<><CurriculumLink progress/><ProgressView account={account} onPractice={practise} onResume={id=>void open({id})} onReview={()=>void go({page:'Vocabulary',tab:'Train'})} onGrammar={openGrammar}/></>
  :<div className="secondary-page"><div className="secondary-heading"><span className="kicker">{page==='Practice'?'SKILL PRACTICE':page.toUpperCase()}</span><button className="v2-link" onClick={()=>navigate('Home')}>Home <ArrowRight size={15}/></button></div><div className="legacy-host" key={page}>{account.remote&&['Settings','Tutor'].includes(page)?<WebAccount/>:<LegacyApp activityId={targetActivity} initialPage={page==='Practice'?'Practice':page}/>}</div></div>}
  {!vocabTraining&&<nav className="mobile-navigation" aria-label="Mobile navigation"><div className="mobile-nav-track" ref={mobileNav.host}>{mobilePages.map(({name,Icon})=><button key={name} aria-current={(page===name||(name==='Explore'&&exploring))?'page':undefined} onClick={()=>navigate(name)}><Icon size={20}/>{name}</button>)}<IndicatorLayer layer={mobileNav.layer}>{mobilePages.map(({name,Icon})=><span key={name}><Icon size={20}/>{name}</span>)}</IndicatorLayer></div></nav>}
  <footer className="v2-footer"><span>LexiSoar / field notes</span><span>{account?.remote?(account.openSignup?'0.9 · Web beta':'0.9 · Private web beta'):'0.9 · Saved on your device'}</span></footer>
  {setupLayer.mounted&&<div className="dialog-backdrop" data-state={setupLayer.state} aria-hidden={setupLayer.closing||undefined} inert={setupLayer.closing} onClick={e=>{if(e.target===e.currentTarget&&!busy)setSetup(false);}}><section ref={dialogRef} className="chapter-dialog" role="dialog" aria-modal="true" aria-labelledby="setup-title"><button className="dialog-close quiet-icon" aria-label="Close story setup" disabled={busy} onClick={()=>setSetup(false)}><X size={20}/></button><span className="kicker">BEFORE YOU STEP IN</span><h2 id="setup-title">{chapter?.title}</h2><p>Four connected scenes. Pause whenever you need to.</p>{runs.some(r=>r.chapterId===chapter?.id)&&<p className="restart-note">This starts a new run. Previous responses and recordings stay in your history.</p>}{account?.chatgpt?<><label className="plan-choice"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/><span><strong>Include feedback from my ChatGPT plan</strong><small>I have disabled app credit use in ChatGPT settings. This app cannot check that setting. Included limits apply; no paid fallback.</small></span></label>{consent&&<label className="model-label">Model<select value={model} onChange={e=>setModel(e.target.value)}>{models.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select></label>}</>:<p className="subtle">{account?.remote?'Self-review is available. Hosted tutor access is not enabled.':'Self-review is available. Connect ChatGPT in Settings for personal feedback.'}</p>}<button className="v2-button" onClick={()=>void start()} disabled={busy||(consent&&!model)}>{busy?'Opening story…':'Begin story'}<ArrowRight size={18}/></button><span className="setup-footnote">Fictional practice scenario · Not a TOEFL simulation</span></section></div>}
 </div>;
}

export default function App(){const {route}=useNavigation();return <SectionBoundary route={JSON.stringify(route)}><Suspense fallback={<main className="learning-home" role="status" aria-live="polite">Loading this section…</main>}><AppContent/></Suspense></SectionBoundary>;}
