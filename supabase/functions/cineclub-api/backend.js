import {recommendationProfile,selectRecommendations} from './personal-discovery.js';
import {cinemaCompatibility} from './cinema-taste.js';
import {communityKinds,visibleCommunityActivity,validateCommunityPost} from './community.js';
import {genreIdFor,matchesGenre} from './movie-genres.js';
import {cleanListName,listNameKey} from './list-names.js';
import {buildSocialFeed,socialPreferences,socialMovie} from './social-feed.js';
export function createHandler(env){
const fetch=(input,options={})=>{
 const url=new URL(input);const headers=new Headers(options.headers);
 if(url.origin==='https://api.themoviedb.org'&&env.TMDB_API_KEY){url.searchParams.set('api_key',env.TMDB_API_KEY);headers.delete('Authorization');}
 return globalThis.fetch(url,{...options,headers,signal:options.signal||AbortSignal.timeout(12000)});
};
const json=(data,status=200,headers={})=>Response.json(data,{status,headers:{'Cache-Control':'no-store',...headers}});
const uid=()=>crypto.randomUUID();
async function hash(password,salt){const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);return Array.from(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:new TextEncoder().encode(salt),iterations:100000,hash:'SHA-256'},key,256))).map(x=>x.toString(16).padStart(2,'0')).join('')}
async function handler(req){
try{
const url=new URL(req.url),path=url.pathname.slice(5),db=env.DB;
const one=(sql,...a)=>db.prepare(sql).bind(...a).first();
const all=async(sql,...a)=>(await db.prepare(sql).bind(...a).all()).results;
const run=(sql,...a)=>db.prepare(sql).bind(...a).run();
const sharedSettings=async owner=>(await Promise.all(['social-preferences','ranking-visibility'].map(kind=>all('SELECT * FROM records WHERE owner=? AND kind=?',owner,kind)))).flat().map(r=>({...r,data:JSON.parse(r.data)}));
const token=req.headers.get('cookie')?.match(/(?:^|; )cine_session=([^;]+)/)?.[1];
const session=token?await one('SELECT * FROM sessions WHERE id=? AND expires>?',token,Date.now()):null;
const user=session?(['record','remove','state','read-room','friends-feed'].includes(path)?{id:session.user}:await one('SELECT id,name,email,bio FROM users WHERE id=?',session.user)):null;
if(req.method!=='GET' && req.headers.get('origin') && req.headers.get('origin')!==url.origin)return json({error:'Origem inválida'},403);
const body=req.method==='GET'?{}:await req.json().catch(()=>({}));
const add=async(kind,data,room='',created=Date.now(),id=uid())=>{await run('INSERT INTO records(id,kind,owner,room,data,created) VALUES(?,?,?,?,?,?)',id,kind,user.id,room,JSON.stringify(data),created);return id};
if(path==='me'){if(user){const photo=await one('SELECT data FROM records WHERE owner=? AND kind=? ORDER BY created DESC LIMIT 1',user.id,'avatar');user.avatar=photo?JSON.parse(photo.data).image:'';const banner=await one('SELECT data FROM records WHERE owner=? AND kind=? ORDER BY created DESC LIMIT 1',user.id,'banner');user.banner=banner?JSON.parse(banner.data).image:'';}return json({user});}
if(['register','login'].includes(path)){
const email=String(body.email||'').trim().toLowerCase(),password=String(body.password||''),name=String(body.name||'').trim();
if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||password.length<8||password.length>256)return json({error:'Informe um e-mail válido e senha de 8 a 256 caracteres.'},400);
let u=await one('SELECT * FROM users WHERE email=?',email);
if(path==='register') {if(u)return json({error:'Este e-mail já está cadastrado.'},409);if(name.length<2||name.length>32)return json({error:'O apelido precisa ter de 2 a 32 caracteres.'},400);const salt=uid();u={id:uid(),name,email,hash:await hash(password,salt),salt};await run('INSERT INTO users(id,email,name,hash,salt,created) VALUES(?,?,?,?,?,?)',u.id,email,name,u.hash,salt,Date.now());}
else if(!u||await hash(password,u.salt)!==u.hash)return json({error:'E-mail ou senha incorretos.'},401);
const sid=uid();await run('INSERT INTO sessions(id,user,expires) VALUES(?,?,?)',sid,u.id,Date.now()+30*86400000);
return json({user:{id:u.id,name:u.name,email:u.email,bio:u.bio||''}},200,{'Set-Cookie':`cine_session=${sid}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=2592000`});
}
if(path==='catalog'){
 if(!(env.TMDB_TOKEN||env.TMDB_API_KEY))return json({connected:false,movies:[]});
 const requestedPage=url.searchParams.get('page')||'1';if(!/^[1-9]\d*$/.test(requestedPage)||Number(requestedPage)>500)return json({error:'Página inválida. Use um número de 1 a 500.'},400);
 const lang=['pt-BR','en-US','es-ES'].includes(url.searchParams.get('lang'))?url.searchParams.get('lang'):'pt-BR';
 const q=url.searchParams.get('q'), section=url.searchParams.get('section');
 const provider=({'Netflix':8,'Prime Video':119,'Disney+':337,'Max':1899,'Apple TV+':350})[url.searchParams.get('provider')];
 const genre=genreIdFor(url.searchParams.get('genre'));
 const year=url.searchParams.get('year');
 const endpoint=q?'search/movie':provider||genre||year?'discover/movie':section==='now'?'movie/now_playing':section==='upcoming'?'movie/upcoming':'movie/popular';
 const remote=new URL('https://api.themoviedb.org/3/'+endpoint);remote.searchParams.set('page',requestedPage);remote.searchParams.set('language',lang);remote.searchParams.set('region','BR');if(q)remote.searchParams.set('query',q.slice(0,120));
 if(year&&/^\d{4}$/.test(year))remote.searchParams.set(q?'primary_release_year':'primary_release_year',year);
 if(genre&&!q)remote.searchParams.set('with_genres',genre);
 if(provider&&!q){remote.searchParams.set('with_watch_providers',provider);remote.searchParams.set('watch_region','BR');}
 const r=await fetch(remote,{headers:{Authorization:'Bearer '+env.TMDB_TOKEN}});if(!r.ok)return json({error:'Catálogo externo indisponível.'},502);const result=await r.json();
 if(q&&genre)result.results=result.results.filter(m=>matchesGenre(m,url.searchParams.get('genre')));
 if(q&&provider){const checks=await Promise.all(result.results.map(async m=>{const r=await fetch(`https://api.themoviedb.org/3/movie/${m.id}/watch/providers`,{headers:{Authorization:'Bearer '+env.TMDB_TOKEN}});if(!r.ok)return null;const p=(await r.json()).results?.BR;return p&&['flatrate','rent','buy'].some(t=>(p[t]||[]).some(x=>x.provider_id===provider))?m:null}));result.results=checks.filter(Boolean);}
 return json({connected:true,...result});
}
if(path==='directors'){
 if(!(env.TMDB_TOKEN||env.TMDB_API_KEY))return json({connected:false,results:[]});
 const q=String(url.searchParams.get('q')||'').trim().slice(0,100);if(!q)return json({connected:true,results:[]});
 const headers={Authorization:'Bearer '+env.TMDB_TOKEN};
 const response=await fetch('https://api.themoviedb.org/3/search/person?language=pt-BR&query='+encodeURIComponent(q),{headers});if(!response.ok)return json({error:'Não foi possível consultar os diretores.'},502);
 const people=(await response.json()).results||[];const candidates=people.filter(p=>p.known_for_department==='Directing');
 if(url.searchParams.get('films')==='1'){
  const person=candidates.find(p=>p.name.toLowerCase()===q.toLowerCase())||candidates[0];if(!person)return json({connected:true,results:[]});
  const credits=await fetch(`https://api.themoviedb.org/3/person/${person.id}/movie_credits?language=pt-BR`,{headers});if(!credits.ok)return json({error:'Filmografia indisponível.'},502);
  const unique=new Map(((await credits.json()).crew||[]).filter(m=>m.job==='Director').map(m=>[m.id,m]));return json({connected:true,person,results:[...unique.values()].sort((a,b)=>(b.release_date||'').localeCompare(a.release_date||''))});
 }
 return json({connected:true,results:candidates});
}
if(path==='movie'){
 const id=url.searchParams.get('id');if(!/^\d+$/.test(id||''))return json({error:'Filme inválido'},400);
 if(!(env.TMDB_TOKEN||env.TMDB_API_KEY))return json({connected:false});
 const r=await fetch(`https://api.themoviedb.org/3/movie/${id}?language=pt-BR&append_to_response=credits,watch/providers,external_ids,alternative_titles`,{headers:{Authorization:'Bearer '+env.TMDB_TOKEN}});if(!r.ok)return json({error:'Filme indisponível'},502);const movie=await r.json();let rating=null,ratingVotes=null;
 if(env.OMDB_KEY&&movie.imdb_id){const rr=await fetch(`https://www.omdbapi.com/?apikey=${encodeURIComponent(env.OMDB_KEY)}&i=${movie.imdb_id}`);if(rr.ok){const d=await rr.json();if(d.Response==='True'){rating=d.imdbRating;const votes=Number(String(d.imdbVotes||'').replaceAll(',',''));ratingVotes=Number.isSafeInteger(votes)&&votes>0?votes:null;}}}
 return json({connected:true,movie,rating,ratingVotes});
}
if(!user)return json({error:'Entre na sua conta para continuar.'},401);
if(['push-subscribe','push-unsubscribe','push-test','read-room'].includes(path)&&req.method!=='POST')return json({error:'Método inválido'},405);
if(path==='push-key'){if(!env.PUSH)return json({error:'Notificações indisponíveis'},503);return json(await env.PUSH.key());}
if(path==='push-subscribe'){if(!env.PUSH)return json({error:'Notificações indisponíveis'},503);try{return json(await env.PUSH.subscribe(user,token,body.subscription))}catch{return json({error:'Não foi possível ativar as notificações deste aparelho.'},400)}}
if(path==='push-unsubscribe'){if(env.PUSH)await env.PUSH.unsubscribe(user,String(body.endpoint||''));return json({ok:true});}
if(path==='push-test'){if(!env.PUSH)return json({error:'Notificações indisponíveis'},503);await env.PUSH.test(user);const delivery=await env.PUSH.flush();return json({ok:delivery.delivered>0,delivery});}
if(path==='read-room'){const id=String(body.room||'');if(!await one('SELECT id FROM members WHERE room=? AND user=?',id,user.id))return json({error:'Conversa não encontrada'},403);const rows=await all('SELECT * FROM records WHERE owner=? AND kind=?',user.id,'chat-read');const previous=rows.find(x=>x.room===id);const at=Number(body.at);if(!Number.isSafeInteger(at)||at<0)return json({error:'Data inválida'},400);const data=JSON.stringify({at:Math.min(at,Date.now())});if(previous)await run('UPDATE records SET data=? WHERE id=?',data,previous.id);else await add('chat-read',JSON.parse(data),id);return json({ok:true});}
const isBlocked=async(other)=>Boolean(await one('SELECT id FROM records WHERE kind=? AND ((owner=? AND json_extract(data,?)=?) OR (owner=? AND json_extract(data,?)=?))','block',user.id,'$.to',other,other,'$.to',user.id));
const validImage=(image,max=100000)=>typeof image==='string'&&image.length<=max&&(image===''||/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/=]+$/.test(image));
if(path==='leave-group'){
 if(req.method!=='POST')return json({error:'Método inválido'},405);
 const result=await db.rpc('cineclub_leave_group',{room_id:String(body.room||''),actor_id:user.id});
 if(result.error)return json({error:result.error==='private_chat'?'Esta conversa não é um grupo.':'Você não participa deste grupo.'},403);
 return json(result);
}
if(path==='group-update'){
if(req.method!=='POST')return json({error:'Método inválido'},405);
const group=await one('SELECT * FROM records WHERE id=? AND kind=?',String(body.room||''),'room');if(!group||group.owner!==user.id)return json({error:'Somente o administrador do clube pode editá-lo.'},403);
const data=JSON.parse(group.data);if(data.private)return json({error:'Esta conversa não é um clube.'},400);if(!data.people.includes(user.id)||!await one('SELECT id FROM members WHERE room=? AND user=?',group.id,user.id))return json({error:'Você não participa deste grupo.'},403);
if(!Array.isArray(body.people)||body.people.some(p=>typeof p!=='string'))return json({error:'Participantes inválidos'},400);
const additions=[...new Set(body.people)].filter(p=>!data.people.includes(p));if(data.people.length+additions.length>30)return json({error:'O clube pode ter até 30 participantes.'},400);
if(body.image!==undefined&&!validImage(body.image))return json({error:'Foto inválida'},400);
for(const person of additions){if(await isBlocked(person))return json({error:'Não é possível adicionar este contato.'},403);const friend=await one('SELECT id FROM records WHERE kind=? AND json_extract(data,?)=1 AND ((owner=? AND json_extract(data,?)=?) OR (owner=? AND json_extract(data,?)=?))','friend','$.accepted',user.id,'$.to',person,person,'$.to',user.id);if(!friend)return json({error:'Adicione apenas amigos confirmados.'},403);}
data.people=[...data.people,...additions];if(body.image!==undefined)data.image=body.image;
await db.batch([db.prepare('UPDATE records SET data=? WHERE id=?').bind(JSON.stringify(data),group.id),...additions.map(person=>db.prepare('INSERT INTO members(id,room,user) VALUES(?,?,?)').bind(uid(),group.id,person))]);return json({ok:true});}
if(path==='contact-action'){
if(req.method!=='POST')return json({error:'Método inválido'},405);
const to=String(body.to||'');if(to===user.id||!await one('SELECT id FROM users WHERE id=?',to))return json({error:'Pessoa inválida'},400);
if(!['unfriend','block','unblock'].includes(body.action))return json({error:'Ação inválida'},400);
if(body.action==='unblock'){const blocks=await all('SELECT * FROM records WHERE owner=? AND kind=?',user.id,'block');for(const b of blocks)if(JSON.parse(b.data).to===to)await run('DELETE FROM records WHERE id=? AND owner=?',b.id,user.id);return json({ok:true});}
const f=await one('SELECT id FROM records WHERE kind=? AND ((owner=? AND json_extract(data,?)=?) OR (owner=? AND json_extract(data,?)=?))','friend',user.id,'$.to',to,to,'$.to',user.id);
if(f){const item=await one('SELECT * FROM records WHERE id=? AND kind=?',f.id,'friend');await run('DELETE FROM records WHERE id=? AND owner=?',item.id,item.owner);}
if(body.action==='block'){const blocks=await all('SELECT * FROM records WHERE owner=? AND kind=?',user.id,'block');if(!blocks.some(b=>JSON.parse(b.data).to===to))await add('block',{to});}return json({ok:true});}
if(path==='delete-conversation'){
if(req.method!=='POST')return json({error:'Método inválido'},405);
const room=String(body.room||'');if(!await one('SELECT id FROM members WHERE room=? AND user=?',room,user.id))return json({error:'Conversa não encontrada'},403);
const rows=await all('SELECT * FROM records WHERE owner=? AND kind=?',user.id,'chat-hidden');const previous=rows.find(r=>JSON.parse(r.data).room===room);const data={room,before:Date.now()};if(previous)await run('UPDATE records SET data=? WHERE id=?',JSON.stringify(data),previous.id);else await add('chat-hidden',data);return json({ok:true});}
if(path==='updates')return json({connected:Boolean(env.TMDB_TOKEN||env.TMDB_API_KEY)});
if(path==='logout'){if(env.PUSH&&token)await env.PUSH.logout(token);if(token)await run('DELETE FROM sessions WHERE id=?',token);return json({ok:true},200,{'Set-Cookie':'cine_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0'});}
if(path==='state'){
const rows=await all('SELECT * FROM records WHERE owner=? OR room IN (SELECT room FROM members WHERE user=?) OR id IN (SELECT room FROM members WHERE user=?) OR (kind=? AND json_extract(data,?)=?) ORDER BY created',user.id,user.id,user.id,'friend','$.to',user.id);
const people=await all('SELECT id,name,bio FROM users WHERE id!=? LIMIT 200',user.id);const parsed=rows.map(x=>({...x,data:JSON.parse(x.data)}));const hidden=new Map(parsed.filter(r=>r.kind==='chat-hidden'&&r.owner===user.id).map(r=>[r.data.room,r.data.before]));const joinedRooms=new Set(parsed.filter(r=>r.kind==='room'&&r.data.people?.includes(user.id)).map(r=>r.id));const hiddenMessages=new Set(parsed.filter(r=>r.kind==='message-settings'&&r.owner===user.id&&r.data.hidden).map(r=>r.data.target));const visible=parsed.filter(r=>{if((r.kind==='room'&&!joinedRooms.has(r.id))||(r.room&&!joinedRooms.has(r.room)))return false;if(hiddenMessages.has(r.id))return false;if(r.kind==='room'&&hidden.has(r.id))return parsed.some(m=>m.room===r.id&&['message','poll','event','chat-reopen'].includes(m.kind)&&m.created>hidden.get(r.id));return !r.room||!hidden.has(r.room)||r.created>hidden.get(r.room)});return json({records:visible,people});
}
if(path==='personal-discovery'){
 if(req.method!=='GET')return json({error:'Método inválido'},405);
 const page=Number(url.searchParams.get('page')||1);if(!Number.isInteger(page)||page<1||page>5)return json({error:'Página inválida'},400);
 if(!(env.TMDB_TOKEN||env.TMDB_API_KEY))return json({error:'Recomendações indisponíveis neste momento.'},503);
 const rows=(await Promise.all(['mark','review'].map(kind=>all('SELECT * FROM records WHERE owner=? AND kind=?',user.id,kind)))).flat().map(r=>({...r,data:JSON.parse(r.data)})),profile=recommendationProfile(rows,user.id),headers={Authorization:'Bearer '+env.TMDB_TOKEN};
 const requests=profile.seeds.map(seed=>({path:'movie/'+seed.id+'/recommendations',reason:seed.reason}));
 const preferred=profile.preferred.slice(0,3).map(([g])=>genreIdFor(g)).filter(Boolean);
 requests.push({path:preferred.length?'discover/movie':'movie/popular',genres:preferred});let failed=0;
 const candidates=(await Promise.all(requests.map(async request=>{try{const remote=new URL('https://api.themoviedb.org/3/'+request.path);remote.searchParams.set('language','pt-BR');remote.searchParams.set('page',String(page));remote.searchParams.set('include_adult','false');if(request.genres?.length){remote.searchParams.set('with_genres',request.genres.join('|'));remote.searchParams.set('sort_by','vote_average.desc');remote.searchParams.set('vote_count.gte','150')}const response=await fetch(remote,{headers});if(!response.ok)throw Error('Unavailable');const d=await response.json();return (d.results||[]).map(movie=>({movie,reason:request.reason}))}catch{failed++;return []}}))).flat();
 if(!candidates.length&&failed===requests.length)return json({error:'Não foi possível consultar sugestões. Tente novamente.'},502);
 const today=new Date().toISOString().slice(0,10),released=candidates.filter(({movie})=>!movie.release_date||movie.release_date<=today);
 return json({items:selectRecommendations(released,profile),personalized:profile.hasHistory,partial:failed>0,page});
}
if(path==='director-community'){
 if(req.method!=='POST')return json({error:'Método inválido'},405);
 const ids=body.ids;if(!Number.isSafeInteger(Number(body.person))||Number(body.person)<=0||typeof body.name!=='string'||body.name.length>120||!Array.isArray(ids)||ids.length>2000||ids.some(id=>!Number.isSafeInteger(id)||id<=0))return json({error:'Filmografia inválida'},400);
 return json(await db.rpc('cineclub_creator_community',{actor_id:user.id,person_id:String(body.person),person_name:body.name,movie_ids:[...new Set(ids)]}));
}
if(path==='club-action'){
 if(req.method!=='POST')return json({error:'Método inválido'},405);
 if(typeof body.room!=='string'||body.room.length>100||!['state','add','remove','rate','unrate','weekly-poll'].includes(body.action))return json({error:'Ação inválida'},400);
 const movie=body.action==='add'?socialMovie(body.movie):null;if(body.action==='add'&&!movie)return json({error:'Filme inválido'},400);
 if(['remove','rate','unrate'].includes(body.action)&&(!Number.isSafeInteger(Number(body.movieId))||Number(body.movieId)<=0))return json({error:'Filme inválido'},400);
 if(body.action==='rate'&&(!Number.isInteger(body.rating)||body.rating<1||body.rating>5))return json({error:'Escolha de 1 a 5 estrelas'},400);
 if(body.action==='weekly-poll'&&(!Array.isArray(body.movieIds)||body.movieIds.length<2||body.movieIds.length>10||new Set(body.movieIds).size!==body.movieIds.length||body.movieIds.some(id=>!Number.isSafeInteger(id)||id<=0)))return json({error:'Escolha de 2 a 10 filmes diferentes da lista do clube.'},400);
 const result=await db.rpc('cineclub_club',{action:body.action,p:{actor:user.id,room:body.room,movie,movieId:body.movieId,rating:body.rating,movieIds:body.movieIds}});
 if(result.error)return json({error:result.error==='not_member'?'Você não participa deste clube.':'Esta escolha não está disponível. Atualize o clube e tente novamente.'},result.error==='not_member'?403:400);
 return json({...result,records:result.records.map(r=>({...r,data:JSON.parse(r.data)}))});
}
if(path==='friend-compatibility'){
 if(req.method!=='GET')return json({error:'Método inválido'},405);
 const friend=String(url.searchParams.get('id')||'');if(!friend||friend.length>100||friend===user.id)return json({error:'Escolha um amigo para comparar os gostos.'},400);
 const friendship=await one('SELECT id FROM records WHERE kind=? AND json_extract(data,?)=1 AND ((owner=? AND json_extract(data,?)=?) OR (owner=? AND json_extract(data,?)=?))','friend','$.accepted',user.id,'$.to',friend,friend,'$.to',user.id);
 if(!friendship||await isBlocked(friend))return json({error:'A comparação está disponível apenas entre amigos confirmados.'},403);
 const preferences=socialPreferences(await sharedSettings(friend),friend),visibility={activity:preferences.activity,reviews:preferences.reviews};
 const mine=(await Promise.all(['mark','review'].map(kind=>all('SELECT * FROM records WHERE owner=? AND kind=?',user.id,kind)))).flat().map(r=>({...r,data:JSON.parse(r.data)}));
 const kinds=[...(visibility.activity?['mark']:[]),...(visibility.reviews?['review']:[])];
 const peer=(await Promise.all(kinds.map(kind=>all('SELECT * FROM records WHERE owner=? AND kind=?',friend,kind)))).flat().map(r=>({...r,data:JSON.parse(r.data)}));
 return json(cinemaCompatibility({mine,peer,owner:user.id,friend,visibility}));
}
if(path==='community-people'){
 const query=String(url.searchParams.get('q')||'').trim(),offset=Number(url.searchParams.get('offset')||0);
 if(query.length>80||!Number.isSafeInteger(offset)||offset<0||offset>10000)return json({error:'Busca inválida'},400);
 return json(await db.rpc('cineclub_community',{action:'people',p:{actor:user.id,query,offset}}));
}
if(path==='community-post'){
 if(req.method!=='POST')return json({error:'Método inválido'},405);
 const validated=validateCommunityPost(body);if(validated.error)return json({error:validated.error},400);
 const id=await add('community-post',validated.data);return json({id});
}
if(path==='community-interaction'){
 if(req.method!=='POST')return json({error:'Método inválido'},405);
 const {target,kind,action}=body;if(typeof target!=='string'||target.length>100||!communityKinds.includes(kind)||!['thread','like','comment','delete-comment','delete-post'].includes(action))return json({error:'Interação inválida'},400);
 const raw=await one('SELECT * FROM records WHERE id=? AND kind=?',target,kind),record=raw?{...raw,data:JSON.parse(raw.data)}:null;
 if(!record||record.room)return json({error:'Esta atividade não está disponível.'},404);
 if(record.owner!==user.id){
  if(await isBlocked(record.owner))return json({error:'Esta atividade não está disponível.'},403);
  const friend=await one('SELECT id FROM records WHERE kind=? AND json_extract(data,?)=1 AND ((owner=? AND json_extract(data,?)=?) OR (owner=? AND json_extract(data,?)=?))','friend','$.accepted',user.id,'$.to',record.owner,record.owner,'$.to',user.id);
  if(!friend)return json({error:'Esta atividade é compartilhada apenas com amigos.'},403);
 }
 if(!visibleCommunityActivity(record,await sharedSettings(record.owner)))return json({error:'Esta atividade não está compartilhada.'},403);
 if(action==='delete-post'){if(kind!=='community-post'||record.owner!==user.id)return json({error:'Você só pode excluir suas próprias publicações.'},403);await run('DELETE FROM records WHERE id=? AND owner=?',target,user.id);return json({ok:true});}
 if(action==='like'&&typeof body.liked!=='boolean')return json({error:'Curtida inválida'},400);
 if(action==='comment'&&(typeof body.text!=='string'||!body.text.trim()||body.text.trim().length>1000))return json({error:'Escreva um comentário de até 1.000 caracteres.'},400);
 if(action==='delete-comment'&&!/^[a-f0-9-]{36}$/.test(body.comment||''))return json({error:'Comentário inválido'},400);
 const offset=Number(body.offset||0);if(!Number.isSafeInteger(offset)||offset<0||offset>10000)return json({error:'Página inválida'},400);
 return json(await db.rpc('cineclub_community',{action,p:{target,actor:user.id,liked:body.liked,text:body.text,comment:body.comment,offset}}));
}
if(path==='friends-feed'){
 const community=url.searchParams.get('community')==='1';
 const page=Number(url.searchParams.get('page')||0);if(!Number.isInteger(page)||page<0||page>100)return json({error:'Página inválida'},400);
 const rows=await all('SELECT * FROM records WHERE owner=? OR room IN (SELECT room FROM members WHERE user=?) OR id IN (SELECT room FROM members WHERE user=?) OR (kind=? AND json_extract(data,?)=?) ORDER BY created',user.id,user.id,user.id,'friend','$.to',user.id);
 const ownRecords=rows.map(r=>({...r,data:JSON.parse(r.data)}));
 const ids=new Set(ownRecords.filter(r=>r.kind==='friend'&&r.data.accepted===true).map(r=>r.owner===user.id?r.data.to:r.owner));
 const people=await all('SELECT id,name,bio FROM users WHERE id!=? LIMIT 200',user.id);
 const friends=people.filter(p=>ids.has(p.id)).sort((a,b)=>a.name.localeCompare(b.name));const batch=friends.slice(page*12,page*12+12),friendData=[];let cursor=0;
 await Promise.all(Array.from({length:Math.min(3,batch.length)},async()=>{while(cursor<batch.length){const person=batch[cursor++];if(await isBlocked(person.id))continue;const settings=await sharedSettings(person.id),pref=socialPreferences(settings,person.id);
 const kinds=['mark',...(community?['list','community-post']:[]),...(pref.reviews?['review']:[]),...(pref.ranking?['my-ranking','monthly-ranking']:[])];const result=await Promise.all(kinds.map(kind=>all('SELECT * FROM records WHERE owner=? AND kind=?',person.id,kind)));friendData.push({person,records:[...settings,...result.flat().map(r=>({...r,data:JSON.parse(r.data)}))]});}}));
 const self=community?await one('SELECT id,name,bio FROM users WHERE id=?',user.id):null;const feed=buildSocialFeed({viewer:user.id,ownRecords,friendData,self});
 if(!community)return json({...feed,activity:feed.activity.filter(item=>['favorite','watched','review'].includes(item.kind)),friendCount:friends.length,nextPage:(page+1)*12<friends.length?page+1:null});
 const interactions=await db.rpc('cineclub_community',{action:'summaries',p:{actor:user.id,targets:feed.activity.map(r=>r.id)}});
 return json({...feed,activity:feed.activity.map(item=>({...item,interaction:interactions[item.id]||{likes:0,liked:false,comments:0}})),friendCount:friends.length,nextPage:(page+1)*12<friends.length?page+1:null});
}
if(path==='avatar'){const photo=await one('SELECT data FROM records WHERE owner=? AND kind=? ORDER BY created DESC LIMIT 1',String(url.searchParams.get('id')||''),'avatar');return json({image:photo?JSON.parse(photo.data).image:''});}
if(path==='profile'){if(body.banner!==undefined&&!validImage(body.banner,300000))return json({error:'Banner inválido'},400);const name=String(body.name||'').trim();if(name.length<2||name.length>32)return json({error:'Apelido inválido'},400);const image=body.avatar;if(image!==undefined&&(typeof image!=='string'||image.length>100000||(image!==''&&!/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/=]+$/.test(image))))return json({error:'Foto inválida. Selecione uma imagem de até 10 MB.'},400);await run('UPDATE users SET name=?,bio=? WHERE id=?',name,String(body.bio||'').slice(0,250),user.id);if(image!==undefined){const previous=(await all('SELECT * FROM records WHERE owner=? AND kind=?',user.id,'avatar'))[0];if(previous)await run('UPDATE records SET data=? WHERE id=?',JSON.stringify({image}),previous.id);else await add('avatar',{image});}if(body.banner!==undefined){const previous=(await all('SELECT * FROM records WHERE owner=? AND kind=?',user.id,'banner'))[0];if(previous)await run('UPDATE records SET data=? WHERE id=?',JSON.stringify({image:body.banner}),previous.id);else await add('banner',{image:body.banner});}return json({ok:true});}
if(path==='delete-account'){await db.batch([db.prepare('DELETE FROM records WHERE room IN (SELECT id FROM records WHERE kind=? AND owner=?)').bind('room',user.id),db.prepare('DELETE FROM members WHERE room IN (SELECT id FROM records WHERE kind=? AND owner=?)').bind('room',user.id),db.prepare('DELETE FROM records WHERE owner=? OR (kind=? AND json_extract(data,?)=?)').bind(user.id,'friend','$.to',user.id),db.prepare('DELETE FROM members WHERE user=?').bind(user.id),db.prepare('DELETE FROM sessions WHERE user=?').bind(user.id),db.prepare('DELETE FROM users WHERE id=?').bind(user.id)]);return json({ok:true},200,{'Set-Cookie':'cine_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0'});}
if(path==='friend'){
if(body.accept){const f=await one('SELECT * FROM records WHERE id=? AND kind=?',body.accept,'friend');if(!f||JSON.parse(f.data).to!==user.id)return json({error:'Pedido inválido'},403);const d=JSON.parse(f.data);if(await isBlocked(f.owner))return json({error:'Não é possível aceitar este pedido.'},403);d.accepted=true;await run('UPDATE records SET data=? WHERE id=?',JSON.stringify(d),f.id);return json({ok:true});}
if(body.to===user.id||!await one('SELECT id FROM users WHERE id=?',body.to))return json({error:'Pessoa inválida'},400);
if(await isBlocked(body.to))return json({error:'Não é possível enviar este pedido.'},403);const exists=await one('SELECT id FROM records WHERE kind=? AND ((owner=? AND json_extract(data,?)=?) OR (owner=? AND json_extract(data,?)=?))','friend',user.id,'$.to',body.to,body.to,'$.to',user.id);if(exists)return json({error:'Já existe um pedido de amizade.'},409);await add('friend',{to:body.to,accepted:false});return json({ok:true});
}
if(path==='room'){
if(body.image!==undefined&&!validImage(body.image))return json({error:'Foto do grupo inválida'},400);
const people=[...new Set([user.id,...(body.people||[])])].slice(0,30);for(const person of people.filter(p=>p!==user.id)){if(await isBlocked(person))return json({error:'Não é possível iniciar conversa com este contato.'},403);const f=await one('SELECT id FROM records WHERE kind=? AND json_extract(data,?)=1 AND ((owner=? AND json_extract(data,?)=?) OR (owner=? AND json_extract(data,?)=?))','friend','$.accepted',user.id,'$.to',person,person,'$.to',user.id);if(!f)return json({error:'Adicione e confirme os amigos primeiro.'},403);}
if(people.length<2)return json({error:'Selecione pelo menos um amigo.'},400);const privateChat=body.mode==='group'?false:people.length===2;if(body.mode==='direct'&&people.length!==2)return json({error:'Escolha apenas uma pessoa.'},400);
if(privateChat){const rows=await all('SELECT * FROM records WHERE owner=? OR room IN (SELECT room FROM members WHERE user=?) OR id IN (SELECT room FROM members WHERE user=?) OR (kind=? AND json_extract(data,?)=?) ORDER BY created',user.id,user.id,user.id,'friend','$.to',user.id);const existing=rows.find(r=>{if(r.kind!=='room')return false;const d=JSON.parse(r.data);return d.private&&d.people.length===2&&d.people.includes(people.find(p=>p!==user.id))});if(existing){await add('chat-reopen',{},existing.id);return json({id:existing.id});}}
const peer=privateChat?await one('SELECT id,name,bio FROM users WHERE id=?',people.find(p=>p!==user.id)):null;const name=privateChat?(peer?.name||'Conversa privada'):String(body.name||'Novo grupo').trim().slice(0,60);const id=await add('room',{name,people,private:privateChat,...(!privateChat&&body.image?{image:body.image}:{})});await db.batch(people.map(p=>db.prepare('INSERT INTO members(id,room,user) VALUES(?,?,?)').bind(uid(),id,p)));return json({id});
}
if(path==='message-action'){
 if(req.method!=='POST')return json({error:'Método inválido'},405);
 const room=String(body.room||''),target=String(body.target||''),mode=body.action;
 if(!['hide','star','unstar'].includes(mode))return json({error:'Ação inválida'},400);
 if(!await one('SELECT id FROM members WHERE room=? AND user=?',room,user.id))return json({error:'Você não participa desta conversa'},403);
 let message=null;for(const kind of ['message','poll','event']){message=await one('SELECT * FROM records WHERE id=? AND room=? AND kind=?',target,room,kind);if(message)break}
 if(!message)return json({error:'Mensagem não encontrada'},404);
 const rows=await all('SELECT * FROM records WHERE owner=? AND kind=?',user.id,'message-settings');const existing=rows.find(r=>JSON.parse(r.data).target===target);const data=existing?JSON.parse(existing.data):{target,conversation:room};
 if(mode==='hide')data.hidden=true;else data.starred=mode==='star';
 if(existing)await run('UPDATE records SET data=? WHERE id=?',JSON.stringify(data),existing.id);else await add('message-settings',data);
 return json({ok:true});
}
if(path==='record'){
const kind=body.kind,data=body.data||{},room=String(body.room||'');if(!['mark','list','follow','review','history','message','poll','vote','event','rsvp','preferences','monthly-ranking','my-ranking','social-preferences','ranking-visibility','director-sharing'].includes(kind))return json({error:'Operação inválida'},400);
if(kind==='list'){
 const name=cleanListName(data.name);if(!name||name.length>80)return json({error:'Escolha um nome de 1 a 80 caracteres para a lista.'},400);
 if(room)return json({error:'As listas pertencem ao seu perfil.'},400);
 if(body.id&&!await one('SELECT * FROM records WHERE id=? AND owner=? AND kind=?',body.id,user.id,'list'))return json({error:'Item não encontrado'},404);
 const lists=await all('SELECT * FROM records WHERE owner=? AND kind=?',user.id,'list');
 if(lists.some(list=>list.id!==body.id&&listNameKey(JSON.parse(list.data).name)===listNameKey(name)))return json({error:'Você já tem uma lista com esse nome. Escolha outro nome.'},409);
 data.name=name;
}
if(kind==='social-preferences'&&(room||['activity','watchlist','ranking','reviews'].some(key=>typeof data[key]!=='boolean')||Object.keys(data).some(key=>!['activity','watchlist','ranking','reviews'].includes(key))))return json({error:'Preferências de compartilhamento inválidas'},400);
if(kind==='director-sharing'&&(room||typeof data.friends!=='boolean'||Object.keys(data).some(key=>key!=='friends')))return json({error:'Compartilhamento de diretores inválido'},400);
if(kind==='ranking-visibility'&&(room||typeof data.public!=='boolean'||Object.keys(data).some(key=>key!=='public')))return json({error:'Visibilidade do ranking inválida'},400);
if(kind==='my-ranking')delete data.communityUpdatedAt;
if(kind==='my-ranking'&&room)return json({error:'O ranking pessoal não pertence a uma conversa'},400);
if(kind==='monthly-ranking'&&!/^\d{4}-(0[1-9]|1[0-2])$/.test(data.month||''))return json({error:'Mês inválido'},400);
if(['monthly-ranking','my-ranking'].includes(kind)&&(!Array.isArray(data.movies)||data.movies.length>10||data.movies.some(m=>!Number.isSafeInteger(m.id)||m.id<=0||typeof m.title!=='string')||new Set(data.movies.map(m=>m.id)).size!==data.movies.length))return json({error:'Ranking inválido. Escolha até 10 filmes diferentes.'},400);
// Movie collections are not subject to the small chat/review payload limit.
if(kind!=='list'&&JSON.stringify(data).length>12000)return json({error:'Conteúdo muito longo'},400);
if(['message','poll','vote','event','rsvp'].includes(kind)){const [membership,conversation]=await Promise.all([one('SELECT id FROM members WHERE room=? AND user=?',room,user.id),one('SELECT * FROM records WHERE id=? AND kind=?',room,'room')]);if(!membership)return json({error:'Você não participa desta conversa'},403);if(!conversation)return json({error:'Conversa indisponível'},403);const participants=JSON.parse(conversation.data);if(kind==='message'&&data.clubDiscussion){const movie=socialMovie(data.movie);if(data.clubDiscussion!==true||participants.private||!movie)return json({error:'Debate inválido'},400);data.movie=movie;}if(participants.private&&await isBlocked(participants.people.find(p=>p!==user.id)))return json({error:'Não é possível enviar mensagens nesta conversa. Há um bloqueio ativo.'},403);if(['vote','rsvp'].includes(kind)){const target=await one('SELECT * FROM records WHERE id=? AND room=? AND kind=?',data.target,room,kind==='vote'?'poll':'event');if(!target)return json({error:'Item inválido'},400);if(kind==='vote'&&!JSON.parse(target.data).options.includes(data.option))return json({error:'Opção inválida'},400);await run('DELETE FROM records WHERE owner=? AND kind=? AND room=? AND json_extract(data,?)=?',user.id,kind,room,'$.target',data.target);}}
if(kind==='message'&&data.reply){
 let original=null;for(const type of ['message','poll','event']){original=await one('SELECT * FROM records WHERE id=? AND room=? AND kind=?',String(data.reply.id||''),room,type);if(original)break}
 if(!original)return json({error:'A mensagem respondida não está disponível nesta conversa.'},400);
 const author=await one('SELECT id,name,bio FROM users WHERE id=?',original.owner),quoted=JSON.parse(original.data);
 data.reply={id:original.id,owner:original.owner,name:author?.name||'Membro',text:String(quoted.text||quoted.title||'Mensagem').slice(0,300)};
}
if(kind==='message'&&!String(data.text||'').trim())return json({error:'Escreva uma mensagem'},400);
if(kind==='poll'&&(!Array.isArray(data.options)||data.options.length<2||data.options.length>10))return json({error:'Inclua entre 2 e 10 opções'},400);
if(kind==='event'&&(!data.date||!data.place||!data.title))return json({error:'Preencha título, data e local'},400);
if(body.id&&['message','poll','event'].includes(kind))return json({error:'Este item não pode ser editado.'},400);
if(body.id){const item=await one('SELECT * FROM records WHERE id=? AND owner=? AND kind=?',body.id,user.id,kind);if(!item)return json({error:'Item não encontrado'},404);if(kind==='my-ranking'){const previous=JSON.parse(item.data);data.communityUpdatedAt=JSON.stringify(previous.movies)!==JSON.stringify(data.movies)?Date.now():(previous.communityUpdatedAt||item.created)}await run('UPDATE records SET data=? WHERE id=?',JSON.stringify(data),body.id);return json({id:body.id});}
const clientId=kind==='message'?body.clientId:undefined;
if(clientId!==undefined&&!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(clientId))return json({error:'Identificador de mensagem inválido'},400);
if(clientId){const existing=await one('SELECT * FROM records WHERE id=? AND owner=? AND kind=?',clientId,user.id,'message');if(existing){if(existing.room!==room||JSON.parse(existing.data).text!==data.text)return json({error:'Mensagem já utilizada'},409);return json({id:existing.id,record:{...existing,data:JSON.parse(existing.data)}});}}
const created=Date.now(),id=clientId||uid();
try{await add(kind,data,room,created,id)}catch(error){if(!clientId)throw error;const existing=await one('SELECT * FROM records WHERE id=? AND owner=? AND kind=?',clientId,user.id,'message');if(!existing||existing.room!==room||JSON.parse(existing.data).text!==data.text)throw error;return json({id:existing.id,record:{...existing,data:JSON.parse(existing.data)}})}
return json({id,record:{id,kind,owner:user.id,room,data,created}});
}
if(path==='remove'){await run('DELETE FROM records WHERE id=? AND owner=?',String(body.id),user.id);return json({ok:true});}
if(path==='public-profile'){
 const person=await one('SELECT id,name,bio FROM users WHERE id=?',url.searchParams.get('id'));if(!person)return json({error:'Perfil não encontrado'},404);
 if(person.id!==user.id&&await isBlocked(person.id))return json({person:{id:person.id},lists:[],friendFilms:null,watchlist:null,ranking:null,reviews:null,unavailable:true});
 const own=person.id===user.id;
 const friendship=own?null:await one('SELECT id FROM records WHERE kind=? AND json_extract(data,?)=1 AND ((owner=? AND json_extract(data,?)=?) OR (owner=? AND json_extract(data,?)=?))','friend','$.accepted',user.id,'$.to',person.id,person.id,'$.to',user.id);
 const sharing=socialPreferences(await sharedSettings(person.id),person.id),allowed=Boolean(own||friendship);
 const visibility={activity:allowed&&(own||sharing.activity),watchlist:allowed&&(own||sharing.watchlist),ranking:own||sharing.rankingPublic===true||(allowed&&sharing.ranking),reviews:allowed&&(own||sharing.reviews)};
 const [banner,photo,lists,markRows,rankRows,legacyRows,reviewRows]=await Promise.all([
  one('SELECT data FROM records WHERE owner=? AND kind=? ORDER BY created DESC LIMIT 1',person.id,'banner'),one('SELECT data FROM records WHERE owner=? AND kind=? ORDER BY created DESC LIMIT 1',person.id,'avatar'),
  all('SELECT * FROM records WHERE owner=? AND kind=? AND json_extract(data,?)=1',person.id,'list','$.public'),
  visibility.activity||visibility.watchlist?all('SELECT * FROM records WHERE owner=? AND kind=?',person.id,'mark'):[],
  visibility.ranking?all('SELECT * FROM records WHERE owner=? AND kind=?',person.id,'my-ranking'):[],visibility.ranking?all('SELECT * FROM records WHERE owner=? AND kind=?',person.id,'monthly-ranking'):[],visibility.reviews?all('SELECT * FROM records WHERE owner=? AND kind=?',person.id,'review'):[]
 ]);
 person.banner=banner?JSON.parse(banner.data).image:'';person.avatar=photo?JSON.parse(photo.data).image:'';
 const marks=markRows.filter(r=>!r.room).sort((a,b)=>b.created-a.created).map(r=>JSON.parse(r.data));
 const unique=movies=>[...new Map(movies.map(socialMovie).filter(Boolean).map(m=>[m.id,m])).values()];
 const marked=type=>unique(marks.filter(m=>m.type===type).map(m=>m.movie));
 const rank=rankRows.filter(r=>!r.room).sort((a,b)=>b.created-a.created)[0],ranking=visibility.ranking?unique(rank?JSON.parse(rank.data).movies||[]:legacyRows.filter(r=>!r.room).sort((a,b)=>b.created-a.created).flatMap(r=>JSON.parse(r.data).movies||[])).slice(0,10):null;
 const reviews=visibility.reviews?reviewRows.filter(r=>!r.room).sort((a,b)=>b.created-a.created).map(r=>{const d=JSON.parse(r.data),movie=socialMovie(d.movieInfo)||socialMovie(marks.find(m=>Number(m.movie?.id)===Number(d.movie))?.movie)||socialMovie({id:Number(d.movie),title:'Filme avaliado'});return {id:r.id,movie,rating:[1,2,3,4,5].includes(Number(d.rating))?Number(d.rating):null,text:String(d.text||'').slice(0,1000),created:r.created}}).filter(r=>r.movie):null;
 return json({person,isFriend:Boolean(friendship),own,visibility,lists:lists.sort((a,b)=>b.created-a.created).map(r=>({id:r.id,data:{name:JSON.parse(r.data).name,movies:unique(JSON.parse(r.data).movies||[])}})),friendFilms:visibility.activity?{watched:marked('watched'),favorites:marked('favorite')}:null,watchlist:visibility.watchlist?marked('watch'):null,ranking,reviews});
}
return json({error:'Rota não encontrada'},404);
}catch(e){if(e.code==='LIST_NAME_EXISTS')return json({error:'Você já tem uma lista com esse nome. Escolha outro nome.'},409);console.error('API failure',e.message);return json({error:'Não foi possível concluir. Tente novamente.'},500)}
}
return handler;
}
