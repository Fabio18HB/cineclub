'use client';
import {useEffect,useRef,useState} from 'react';
import {Star,Sparkles,Check,MoveHorizontal} from 'lucide-react';
import {ratingExperiences,ratingFromKey,ratingFromPosition} from './rating-experience';

function RatingSpark({value,pulse}){
 const mouth=value>=4?'M39 54 Q48 66 57 54':value===3?'M40 56 Q48 61 56 56':(value===2||!value)?'M41 57 L55 57':'M41 59 Q48 52 55 59';
 return <div className={'rating-spark '+(value?'is-awake':'')} key={pulse} aria-hidden="true">
  <div className="rating-spark-halo"/>
  <svg viewBox="0 0 96 96"><path className="rating-spark-body" d="M48 7 60 32 88 36 68 56 73 84 48 71 23 84 28 56 8 36 36 32Z" strokeLinejoin="round"/>
   <g className="rating-spark-face"><ellipse cx="39" cy="46" rx="2.7" ry={value===5?'2':'3.5'}/><ellipse cx="57" cy="46" rx="2.7" ry={value===5?'2':'3.5'}/><path d={mouth} fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round"/>{value>=4&&<><ellipse className="spark-cheek" cx="32" cy="53" rx="4" ry="2.3"/><ellipse className="spark-cheek" cx="64" cy="53" rx="4" ry="2.3"/></>}</g>
  </svg>
  {pulse>0&&value>0&&<div className="rating-spark-confetti">{Array.from({length:8},(_,i)=><i key={i} style={{'--angle':i*45+'deg','--distance':(i%2?67:56)+'px'}}/>)}</div>}
 </div>
}

export function FilmReviewForm({review,onSave}){
 const initial=Number(review?.data.rating),[rating,setRating]=useState(initial>=1&&initial<=5?initial:0),[hover,setHover]=useState(0),[text,setText]=useState(review?.data.text||''),[saving,setSaving]=useState(false),[error,setError]=useState(''),[success,setSuccess]=useState(''),[pulse,setPulse]=useState(0),[dragging,setDragging]=useState(false);
 const lock=useRef(false),dirty=useRef(false),stars=useRef([]),gesture=useRef(null),suppressClick=useRef(false),active=hover||rating,experience=ratingExperiences[active-1];
 useEffect(()=>{if(dirty.current)return;const value=Number(review?.data.rating);setRating(value>=1&&value<=5?value:0);setText(review?.data.text||'')},[review?.id]);
 function choose(value){if(lock.current)return;dirty.current=true;setRating(value);setHover(0);setError('');setSuccess('');setPulse(p=>p+1)}
 function keyboard(e,value){const next=ratingFromKey(value,e.key);if(next!==null){e.preventDefault();choose(next);stars.current[next-1]?.focus()}}
 function atPointer(e){const bounds=stars.current.filter(Boolean).map(node=>{const r=node.getBoundingClientRect();return {left:r.left,width:r.width}});return ratingFromPosition(e.clientX,bounds)}
 function pointerDown(e){if(lock.current||!e.isPrimary||e.button!==0)return;suppressClick.current=false;gesture.current={id:e.pointerId,x:e.clientX,y:e.clientY,drag:false,cancelled:false}}
 function pointerMove(e){const g=gesture.current;if(!g||g.id!==e.pointerId||g.cancelled)return;const dx=Math.abs(e.clientX-g.x),dy=Math.abs(e.clientY-g.y);if(!g.drag){if(dy>8&&dy>dx){g.cancelled=true;setHover(0);return}if(dx<7)return;g.drag=true;setDragging(true);e.currentTarget.setPointerCapture(e.pointerId)}setHover(atPointer(e))}
 function pointerUp(e){const g=gesture.current;if(!g||g.id!==e.pointerId)return;gesture.current=null;setDragging(false);if(g.drag){suppressClick.current=true;const value=atPointer(e);choose(value);stars.current[value-1]?.focus({preventScroll:true});if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId)}else if(g.cancelled){suppressClick.current=true;setHover(0)}}
 function pointerCancel(){gesture.current=null;setDragging(false);setHover(0);suppressClick.current=true}
 async function submit(e){e.preventDefault();if(lock.current)return;if(!rating){setError('Escolha de 1 a 5 estrelas para avaliar.');return}lock.current=true;setSaving(true);setError('');setSuccess('');try{await onSave({rating,text:text.trim()});dirty.current=false;setSuccess('Avaliação salva com '+rating+' de 5 estrelas.')}catch(e){setError(e.message||'Não foi possível salvar. Tente novamente; sua avaliação continua aqui.')}finally{lock.current=false;setSaving(false)}}
 return <form className="film-review-studio" onSubmit={submit}>
  <header><span className="eyebrow">CADA OLHAR CONTA</span><h3>Como essa história ficou com você?</h3><p>Transforme sua experiência em estrelas.</p></header>
  <div className={'rating-stage rating-playground '+(rating?'has-rating ':'')+(dragging?'is-dragging':'')} data-rating={active}>
   <div className="rating-reaction"><RatingSpark value={active} pulse={pulse}/><div className="rating-score" aria-hidden="true"><strong>{active||'—'}</strong><span>/ 5</span></div></div>
   <div className="rating-stars-track" role="radiogroup" aria-label="Sua avaliação de 1 a 5 estrelas" onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerCancel} onLostPointerCapture={()=>{if(gesture.current)pointerCancel()}} onPointerLeave={()=>{if(!gesture.current?.drag)setHover(0)}}>
    {ratingExperiences.map((item,i)=>{const value=i+1;return <button key={value} type="button" role="radio" aria-checked={rating===value} aria-label={value+(value===1?' estrela: ':' estrelas: ')+item.title} tabIndex={(rating||1)===value?0:-1} disabled={saving} ref={node=>stars.current[i]=node} className={'rating-star '+(value<=active?'is-lit':'')+(value===active?' is-tip':'')} onClick={e=>{if(e.detail>0&&suppressClick.current){suppressClick.current=false;return}choose(value)}} onKeyDown={e=>keyboard(e,value)} onPointerEnter={e=>{if(e.pointerType==='mouse'&&!gesture.current?.cancelled)setHover(value)}} style={{'--star-rise':[6,1,0,1,6][i]+'px','--star-index':i}}><Star size={38} strokeWidth={1.5} fill={value<=active?'currentColor':'none'}/><span aria-hidden="true">{value}</span></button>})}
   </div>
   <div className="rating-gesture-hint"><MoveHorizontal size={15}/>Deslize pelas estrelas ou toque na sua nota</div>
   <div className="rating-experience" aria-live="polite"><strong><Sparkles size={17}/>{experience?.title||'Uma história. A sua constelação.'}</strong><p>{experience?.description||'Acenda as estrelas para contar como foi. No teclado, use as setas.'}</p></div>
   <button type="button" className="text-button clear-rating" disabled={saving||!rating} onClick={()=>choose(0)} style={{visibility:rating?'visible':'hidden'}}>Limpar nota</button>
  </div>
  <label className="review-note-label">O que ficou depois dos créditos?<textarea aria-label="Sua opinião sobre o filme" value={text} maxLength={2000} rows={3} disabled={saving} placeholder="Uma cena, uma sensação, algo que você levaria para uma conversa…" onChange={e=>{dirty.current=true;setText(e.target.value);setSuccess('');setError('')}}/></label>
  <div className="review-note-count">{text.length}/2000 · comentário opcional</div>
  {error&&<p className="review-save-error" role="alert">{error}</p>}{success&&<p className="review-save-success" role="status"><Check size={17}/>{success}</p>}
  <div className="review-studio-footer"><small>Sua avaliação pessoal, independente da nota do IMDb.</small><button className="primary" disabled={saving||!rating} type="submit">{saving?<><span className="loading-spinner"/>Salvando…</>:<><Star size={17} fill="currentColor"/>{review?'Atualizar avaliação':'Salvar minha avaliação'}</>}</button></div>
 </form>
}
