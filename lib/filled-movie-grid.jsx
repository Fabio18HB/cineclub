'use client';
import {useEffect,useRef,useState} from 'react';
// Keep real search results intact. Prefer complete rows when a nearby column count fits.
function fitColumns(preferred,count){
 if(!count)return preferred;
 for(let n=Math.min(preferred,count);n>=Math.max(2,Math.ceil(preferred*.65));n--)if(count%n===0)return n;
 return preferred;
}
export function FilledMovieGrid({items,movieCard,posterSize=0,rows,id,busy=false,children,maxColumns}){
 const ref=useRef(null),[preferred,setPreferred]=useState(2);
 useEffect(()=>{const node=ref.current;if(!node)return;
  const measure=()=>{const style=getComputedStyle(node),rootSize=parseFloat(getComputedStyle(document.documentElement).fontSize),gap=parseFloat(style.columnGap)||0,min=parseFloat(style.getPropertyValue('--movie-min-width'))*rootSize;const next=Math.max(1,Math.floor((node.clientWidth+gap)/(min+gap)));setPreferred(maxColumns?Math.min(maxColumns,next):next)};
  measure();const observer=new ResizeObserver(measure);observer.observe(node);return()=>observer.disconnect();
 },[posterSize,maxColumns]);
 const columns=maxColumns?preferred:rows&&items.length>=preferred*rows?preferred:fitColumns(preferred,items.length);
 const shown=rows?items.slice(0,columns*rows):items;
 return <div ref={ref} id={id} className={'movie-grid filled-movie-grid size-'+posterSize} style={{'--filled-columns':columns}} aria-busy={busy}>{children||shown.map(movieCard)}</div>;
}
