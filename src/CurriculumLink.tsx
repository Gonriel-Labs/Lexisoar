import {useEffect,useState} from 'react';
import {ArrowRight} from 'lucide-react';
import {api} from './api';
import {useNavigation} from './navigation';
import type {Area,Level} from '../shared/curriculum';
import './curriculum.css';

type PathSummary={level:Level|null;completed:number;next:{unitId:string;area:Area}|null};
export default function CurriculumLink({progress=false}:{progress?:boolean}){
 const {go}=useNavigation();
 const [path,setPath]=useState<PathSummary|null>(null);
 useEffect(()=>{
  let live=true;
  void api<PathSummary>('curriculum/summary').then(summary=>{if(live)setPath(summary);}).catch(()=>{});
  return()=>{live=false;};
 },[]);
 const next=path?.next;
 return <aside className="route-link"><div><strong>{path?.level?path.level+' learning path':'Learning levels A1–C2'}</strong>
 <p>{path?.level?path.completed+' of 12 activities completed':'Choose a level to see what to practise first.'}</p></div>
 <button className="v2-button" onClick={()=>void go({page:'Levels',topic:next&&!progress?next.unitId+'/'+next.area:undefined})}>{next&&!progress?'Next: '+next.area:path?.level?'Open learning path':'Choose a level'}<ArrowRight size={17}/></button>
 {next&&!progress&&<button className="v2-link" onClick={()=>void go({page:'Levels'})}>Change level</button>}</aside>;
}
