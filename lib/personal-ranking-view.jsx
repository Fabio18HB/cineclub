'use client';
import {ArrowUp,ArrowDown,Trash2,Plus,Trophy,Crown,Film,Globe,Lock} from 'lucide-react';
import {personalRanking} from './personal-ranking';
import {socialPreferences} from '../supabase/functions/cineclub-api/social-feed';

export function PersonalRanking({records=[],owner,busy,onSave,openMovie,browse,readOnly=false,ownerName,restricted=false,onVisibility}){
 const ranking=personalRanking(records,owner),movies=ranking.movies,sharing=socialPreferences(records,owner);
 const visibility=sharing.rankingPublic===true?'public':sharing.rankingPublic===false?'private':sharing.ranking?'friends':'private';
 function move(i,offset){if(busy||i+offset<0||i+offset>=movies.length)return;const next=[...movies];[next[i],next[i+offset]]=[next[i+offset],next[i]];onSave({movies:next},ranking.id)}
 function controls(movie,i){return !readOnly&&<div className="rank-edit-controls" role="group" aria-label={'Organizar '+movie.title}><button type="button" disabled={busy||i===0} aria-label={'Subir '+movie.title} title="Subir uma posição" onClick={()=>move(i,-1)}><ArrowUp size={17}/></button><button type="button" disabled={busy||i===movies.length-1} aria-label={'Descer '+movie.title} title="Descer uma posição" onClick={()=>move(i,1)}><ArrowDown size={17}/></button><button type="button" className="rank-remove" disabled={busy} aria-label={'Remover '+movie.title+' do ranking'} title="Remover do ranking" onClick={()=>onSave({movies:movies.filter(x=>x.id!==movie.id)},ranking.id)}><Trash2 size={16}/></button></div>}
 return <section className="monthly-ranking panel personal-ranking-v3" aria-label={readOnly?'Top 10 de '+ownerName:'Meu Ranking'}>
  <header className="rank-header"><div className="rank-heading"><span className="rank-heading-icon" aria-hidden="true"><Trophy size={24}/></span><div><div className="eyebrow">{readOnly?'O OLHAR DE '+ownerName:'DEZ FILMES. A SUA ASSINATURA.'}</div><h2>{readOnly?'Top 10 de '+ownerName:'Meu Ranking'}</h2></div></div>{!readOnly&&<button type="button" className="secondary rank-add" aria-label="Adicionar filmes" onClick={browse}><Plus size={18}/><span className="rank-add-label">Adicionar filmes</span><span className="rank-add-label-mobile">Adicionar</span></button>}</header>
  <p className="rank-intro">{readOnly?'As histórias que conquistaram um lugar entre as favoritas.':'Seu cinema, em dez escolhas.'}</p>
  {!readOnly&&onVisibility&&<div className="rank-sharing"><label>{visibility==='public'?<Globe size={16}/>:<Lock size={16}/>}<select aria-label="Visibilidade do Meu Ranking" value={visibility} disabled={busy} onChange={e=>onVisibility({public:e.target.value==='public'},sharing.rankingVisibilityId)}>{visibility==='friends'&&<option value="friends" disabled>Amigos (atual)</option>}<option value="private">Privado</option><option value="public">Público</option></select></label><small>{visibility==='public'?'Seu Top 10 aparece no seu perfil.':visibility==='friends'?'Compartilhado com amigos pela configuração anterior.':'Um Top 10 só seu. Somente você pode ver.'}</small></div>}
  {restricted?<div className="rank-blank"><Lock size={30}/><h3>Uma seleção reservada.</h3><p>Este ranking não está compartilhado com você.</p></div>:movies.length?<>
   <div className="rank-section-label"><span>SUA SELEÇÃO EM CARTAZ</span><i/><small>Do primeiro ao décimo lugar</small></div>
   <ol className="rank-gallery" aria-label="Filmes do ranking em ordem de preferência">{movies.map((movie,i)=><li key={movie.id} className={i===0?'rank-ticket rank-ticket-first':'rank-ticket rank-ticket-film'}>
    <button type="button" className="rank-ticket-movie" onClick={()=>openMovie(movie)} aria-label={(i+1)+'º lugar: '+movie.title+' — ver filme'}>
     {i===0&&<span className="rank-ticket-watermark" aria-hidden="true">01</span>}
     <span className="rank-ticket-poster">{movie.poster?<img src={'https://image.tmdb.org/t/p/'+(i===0?'w500':'w342')+movie.poster} alt={'Capa de '+movie.title} loading="lazy"/>:<span className="rank-ticket-no-poster"><Film size={35}/></span>}{i>0&&<span className={'rank-ticket-number'+(i<3?' rank-ticket-medal':'')} aria-hidden="true">{String(i+1).padStart(2,'0')}</span>}</span>
     <span className="rank-ticket-copy">{i===0?<><span className="rank-ticket-premiere"><Crown size={15}/>PRIMEIRO LUGAR</span><span className="rank-ticket-caption">O filme que fica.</span></>:<span className="rank-ticket-caption">{String(i+1).padStart(2,'0')} / SELEÇÃO PESSOAL</span>}<strong>{movie.title}</strong><small>{movie.year}</small>{i===0&&<span className="rank-ticket-admit"><Film size={13}/>INGRESSO Nº 01 <i/>ESCOLHA ESPECIAL</span>}</span>
    </button>
    {controls(movie,i)}
   </li>)}</ol>
   <footer className="rank-footer"><div><span className="rank-frame-count" aria-hidden="true">{Array.from({length:10},(_,i)=><i key={i} className={i<movies.length?'filled':''}/>)}</span><span><strong>{movies.length}</strong> de 10 histórias</span></div>{!readOnly&&<small>Use as setas para mudar a ordem.</small>}</footer>
  </>:<div className="rank-blank"><span className="rank-empty-ticket" aria-hidden="true"><Film size={33}/><b>01</b></span><h3>{readOnly?'O primeiro lugar ainda está em aberto.':'Qual filme merece abrir essa lista?'}</h3><p>{readOnly?'Este usuário ainda não montou seu Top 10.':'Monte uma seleção com as histórias que mais marcaram você.'}</p>{!readOnly&&<button type="button" className="text-button" onClick={browse}>Escolher meu primeiro filme<Plus size={16}/></button>}</div>}
 </section>;
}
