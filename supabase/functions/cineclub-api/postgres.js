import {operations} from './operations.js';
// Only fixed operation identifiers are sent to Postgres. No caller-supplied SQL is executed.
export function createDatabase(url,serviceKey){
 async function rpc(name,body){const r=await fetch(url+'/rest/v1/rpc/'+name,{method:'POST',headers:{apikey:serviceKey,Authorization:'Bearer '+serviceKey,'Content-Type':'application/json'},body:JSON.stringify(body)});if(!r.ok){const problem=await r.json().catch(()=>({}));if(problem.code==='23505'&&String(problem.message||'').includes('records_list_name_unique'))throw Object.assign(Error('List name already exists'),{code:'LIST_NAME_EXISTS'});console.error('Database request failed',r.status,problem.code);throw Error('Database request failed')}return await r.json()}
 const prepare=sql=>{if(!operations[sql])throw Error('Unregistered database operation');let params=[];const s={bind(...p){params=p;return this},operation:operations[sql],get p(){return params},async first(){return (await rpc('cineclub_query',{operation:s.operation,p:params}))[0]||null},async all(){return {results:await rpc('cineclub_query',{operation:s.operation,p:params})}},async run(){await rpc('cineclub_query',{operation:s.operation,p:params});return {success:true}}};return s};
 return {prepare,rpc,batch:items=>rpc('cineclub_batch',{items:items.map(i=>({operation:i.operation,p:i.p}))})};
}
