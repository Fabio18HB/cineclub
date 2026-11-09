export const journeyLevels=[
 {title:'Primeira cena',minutes:0,seal:'I',description:'Toda jornada começa com uma história.'},
 {title:'Caçador de histórias',minutes:600,seal:'II',description:'A curiosidade já encontrou sua poltrona.'},
 {title:'Explorador de mundos',minutes:3000,seal:'III',description:'Novos lugares, sem sair da sala.'},
 {title:'Curador de clássicos',minutes:9000,seal:'IV',description:'Um repertório cheio de encontros.'},
 {title:'Mestre da sessão',minutes:18000,seal:'V',description:'Você sabe que os créditos não são o fim.'},
 {title:'Lenda da sala escura',minutes:36000,seal:'VI',description:'Centenas de horas. Incontáveis perspectivas.'},
 {title:'Guardião da sétima arte',minutes:72000,seal:'VII',description:'Uma vida atravessada por grandes histórias.'}
];
export function validRuntime(value){return typeof value==='number'&&Number.isSafeInteger(value)&&value>0?value:null}
export function uniqueWatchedMovies(movies=[]){const unique=new Map();for(const movie of movies){if(!Number.isSafeInteger(Number(movie?.id))||Number(movie.id)<=0)continue;const id=Number(movie.id),old=unique.get(id);if(!old||(!validRuntime(old.runtime)&&validRuntime(movie.runtime)))unique.set(id,{...movie,id})}return [...unique.values()]}
export function viewingSummary(movies,durations={}){const unique=uniqueWatchedMovies(movies);let minutes=0,known=0;for(const movie of unique){const runtime=validRuntime(durations[movie.id])||validRuntime(movie.runtime);if(runtime){minutes+=runtime;known++}}return {minutes,known,total:unique.length,missing:unique.length-known}}
export function journeyProgress(minutes=0){minutes=Math.max(0,Number(minutes)||0);let index=0;for(let i=1;i<journeyLevels.length;i++)if(minutes>=journeyLevels[i].minutes)index=i;const level=journeyLevels[index],next=journeyLevels[index+1];return {index,level,next,remaining:next?next.minutes-minutes:0,percent:next?Math.min(100,Math.floor((minutes-level.minutes)/(next.minutes-level.minutes)*100)):100}}
export function cinemaTime(minutes){minutes=Math.max(0,Math.floor(Number(minutes)||0));const h=Math.floor(minutes/60),m=minutes%60;return h?`${h.toLocaleString('pt-BR')} h${m?' '+m+' min':''}`:`${m} min`}
