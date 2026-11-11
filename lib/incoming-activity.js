import {isUpcomingEvent} from './chat-activity.js';
// Account-scoped delivery tracking: the first successful snapshot is a baseline,
// not a batch of new notifications. Mark silent/visible-room activity as seen too.
export function createIncomingActivityTracker(){
 let account=null,seen=null;
 return ({accountId,ready,records,enabled=true,visible=true,activeRoom=null,now=Date.now()})=>{
  if(account!==accountId){account=accountId;seen=null}
  if(!accountId||!ready)return [];
  const activity=records.filter(record=>['message','poll','event'].includes(record.kind));
  if(seen===null){seen=new Set(activity.map(record=>String(record.id)));return []}
  const rooms=new Set(records.filter(record=>record.kind==='room').map(record=>String(record.id)));
  const blocked=new Set(records.filter(record=>record.kind==='block'&&record.owner===accountId).map(record=>record.data.to));
  const incoming=[];
  for(const record of activity){const id=String(record.id);if(seen.has(id))continue;seen.add(id);
   if(!enabled||!visible||record.owner===accountId||blocked.has(record.owner)||!rooms.has(String(record.room))||String(record.room)===String(activeRoom)||record.pending||record.failed)continue;
   if(record.kind==='event'&&!isUpcomingEvent(record,now))continue;
   incoming.push(record);
  }
  return incoming.sort((a,b)=>(a.created||0)-(b.created||0));
 };
}
export function activityNotice(record,records,people){
 const room=records.find(item=>item.kind==='room'&&item.id===record.room),author=people.find(person=>person.id===record.owner);
 const name=author?.name||'Nova mensagem';
 const text=record.kind==='poll'?'Nova enquete: '+(record.data.title||record.data.question||'Vote na conversa'):record.kind==='event'?'Sessão marcada: '+(record.data.title||'Novo encontro'):record.data.movie?'Indicou '+record.data.movie.title:String(record.data.text||'Nova mensagem');
 return {id:record.id,room:record.room,title:room?.data.private?name:room?.data.name||'Conversa',text:((room?.data.private?'':name+': ')+text).slice(0,180),initial:name.slice(0,1).toUpperCase()};
}
