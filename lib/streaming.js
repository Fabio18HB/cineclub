// Server-only: native runtime secret; never include API credentials in returned data.
const cache=new Map();
export async function streamingResponse(req,key,fetcher=fetch){
 const id=new URL(req.url).searchParams.get('id');
 const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
 if(req.method!=='GET')return json({error:'Método inválido'},405);
 if(!/^[1-9]\d{0,9}$/.test(id||''))return json({error:'Filme inválido'},400);
 if(!key)return json({configured:false,offers:[]});
 const cached=cache.get(id);if(cached&&cached.expires>Date.now())return json(cached.data);
 try{
  const url=new URL(`https://api.watchmode.com/v1/title/movie-${id}/sources/`);url.searchParams.set('apiKey',key);url.searchParams.set('regions','BR');
  const response=await fetcher(url,{signal:AbortSignal.timeout(12000)});
  if(!response.ok)return json({configured:true,unavailable:true,offers:[]});
  const rows=await response.json();if(!Array.isArray(rows))throw Error('Invalid sources');
  const unique=new Map();for(const row of rows){
   if(row.region!=='BR'||!row.name||!['sub','rent','buy','free','tve'].includes(row.type))continue;
   let link;try{link=new URL(row.web_url)}catch{continue}
   if(link.protocol!=='https:'||link.username||link.password)continue;
   const offer={name:String(row.name).slice(0,100),type:row.type,url:link.href};unique.set(offer.name+'|'+offer.type+'|'+offer.url,offer);
  }
  const data={configured:true,offers:[...unique.values()].slice(0,100)};
  if(cache.size>=200)cache.delete(cache.keys().next().value);cache.set(id,{data,expires:Date.now()+6*3600000});return json(data);
 }catch{return json({configured:true,unavailable:true,offers:[]})}
}
