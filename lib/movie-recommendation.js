import {socialMovie} from '../supabase/functions/cineclub-api/social-feed.js';

// Keep the same message identity when a failed request is retried.
export function createRecommendationSender(api,idFactory){
 let attempt=null,inFlight=false;
 return async({movie,to,note='',friends=[]})=>{
  if(inFlight)return null;
  const film=socialMovie(movie),message=String(note).trim();
  if(!film)throw Error('Escolha um filme válido.');
  if(!to||!friends.some(friend=>friend.id===to))throw Error('Escolha um amigo para receber a indicação.');
  if(message.length>500)throw Error('Sua mensagem pode ter até 500 caracteres.');
  const fingerprint=JSON.stringify([to,film,message]);
  if(attempt?.fingerprint!==fingerprint)attempt={fingerprint,id:idFactory()};
  inFlight=true;
  try{
   const room=await api('room',{mode:'direct',people:[to]});
   if(!room?.id)throw Error('Não foi possível abrir a conversa. Tente novamente.');
   await api('record',{kind:'message',room:room.id,clientId:attempt.id,data:{text:'🎬 Indicação de filme: '+film.title+(message?'\n'+message:''),movie:film,recommendation:true,note:message}});
   return {room:room.id,person:friends.find(friend=>friend.id===to)};
  }finally{inFlight=false}
 };
}
