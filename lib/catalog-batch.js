// API pages can overlap. Keep surplus unique films for the next visible batch.
export function mergeMovies(previous,next){
 const seen=new Set(previous.map(m=>String(m.id)));
 return [...previous,...next.filter(m=>{const id=String(m.id);if(seen.has(id))return false;seen.add(id);return true})];
}
export async function collectCatalogBatch({items=[],pending=[],page=0,totalPages=1,totalResults=0,getPage,mapMovie,batchSize=20,rowSize=4}){
 let pool=mergeMovies(items,pending),cursor=page,pages=totalPages,total=totalResults,error='',connected=true;
 const target=items.length+batchSize;
 // Bound empty/duplicate-only responses while retaining progress for another click.
 for(let requests=0;pool.length<target&&cursor<pages&&requests<10;requests++){
  try{
   const d=await getPage(cursor+1);
   if(!d.connected)return {connected:false,items:[],pending:[],page:1,totalPages:1,totalResults:0,error:''};
   cursor++;pages=Math.min(Number(d.total_pages)||0,500);total=Number(d.total_results)||0;
   pool=mergeMovies(pool,(d.results||[]).map(mapMovie));
  }catch(e){if(e.name==='AbortError')throw e;error=e.message;break;}
 }
 // Keep complete rows while more pages exist; reveal every remaining film at the end.
 const count=cursor>=pages?Math.min(target,pool.length):Math.min(target,Math.floor(pool.length/rowSize)*rowSize);
 return {connected,items:pool.slice(0,count),pending:pool.slice(count),page:cursor,totalPages:pages,totalResults:total,error};
}
