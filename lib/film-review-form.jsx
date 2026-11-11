'use client';
import {useEffect,useRef,useState} from 'react';
import {Star,Check,MoveHorizontal} from 'lucide-react';
import {ratingExperiences,ratingFromKey,ratingFromPosition} from './rating-experience';

export function FilmReviewForm({review,onSave,onRemove}){
 const initial=Number(review?.data.rating),[rating,setRating]=useState(initial>=1&&initial<=5?initial:0),[hover,setHover]=useState(0),[text,setText]=useState(review?.data.text||''),[saving,setSaving]=useState(false),[error,setError]=useState(''),[success,setSuccess]=useState(''),[dragging,setDragging]=useState(false),[selectionPulse,setSelectionPulse]=useState(0);
 const lock=useRef(false),dirty=useRef(false),stars=useRef([]),gesture=useRef(null),suppressClick=useRef(false),active=hover||rating,experience=ratingExperiences[active-1];
 useEffect(()=>{if(dirty.current)return;const value=Number(review?.data.rating);setRating(value>=1&&value<=5?value:0);setText(review?.data.text||'')},[review?.id]);
 function choose(value){if(lock.current)return;dirty.current=true;setRating(value);setHover(0);setError('');setSuccess('');setSelectionPulse(n=>value?n+1:0)}
 async function selectStar(value){
  if(lock.current)return;
  if(value!==rating){choose(value);return;}
  if(!review){choose(0);return;}
  lock.current=true;setSaving(true);setError('');setSuccess('');
  try{await onRemove();dirty.current=false;setRating(0);setHover(0);setText('');setSelectionPulse(0);setSuccess('Avaliação removida.');}
  catch(e){setError(e.message||'Não foi possível retirar a avaliação. Tente novamente.');}
  finally{lock.current=false;setSaving(false);}
 }
 function keyboard(e,value){const next=ratingFromKey(value,e.key);if(next!==null){e.preventDefault();choose(next);stars.current[next-1]?.focus()}}
 function atPointer(e){const bounds=stars.current.filter(Boolean).map(node=>{const r=node.getBoundingClientRect();return {left:r.left,width:r.width}});return ratingFromPosition(e.clientX,bounds)}
 function pointerDown(e){if(lock.current||!e.isPrimary||e.button!==0)return;suppressClick.current=false;gesture.current={id:e.pointerId,x:e.clientX,y:e.clientY,drag:false,cancelled:false}}
 function pointerMove(e){const g=gesture.current;if(!g||g.id!==e.pointerId||g.cancelled)return;const dx=Math.abs(e.clientX-g.x),dy=Math.abs(e.clientY-g.y);if(!g.drag){if(dy>8&&dy>dx){g.cancelled=true;setHover(0);return}if(dx<7)return;g.drag=true;setDragging(true);e.currentTarget.setPointerCapture(e.pointerId)}setHover(atPointer(e))}
 function pointerUp(e){const g=gesture.current;if(!g||g.id!==e.pointerId)return;gesture.current=null;setDragging(false);if(g.drag){suppressClick.current=true;const value=atPointer(e);choose(value);stars.current[value-1]?.focus({preventScroll:true});if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId)}else if(g.cancelled){suppressClick.current=true;setHover(0)}}
 function pointerCancel(){gesture.current=null;setDragging(false);setHover(0);suppressClick.current=true}
 async function submit(e){e.preventDefault();if(lock.current)return;if(!rating){setError('Escolha de 1 a 5 estrelas para avaliar.');return}lock.current=true;setSaving(true);setError('');setSuccess('');try{await onSave({rating,text:text.trim()});dirty.current=false;setSuccess('Avaliação salva com '+rating+' de 5 estrelas.')}catch(e){setError(e.message||'Não foi possível salvar. Tente novamente; sua avaliação continua aqui.')}finally{lock.current=false;setSaving(false)}}
 return <form className="film-review-studio" onSubmit={submit}>
  <header><span className="eyebrow">SUA AVALIAÇÃO</span><h3>E aí, valeu a sessão?</h3><p>Escolha de 1 a 5 estrelas e conte o que achou.</p></header>
  <div className={'rating-stage rating-editor '+(rating?'has-rating ':'')+(dragging?'is-dragging':'')} data-rating={active}>
   <div className="rating-score" aria-hidden="true"><strong key={selectionPulse} className={selectionPulse?'rating-score-refresh':''}>{active||'—'}</strong><span>/ 5 estrelas</span></div>
   <div className="rating-stars-track" role="radiogroup" aria-label="Sua avaliação de 1 a 5 estrelas" onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerCancel} onLostPointerCapture={()=>{if(gesture.current)pointerCancel()}} onPointerLeave={()=>{if(!gesture.current?.drag)setHover(0)}}>
    {ratingExperiences.map((item,i)=>{const value=i+1;return <button key={value} type="button" role="radio" aria-checked={rating===value} aria-label={value+(value===1?' estrela: ':' estrelas: ')+item.title} tabIndex={(rating||1)===value?0:-1} disabled={saving} ref={node=>stars.current[i]=node} className={'rating-star '+(value<=active?'is-lit':'')+(value===active?' is-tip':'')} onClick={e=>{if(e.detail>0&&suppressClick.current){suppressClick.current=false;return}selectStar(value)}} onKeyDown={e=>keyboard(e,value)} onPointerEnter={e=>{if(e.pointerType==='mouse'&&!gesture.current?.cancelled)setHover(value)}} style={{'--star-rise':'0px','--star-index':i}}><span key={selectionPulse+'-'+value} className={'rating-star-art '+(selectionPulse&&value<=rating?'is-illuminated ':'')+(selectionPulse&&value===rating?'is-confirmed':'')} aria-hidden="true"><Star size={38} strokeWidth={1.5} fill={value<=active?'currentColor':'none'}/></span><span aria-hidden="true">{value}</span></button>})}
   </div>
   <div className="rating-gesture-hint"><MoveHorizontal size={15}/>Toque para avaliar. Toque na mesma estrela para retirar.</div>
   <div className="rating-experience" aria-live="polite"><strong>{experience?.title||'Qual é a sua nota?'}</strong><p>{experience?.description||'Toque nas estrelas ou deslize para escolher. Você também pode usar as setas do teclado.'}</p></div>
  </div>
  <label className="review-note-label">Seu comentário<textarea aria-label="Sua opinião sobre o filme" value={text} maxLength={2000} rows={3} disabled={saving} placeholder="O que funcionou para você? O que poderia ser melhor?" onChange={e=>{dirty.current=true;setText(e.target.value);setSuccess('');setError('')}}/></label>
  <div className="review-note-count">{text.length}/2000 · comentário opcional</div>
  {error&&<p className="review-save-error" role="alert">{error}</p>}{success&&<p className="review-save-success" role="status"><Check size={17}/>{success}</p>}
  <div className="review-studio-footer"><small>Sua avaliação pessoal, independente da nota do IMDb.</small><button className="primary" disabled={saving||!rating} type="submit">{saving?<><span className="loading-spinner"/>Salvando…</>:<><Star size={17} fill="currentColor"/>{review?'Atualizar avaliação':'Salvar minha avaliação'}</>}</button></div>
 </form>
}
