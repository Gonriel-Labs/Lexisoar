import {flushSync} from 'react-dom';

type Origin={clientX:number;clientY:number}|undefined;

/**
 * Runs a light/dark switch as a circular reveal that grows from the click.
 * Falls back to an instant switch without View Transitions or with reduced motion.
 */
export function animateThemeSwitch(nextDark:boolean,apply:()=>void,origin?:Origin){
 const doc=document as Document&{startViewTransition?:(update:()=>void)=>unknown};
 const root=document.documentElement;
 const commit=()=>{root.dataset.theme=nextDark?'dark':'light';flushSync(apply);};
 if(!doc.startViewTransition||window.matchMedia('(prefers-reduced-motion: reduce)').matches){apply();return;}
 const x=origin?.clientX||innerWidth-60,y=origin?.clientY||36;
 root.style.setProperty('--theme-x',`${x}px`);
 root.style.setProperty('--theme-y',`${y}px`);
 root.style.setProperty('--theme-r',`${Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))}px`);
 doc.startViewTransition(commit);
}
