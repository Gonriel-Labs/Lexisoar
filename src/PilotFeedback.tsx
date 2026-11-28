import {useState} from 'react';
import {api} from './api';
import type {TaskFeedback} from '../shared/chapters';

export default function PilotFeedback({id}:{id:string}){
 const [allowed,setAllowed]=useState(false);
 const [pending,setPending]=useState(false);
 const [result,setResult]=useState<TaskFeedback|null>(null);
 const [error,setError]=useState('');
 async function request(){
  if(!allowed||pending)return;
  setPending(true);setError('');
  try{setResult(await api<TaskFeedback>('pilot-feedback',{id,consent:true}));}
  catch(e){setError((e as Error).message);}finally{setPending(false);}
 }
 return <section className="pilot-feedback">
 <h3>Optional tutor feedback</h3>
 {result?<div role="status"><p>{result.strength}</p><p>{result.focus}</p>{result.example&&<blockquote>{result.example}</blockquote>}
 {result.retryPrompt!==result.focus&&<p>{result.retryPrompt}</p>}</div>:<>
 <label className="check-label"><input type="checkbox" checked={allowed} disabled={pending} onChange={e=>setAllowed(e.target.checked)}/> Send the saved response and exercise text to Groq.</label>
 <button className="v2-button" type="button" disabled={!allowed||pending} onClick={()=>void request()}>{pending?'Preparing feedback…':'Get feedback'}</button>
 </>}
 {error&&<p role="alert">{error}</p>}
 </section>;
}
