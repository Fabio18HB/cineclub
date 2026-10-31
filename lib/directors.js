const cache=new Map();
export const featuredDirectors=[
 'Christopher Nolan','Greta Gerwig','Bong Joon-ho','Denis Villeneuve','Sofia Coppola','Steven Spielberg','Fernando Meirelles','Hayao Miyazaki',
 'Martin Scorsese','Quentin Tarantino','Alfred Hitchcock','Akira Kurosawa','Agnès Varda','Wes Anderson','Guillermo del Toro','Lana Wachowski',
 'Walter Salles','Anna Muylaert','Kleber Mendonça Filho','Petra Costa','Karim Aïnouz','Laís Bodanzky','Glauber Rocha','José Padilha',
 'Stanley Kubrick','David Fincher','Ridley Scott','James Cameron','Peter Jackson','Francis Ford Coppola','Spike Lee','Jordan Peele',
 'Céline Sciamma','Chloé Zhao','Jane Campion','Kathryn Bigelow','Ava DuVernay','Lulu Wang','Sarah Polley','Justine Triet',
 'Pedro Almodóvar','Wong Kar-wai','Park Chan-wook','Hirokazu Kore-eda','Asghar Farhadi','Sergio Leone','Federico Fellini','Ingmar Bergman'
];
export async function directorsResponse(req,env){
 if(!(env.TMDB_TOKEN||env.TMDB_API_KEY))return Response.json({connected:false,results:[]});
 const input=new URL(req.url),q=(input.searchParams.get('q')||'').trim().slice(0,100),id=input.searchParams.get('id'),lang=['pt-BR','en-US','es-ES'].includes(input.searchParams.get('lang'))?input.searchParams.get('lang'):'pt-BR',rawPage=input.searchParams.get('page')||'1',page=Number(rawPage);
 if(id&&!/^\d{1,10}$/.test(id))return Response.json({error:'Diretor inválido'},{status:400});
 if(!/^\d+$/.test(rawPage)||!Number.isInteger(page)||page<1||page>500)return Response.json({error:'Página inválida'},{status:400});
 const key=JSON.stringify([q,id,lang,page]);const hit=cache.get(key);if(hit&&hit.until>Date.now())return Response.json(hit.data);
 const get=async(path)=>{const url=new URL('https://api.themoviedb.org/3/'+path);if(!url.searchParams.has('language'))url.searchParams.set('language',lang);if(env.TMDB_API_KEY)url.searchParams.set('api_key',env.TMDB_API_KEY);const r=await fetch(url,{headers:env.TMDB_API_KEY?{}:{Authorization:'Bearer '+env.TMDB_TOKEN},signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error('Não foi possível consultar os diretores. Tente novamente.');return r.json()};
 try{
  let data;
  if(id){let person=await get('person/'+id+'?append_to_response=movie_credits');if(!person.biography&&lang!=='en-US'){const english=await get('person/'+id+'?language=en-US');person={...person,biography:english.biography,biography_language:'en'}}const films=[...new Map((person.movie_credits?.crew||[]).filter(m=>m.job==='Director').map(m=>[m.id,m])).values()].sort((a,b)=>(b.release_date||'').localeCompare(a.release_date||''));delete person.movie_credits;data={connected:true,person,results:films};}
  else if(q){const people=await get('search/person?query='+encodeURIComponent(q)+'&page='+page);data={connected:true,results:(people.results||[]).filter(p=>p.known_for_department==='Directing'||featuredDirectors.includes(p.name)),page,totalPages:Math.min(500,people.total_pages||1),hasMore:page<Math.min(500,people.total_pages||1)};}
  else{const totalPages=Math.ceil(featuredDirectors.length/8),names=featuredDirectors.slice((page-1)*8,page*8);const results=await Promise.all(names.map(async name=>{const d=await get('search/person?query='+encodeURIComponent(name));return d.results?.find(p=>p.name.toLowerCase()===name.toLowerCase())||d.results?.find(p=>p.known_for_department==='Directing')}));data={connected:true,results:[...new Map(results.filter(Boolean).map(p=>[p.id,p])).values()],page,totalPages,hasMore:page<totalPages};}
  if(cache.size>=100)cache.delete(cache.keys().next().value);cache.set(key,{data,until:Date.now()+3600000});return Response.json(data);
 }catch(e){return Response.json({error:e.message},{status:502})}
}
