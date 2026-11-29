import {useEffect,useLayoutEffect,useRef,useState,type ReactNode} from 'react';

/* Motion helpers shared by the shell and the learning views.
   Everything here mutates styles directly or toggles data attributes, so the
   animations run in CSS (compositor) instead of re-rendering React each frame. */

const reduced=()=>typeof window!=='undefined'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Sliding selection indicator for tab-like groups.
 * The group renders a second, aria-hidden copy of its labels styled as "active";
 * that copy is clipped to the current item, so the highlight and the text colour
 * move together in one clip-path transition (no mismatched colour fades).
 */
export function useIndicator<T extends HTMLElement=HTMLElement>(active:unknown){
 const host=useRef<T>(null),layer=useRef<HTMLDivElement>(null);
 useLayoutEffect(()=>{
  const list=host.current,clip=layer.current;if(!list||!clip)return;
  const place=(animate:boolean)=>{
   const current=list.querySelector<HTMLElement>('[aria-current="page"],[aria-selected="true"],[aria-pressed="true"]');
   if(!current||current.offsetParent===null){clip.style.opacity='0';return;}
   const a=current.getBoundingClientRect(),o=clip.getBoundingClientRect();
   const inset=`inset(${Math.max(0,a.top-o.top)}px ${Math.max(0,o.right-a.right)}px ${Math.max(0,o.bottom-a.bottom)}px ${Math.max(0,a.left-o.left)}px round 999px)`;
   if(!animate||reduced()){clip.style.transition='none';clip.style.clipPath=inset;clip.style.opacity='1';void clip.offsetWidth;clip.style.transition='';return;}
   clip.style.opacity='1';clip.style.clipPath=inset;
  };
  const first=clip.dataset.ready!=='1';
  place(!first);clip.dataset.ready='1';
  // Snap (without animating) only when the group itself changes size, e.g. on a
  // window resize. ResizeObserver also reports once on observe; that is skipped.
  let size=`${list.clientWidth}x${list.clientHeight}`;
  const observer=new ResizeObserver(()=>{const next=`${list.clientWidth}x${list.clientHeight}`;if(next===size)return;size=next;place(false);});
  observer.observe(list);
  if(first)void document.fonts?.ready.then(()=>place(false));
  return()=>observer.disconnect();
 },[active]);
 return {host,layer};
}

/** The aria-hidden twin of a tab group, clipped by useIndicator. */
export function IndicatorLayer({layer,className='',children}:{layer:React.RefObject<HTMLDivElement|null>;className?:string;children:ReactNode}){
 return <div ref={layer} className={'indicator-layer '+className} aria-hidden="true">{children}</div>;
}

/**
 * Keeps an element mounted while it plays its exit animation.
 * `state` is "open" while visible and "closed" during the exit; consumers hide
 * the closing copy from assistive technology with aria-hidden/inert.
 */
export function usePresence(open:boolean,exitMs=160){
 const [mounted,setMounted]=useState(open),[state,setState]=useState<'open'|'closed'>(open?'open':'closed');
 useEffect(()=>{
  if(open){setMounted(true);setState('open');return;}
  setState('closed');
  const timer=setTimeout(()=>setMounted(false),reduced()?0:exitMs);
  return()=>clearTimeout(timer);
 },[open,exitMs]);
 return {mounted,state,closing:state==='closed'};
}

/** Remembers the last non-empty value so an exiting element can keep its content. */
export function useLatest<T>(value:T|null|undefined|''){
 const last=useRef(value);if(value)last.current=value;return last.current;
}
