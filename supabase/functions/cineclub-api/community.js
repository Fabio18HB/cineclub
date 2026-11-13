import {socialMovie,socialPreferences} from './social-feed.js';
export const communityKinds=['mark','review','list','my-ranking','community-post'];
// Resolve the original activity on every request. A copied activity never grants access.
export function visibleCommunityActivity(record,settings){
 if(!record||record.room)return false;
 const p=socialPreferences(settings,record.owner),d=record.data;
 if(record.kind==='community-post')return d.audience==='friends';
 if(record.kind==='mark')return p.activity&&['favorite','watched'].includes(d.type)&&!!socialMovie(d.movie);
 if(record.kind==='review')return p.reviews&&!!socialMovie(d.movieInfo||{id:d.movie});
 if(record.kind==='list')return p.activity&&d.public===true&&Number(d.lastAddedAt)>0&&Array.isArray(d.movies)&&d.movies.length>0;
 if(record.kind==='my-ranking')return p.ranking&&Array.isArray(d.movies)&&d.movies.length>0;
 return false;
}
export function validateCommunityPost(body){
 const text=typeof body.text==='string'?body.text.trim():'';
 if(!text||text.length>1000)return {error:'Escreva uma publicação de até 1.000 caracteres.'};
 const movie=body.movie==null?null:socialMovie(body.movie);
 if(body.movie!=null&&!movie)return {error:'Escolha um filme válido.'};
 return {data:{text,movie,audience:'friends'}};
}
