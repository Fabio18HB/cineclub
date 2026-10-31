'use client';
import {useState,useEffect} from 'react';
const types={sub:'Assinatura',rent:'Alugar',buy:'Comprar',free:'Grátis',tve:'TV por assinatura'};
function providerKey(name){return name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\(via amazon prime\)|amazon channel|amazon channels|channel/g,'').replace(/[^a-z0-9+]/g,'').replace('hbomax','max').replace('amazonprimevideo','amazon').replace('primevideo','amazon').replace('amazonvideo','amazon')}
function ServiceLogo({name,providers,url}){
 const [failed,setFailed]=useState(false);
 const key=providerKey(name);const matched=providers.find(p=>providerKey(p.provider_name)===key)||providers.find(p=>key.length>2&&(providerKey(p.provider_name).startsWith(key)||key.startsWith(providerKey(p.provider_name))));
 const domains=[['universal','universalplus.com'],['max','max.com'],['apple','tv.apple.com'],['amazon','primevideo.com'],['netflix','netflix.com'],['disney','disneyplus.com'],['paramount','paramountplus.com'],['mubi','mubi.com'],['globoplay','globoplay.globo.com']];
 const domain=domains.find(([part])=>key.includes(part))?.[1]||new URL(url).hostname;
 const src=matched?.logo_path?'https://image.tmdb.org/t/p/w92'+matched.logo_path:'https://www.google.com/s2/favicons?domain='+encodeURIComponent(domain)+'&sz=128';
 return failed?<span className="service-logo-fallback" aria-hidden="true">{name.replace(/\(.*?\)/g,'').trim()}</span>:<img src={src} alt="" width="56" height="56" loading="lazy" onError={()=>setFailed(true)}/>;
}
export function StreamingOptions({movie,detail,onHistory}){
 const [sources,setSources]=useState(null);
 useEffect(()=>{let active=true;setSources(null);fetch('/api/streaming?id='+movie.id).then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{if(active)setSources(d)}).catch(()=>{if(active)setSources({unavailable:true})});return()=>{active=false}},[movie.id]);
 const regional=detail?.movie?.['watch/providers']?.results?.BR;
 const providers=[...new Map(['flatrate','rent','buy','free','ads'].flatMap(type=>(regional?.[type]||[]).map(p=>[p.provider_id,p]))).values()];
 const fallback=regional?.link||'https://www.justwatch.com/br/busca?q='+encodeURIComponent(movie.title);
 function history(service,url){onHistory({title:movie.title,service,url,movie:{id:movie.id,title:movie.title,original:movie.original||movie.title,poster:movie.poster||'',year:movie.year,genre:movie.genre||''}})}
 return <div className="watch-box"><h3>Onde assistir</h3>{sources?.offers?.length?<><div className="streaming-offers">{sources.offers.map(o=><a key={o.name+o.type+o.url} className="streaming-offer service-logo-link" title={o.name+' · '+types[o.type]} aria-label={'Assistir '+movie.title+' em '+o.name+' · '+types[o.type]+' (abre em nova aba)'} href={o.url} target="_blank" rel="noopener noreferrer" onClick={()=>history(o.name,o.url)}><ServiceLogo name={o.name} providers={providers} url={o.url}/></a>)}</div><p className="small-note">Links e disponibilidade no Brasil por <a href="https://www.watchmode.com" target="_blank" rel="noreferrer">Watchmode</a>. Pode ser necessário entrar na conta, assinar ou pagar pelo filme.</p></>:<>{!sources?<p className="small-note" role="status">Consultando opções para assistir…</p>:<p className="small-note">{sources.unavailable?'Os links diretos estão indisponíveis neste momento.':sources.configured?'Não encontramos links diretos para este filme no Brasil.':'Links diretos por serviço ainda não estão disponíveis.'} Consulte as opções abaixo.</p>}{providers.length>0&&<><div className="provider-list">{providers.map(p=><span className="service-logo-link" key={p.provider_id} title={p.provider_name} aria-label={p.provider_name}><ServiceLogo name={p.provider_name} providers={providers} url={fallback}/></span>)}</div><p className="small-note">Disponibilidade no Brasil por JustWatch, via TMDB.</p></>}</>}<a className="primary streaming-fallback" href={fallback} target="_blank" rel="noopener noreferrer" onClick={()=>history('JustWatch',fallback)}>Consultar todas as opções ↗</a><p className="small-note">Valores e disponibilidade podem mudar.</p></div>
}
