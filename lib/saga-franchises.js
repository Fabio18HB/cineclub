import {orderedSagaFilms} from './saga-films.js';

// Domain hierarchy: universe > franchise > internal collection > optional trilogy.
// TMDB collection IDs are sources, not franchise or universe identities.
const collection=(id,title,description,ids,sections)=>({id,title,description,ids,...(sections?{sections}:{})});
const franchise=(id,title,description,collections,sources=[])=>({id,title,description,collections,sources});
const root=(sourceIds,title,franchises,options={})=>({id:sourceIds[0],sourceIds,title,franchises,kind:'franchise',...options});
const c=collection,f=franchise;
export const sagaStructure=[
 root([1241,435259],'Mundo Bruxo',[
  f('harry-potter','Harry Potter','A história de Harry, Rony e Hermione.',[c('films','Filmes de Harry Potter','A saga completa de Harry Potter.',[671,672,673,674,675,767,12444,12445])],[1241]),
  f('fantastic-beasts','Animais Fantásticos','Outra franquia do mesmo mundo bruxo.',[c('films','Filmes de Animais Fantásticos','As aventuras de Newt Scamander, anteriores a Harry Potter.',[259316,338952,338953])],[435259])
 ],{kind:'universe',tag:'Harry Potter e Animais Fantásticos, no mesmo mundo bruxo.',overview:'Duas franquias conectadas oficialmente: Harry Potter e Animais Fantásticos. Cada uma tem seus filmes reunidos, sem transformar prelúdios em novas franquias.'}),
 root([119,121938],'Terra-média',[
  f('lord-of-the-rings','O Senhor dos Anéis','A saga, suas outras adaptações e histórias derivadas.',[
   c('trilogy','Trilogia principal','Os três filmes de Peter Jackson.',[120,121,122]),
   c('spin-offs','Histórias derivadas','Outras histórias da Terra-média, incluindo lançamentos anunciados.',[839033,1090869]),
   c('animation','Animações clássicas','Adaptações próprias; não são continuações da trilogia de Peter Jackson.',[123,1361])
  ],[119]),
  f('hobbit','O Hobbit','A jornada de Bilbo, em suas diferentes adaptações.',[
   c('trilogy','Trilogia principal','Os três filmes de Peter Jackson.',[49051,57158,122917]),
   c('animation','Adaptação animada','A versão de 1977, feita para TV, tem continuidade própria.',[1362])
  ],[121938])
 ],{kind:'universe',tag:'O Senhor dos Anéis e O Hobbit, com cada jornada em seu lugar.',overview:'As franquias da Terra-média reunidas. As adaptações clássicas ficam identificadas separadamente: compartilhar a obra de Tolkien não significa que todas as versões sejam continuações entre si.'}),
 root([10],'Star Wars',[f('star-wars','Star Wars','Uma única franquia, com suas sagas e derivados.',[
  c('skywalker','Saga Skywalker','Os nove episódios, organizados em três trilogias.',[1893,1894,1895,11,1891,1892,140607,181808,181812],[
   c('prequels','Trilogia dos prelúdios','Episódios I, II e III.',[1893,1894,1895]),
   c('original','Trilogia original','Episódios IV, V e VI.',[11,1891,1892]),
   c('sequels','Trilogia das sequências','Episódios VII, VIII e IX.',[140607,181808,181812])
  ]),
  c('spin-offs','Filmes derivados','Rogue One, Han Solo e outras histórias da mesma franquia.',[330459,348350,1228710,1417668]),
  c('animation','Animações','Longas animados da franquia.',[12180]),
  c('legends','Filmes de TV — Legends','As aventuras Ewok pertencem à continuidade Legends, separada do cânone atual.',[1884,10372])
 ])]),
 root([295],'Piratas do Caribe',[]),
 root([10194],'Toy Story',[f('toy-story','Toy Story','Os brinquedos e seus derivados pertencem à mesma franquia.',[
  c('main','Saga principal','Os filmes de Woody, Buzz e seus amigos.',[862,863,10193,301528,1084244]),
  c('spin-offs','Derivados de Buzz Lightyear','Versões do herói que inspirou o brinquedo; não são sequências da saga principal.',[16187,718789])
 ])]),
 root([263],'Batman',[f('batman','Batman','Diferentes adaptações e continuidades do mesmo personagem.',[
  c('classic','Filmes clássicos','A versão de 1966 e o ciclo de Burton e Schumacher.',[2661,268,364,414,415]),
  c('nolan','Trilogia O Cavaleiro das Trevas','Os três filmes de Christopher Nolan.',[272,155,49026]),
  c('reeves','The Batman','A adaptação de Matt Reeves tem continuidade própria.',[414906]),
  c('dc','Encontros no universo DC','Filmes compartilhados com outros heróis. O corte de Zack Snyder é uma versão alternativa de Liga da Justiça.',[209112,141052,791373,298618]),
  c('animated','Animações e derivados','Uma seleção dos principais longas animados; suas diferentes adaptações não formam uma sequência única.',[14919,15805,16234,13851,40662,69735,123025,142061,324849,736073,736074,382322])
 ])],{tag:'O Cavaleiro das Trevas, em suas diferentes versões.',overview:'Os longas live-action e os principais derivados animados de Batman, organizados por adaptação. Cada continuidade fica identificada, sem reunir todo o universo DC como se fosse uma única história.'}),
 root([328],'Jurassic Park',[f('jurassic','Jurassic Park','Jurassic Park e Jurassic World são fases da mesma franquia.',[
  c('park','Trilogia Jurassic Park','Os três primeiros filmes.',[329,330,331]),
  c('world','Jurassic World','A nova fase, com suas sequências e Recomeço.',[135397,351286,507086,1234821])
 ])],{excludedIds:[1714034]}),
 root([84],'Indiana Jones',[]),
 root([264],'De Volta para o Futuro',[]),
 root([2344],'Matrix',[f('matrix','Matrix','A história principal e sua antologia animada.',[
  c('main','Saga principal','Os quatro longas de Matrix.',[603,604,605,624860]),
  c('animation','Animatrix','Uma coleção de histórias animadas do mesmo universo.',[55931])
 ])]),
 root([528],'O Exterminador do Futuro',[],{overview:'Todos os longas da franquia reunidos. Há diferentes linhas do tempo e reinícios: os filmes não representam uma única sequência cronológica.'}),
 root([8091],'Alien',[f('alien','Alien','A saga principal, seus prelúdios e crossovers.',[
  c('main','Saga principal','De O Oitavo Passageiro a Romulus.',[348,679,8077,8078,945961]),
  c('prequels','Prelúdios','Prometheus e Alien: Covenant continuam dentro da franquia Alien.',[70981,126889]),
  c('crossovers','Alien vs. Predador','Crossovers oficiais com continuidade própria; não incorporam todos os filmes de Predador à franquia Alien.',[395,440])
 ])]),
 root([404609],'John Wick',[f('john-wick','John Wick','A saga de John Wick e seus filmes derivados.',[
  c('main','Saga principal','Os quatro filmes de John Wick.',[245891,324552,458156,603692]),
  c('spin-offs','Derivados','Outras histórias do mesmo universo, como Bailarina.',[541671])
 ])]),
 root([87359],'Missão: Impossível',[]),
 root([9485],'Velozes e Furiosos',[f('fast-furious','Velozes e Furiosos','Uma única franquia, com a saga principal e seus derivados.',[
  c('main','Saga principal','Os filmes da série principal, incluindo capítulos anunciados.',[9799,584,9615,13804,51497,82992,168259,337339,385128,385687,755679]),
  c('spin-offs','Derivados','Hobbs & Shaw é um filme derivado da franquia.',[384018])
 ])]),
 root([2150],'Universo Shrek',[
  f('shrek','Shrek','A franquia do ogro e sua turma.',[c('main','Filmes de Shrek','Os filmes principais de Shrek.',[808,809,810,10192,421892])]),
  f('puss-in-boots','Gato de Botas','A franquia derivada compartilha oficialmente o mundo de Shrek.',[c('main','Filmes de Gato de Botas','As aventuras do Gato de Botas.',[417859,315162])])
 ],{kind:'universe',tag:'Shrek e Gato de Botas, cada franquia com sua história.'}),
 root([131635],'Jogos Vorazes',[f('hunger-games','Jogos Vorazes','Uma única franquia: a saga de Katniss e os prelúdios de Panem.',[
  c('main','Saga de Katniss','Os quatro filmes da história de Katniss Everdeen.',[70160,101299,131631,131634]),
  c('prequels','Prelúdios de Panem','A Cantiga dos Pássaros e das Serpentes e Amanhecer na Colheita fazem parte da mesma franquia.',[695721,1300968])
 ])]),
 root([89137],'Como Treinar o Seu Dragão',[f('dragons','Como Treinar o Seu Dragão','Animações e novas adaptações da mesma franquia.',[
  c('animation','Trilogia animada','Os três longas animados.',[10191,82702,166428]),
  c('live-action','Adaptações live-action','Recontam a história em outra versão, sem continuar a trilogia animada.',[1087192,1458319])
 ])]),
 root([8650],'Transformers',[f('transformers','Transformers','As diferentes fases e adaptações pertencem à mesma franquia.',[
  c('bay','Ciclo de Michael Bay','Os cinco filmes desta fase.',[1858,8373,38356,91314,335988]),
  c('live-action','Bumblebee e O Despertar das Feras','Outra fase dos longas live-action.',[424783,667538]),
  c('animation','Animações e derivados','Diferentes continuidades animadas, identificadas pelo título de cada filme.',[1857,372508,268092,698687])
 ])]),
 root([86066],'Universo Meu Malvado Favorito',[
  f('despicable-me','Meu Malvado Favorito','Os filmes de Gru e sua família.',[c('main','Filmes de Meu Malvado Favorito','A série principal.',[20352,93456,324852,519182])]),
  f('minions','Minions','A franquia derivada compartilha o mesmo universo de Gru.',[c('main','Filmes de Minions','As aventuras dos Minions.',[211672,438148,1315772])])
 ],{kind:'universe',tag:'Gru e Minions: duas franquias, um mesmo universo.'}),
 root([8354],'A Era do Gelo',[f('ice-age','A Era do Gelo','A saga principal e seus derivados.',[
  c('main','Saga principal','Os filmes da turma de Manny, Sid e Diego.',[425,950,8355,57800,278154,1384758]),
  c('spin-offs','Derivados','As Aventuras de Buck pertence à mesma franquia.',[774825])
 ])]),
 root([313086],'Universo Invocação do Mal',[
  f('conjuring','Invocação do Mal','Os casos de Ed e Lorraine Warren.',[c('main','Filmes de Invocação do Mal','A saga principal dos Warren.',[138843,259693,423108,1038392])]),
  f('annabelle','Annabelle','A franquia da boneca, conectada aos casos dos Warren.',[c('main','Filmes de Annabelle','Os três longas da franquia.',[250546,396422,521029])]),
  f('nun','A Freira','A franquia de Valak compartilha o universo de Invocação do Mal.',[c('main','Filmes de A Freira','Os dois longas da franquia.',[439079,968051])])
 ],{kind:'universe',excludedIds:[480414],tag:'Invocação do Mal, Annabelle e A Freira.',overview:'As três franquias oficialmente reunidas na coleção de nove filmes de Invocação do Mal. A Maldição da Chorona não integra esta seleção oficial.'})
];

function pickCollection(definition,byId,used){
 const parts=orderedSagaFilms(definition.ids.map(id=>byId.get(String(id))).filter(film=>film&&!used.has(String(film.id))&&used.add(String(film.id))));
 const sections=definition.sections?.map(section=>({...section,parts:orderedSagaFilms(section.ids.map(id=>parts.find(film=>String(film.id)===String(id))).filter(Boolean))})).filter(section=>section.parts.length);
 return {...definition,parts,...(sections?{sections}:{})};
}
export function buildSagaLibrary(rawSagas){
 const sources=new Map(rawSagas.map(saga=>[String(saga.id),saga]));
 return sagaStructure.map(definition=>{
  const available=definition.sourceIds.map(id=>sources.get(String(id))).filter(Boolean);
  if(!available.length)return null;
  const excluded=new Set((definition.excludedIds||[]).map(String));
  const films=orderedSagaFilms(available.flatMap(saga=>saga.parts||[])).filter(film=>!excluded.has(String(film.id)));
  const byId=new Map(films.map(film=>[String(film.id),film])),used=new Set();
  const franchiseDefinitions=definition.franchises.length?definition.franchises:[f(String(definition.id),definition.title,'Todos os filmes desta franquia.',[c('main','Filmes da franquia','Em ordem de lançamento.',films.map(film=>film.id))],definition.sourceIds)];
  const franchises=franchiseDefinitions.map(franchise=>({...franchise,collections:franchise.collections.map(collection=>pickCollection(collection,byId,used)).filter(collection=>collection.parts.length)}));
  // Unclassified additions stay inside the source franchise; they never create a franchise or universe.
  for(const film of films.filter(film=>!used.has(String(film.id)))){
   const target=franchises.find(franchise=>franchise.sources.some(id=>(sources.get(String(id))?.parts||[]).some(part=>String(part.id)===String(film.id))))||franchises[0];
   let extra=target.collections.find(collection=>collection.id==='other');
   if(!extra){extra={id:'other',title:'Outros filmes da franquia',description:'Adições do catálogo ainda sem coleção interna definida.',parts:[]};target.collections.push(extra)}
   extra.parts.push(film);used.add(String(film.id));
  }
  const visibleFranchises=franchises.map(franchise=>({...franchise,collections:franchise.collections.map(collection=>({...collection,parts:orderedSagaFilms(collection.parts)})),parts:orderedSagaFilms(franchise.collections.flatMap(collection=>collection.parts))})).filter(franchise=>franchise.parts.length);
  return {...available[0],...definition,parts:orderedSagaFilms(visibleFranchises.flatMap(franchise=>franchise.parts)),franchises:visibleFranchises};
 }).filter(saga=>saga?.parts.length);
}
