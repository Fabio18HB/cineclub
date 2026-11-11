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
  f('lord-of-the-rings','O Senhor dos Anéis','A trilogia principal e os próximos capítulos selecionados.',[
   c('trilogy','Trilogia principal','Os três filmes de Peter Jackson.',[120,121,122]),
   c('spin-offs','Próximas histórias','O próximo longa ligado à jornada de Gollum.',[1090869])
  ],[119]),
  f('hobbit','O Hobbit','A jornada de Bilbo na trilogia de Peter Jackson.',[
   c('trilogy','Trilogia principal','Os três filmes de Peter Jackson.',[49051,57158,122917])
  ],[121938])
 ],{kind:'universe',tag:'O Senhor dos Anéis e O Hobbit, com cada jornada em seu lugar.',overview:'As duas trilogias de Peter Jackson e o próximo longa ligado a Gollum, organizados nas franquias O Senhor dos Anéis e O Hobbit.'}),
 root([10],'Star Wars',[f('star-wars','Star Wars','Uma única franquia, com suas sagas e derivados.',[
  c('skywalker','Saga Skywalker','Os nove episódios, organizados em três trilogias.',[1893,1894,1895,11,1891,1892,140607,181808,181812],[
   c('prequels','Trilogia dos prelúdios','Episódios I, II e III.',[1893,1894,1895]),
   c('original','Trilogia original','Episódios IV, V e VI.',[11,1891,1892]),
   c('sequels','Trilogia das sequências','Episódios VII, VIII e IX.',[140607,181808,181812])
  ]),
  c('spin-offs','Filmes derivados','Os grandes lançamentos do cinema que expandem a franquia.',[330459,348350,1228710,1417668])
 ])]),
 root([295],'Piratas do Caribe',[]),
 root([10194],'Toy Story',[f('toy-story','Toy Story','A história principal dos brinquedos, reunida em uma só franquia.',[
  c('main','Saga principal','Os filmes de Woody, Buzz e seus amigos.',[862,863,10193,301528,1084244])
 ])]),
 root([263],'Batman',[f('batman','Batman','Diferentes adaptações e continuidades do mesmo personagem.',[
  c('classic','Filmes clássicos','O ciclo de Burton e Schumacher.',[268,364,414,415]),
  c('nolan','Trilogia O Cavaleiro das Trevas','Os três filmes de Christopher Nolan.',[272,155,49026]),
  c('reeves','The Batman','A adaptação de Matt Reeves tem continuidade própria.',[414906]),
  c('dc','Arco do universo DC','Batman vs Superman e a versão de Liga da Justiça de Zack Snyder, sem duplicar os cortes do mesmo filme.',[209112,791373])
 ])],{tag:'O Cavaleiro das Trevas, em suas diferentes versões.',overview:'As principais sagas de Batman no cinema, organizadas por continuidade, sem animações paralelas ou cortes repetidos.'}),
 root([328],'Jurassic Park',[f('jurassic','Jurassic Park','Jurassic Park e Jurassic World são fases da mesma franquia.',[
  c('park','Trilogia Jurassic Park','Os três primeiros filmes.',[329,330,331]),
  c('world','Jurassic World','A nova fase, com suas sequências e Recomeço.',[135397,351286,507086,1234821])
 ])],{excludedIds:[1714034]}),
 root([84],'Indiana Jones',[]),
 root([264],'De Volta para o Futuro',[]),
 root([2344],'Matrix',[f('matrix','Matrix','Os quatro longas da história principal.',[
  c('main','Saga principal','Os quatro longas de Matrix.',[603,604,605,624860])
 ])]),
 root([528],'O Exterminador do Futuro',[],{overview:'Todos os longas da franquia reunidos. Há diferentes linhas do tempo e reinícios: os filmes não representam uma única sequência cronológica.'}),
 root([8091],'Alien',[f('alien','Alien','A saga principal e os prelúdios que exploram sua origem.',[
  c('main','Saga principal','De O Oitavo Passageiro a Romulus.',[348,679,8077,8078,945961]),
  c('prequels','Prelúdios','Prometheus e Alien: Covenant continuam dentro da franquia Alien.',[70981,126889])
 ])]),
 root([404609],'John Wick',[f('john-wick','John Wick','Os quatro capítulos da trajetória de John Wick.',[
  c('main','Saga principal','Os quatro filmes de John Wick.',[245891,324552,458156,603692])
 ])]),
 root([87359],'Missão: Impossível',[]),
 root([9485],'Velozes e Furiosos',[f('fast-furious','Velozes e Furiosos','A trajetória principal da franquia, sem histórias paralelas.',[
  c('main','Saga principal','Os filmes da série principal, incluindo capítulos anunciados.',[9799,584,9615,13804,51497,82992,168259,337339,385128,385687,755679])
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
  c('animation','Transformers: O Início','O longa animado recente sobre a origem de Optimus Prime e Megatron.',[698687])
 ])]),
 root([86066],'Universo Meu Malvado Favorito',[
  f('despicable-me','Meu Malvado Favorito','Os filmes de Gru e sua família.',[c('main','Filmes de Meu Malvado Favorito','A série principal.',[20352,93456,324852,519182])]),
  f('minions','Minions','A franquia derivada compartilha o mesmo universo de Gru.',[c('main','Filmes de Minions','As aventuras dos Minions.',[211672,438148,1315772])])
 ],{kind:'universe',tag:'Gru e Minions: duas franquias, um mesmo universo.'}),
 root([8354],'A Era do Gelo',[f('ice-age','A Era do Gelo','A saga principal de Manny, Sid e Diego.',[
  c('main','Saga principal','Os filmes da turma de Manny, Sid e Diego.',[425,950,8355,57800,278154,1384758])
 ])]),
 root([313086],'Universo Invocação do Mal',[
  f('conjuring','Invocação do Mal','Os casos de Ed e Lorraine Warren.',[c('main','Filmes de Invocação do Mal','A saga principal dos Warren.',[138843,259693,423108,1038392])]),
  f('annabelle','Annabelle','A franquia da boneca, conectada aos casos dos Warren.',[c('main','Filmes de Annabelle','Os três longas da franquia.',[250546,396422,521029])]),
  f('nun','A Freira','A franquia de Valak compartilha o universo de Invocação do Mal.',[c('main','Filmes de A Freira','Os dois longas da franquia.',[439079,968051])])
 ],{kind:'universe',excludedIds:[480414],tag:'Invocação do Mal, Annabelle e A Freira.',overview:'As três franquias oficialmente reunidas na coleção de nove filmes de Invocação do Mal. A Maldição da Chorona não integra esta seleção oficial.'}),
 root([87096],'Avatar',[f('avatar','Avatar','A jornada da família Sully em Pandora.',[c('main','Saga principal','Os longas de James Cameron, incluindo as sequências anunciadas.',[19995,76600,83533,216527,393209])])]),
 root([645],'007 — James Bond',[f('james-bond','007 — James Bond','Os 25 longas oficiais de James Bond.',[
  c('classic','Missões clássicas','As eras de Sean Connery, George Lazenby, Roger Moore e Timothy Dalton.',[646,657,658,660,667,668,681,253,682,691,698,699,700,707,708,709]),
  c('brosnan','Era Pierce Brosnan','Os quatro filmes desta fase.',[710,714,36643,36669]),
  c('craig','Arco de Daniel Craig','De Cassino Royale a Sem Tempo para Morrer.',[36557,10764,37724,206647,370172])
 ])]),
 root([1575],'Rocky e Creed',[
  f('rocky','Rocky','A trajetória de Rocky Balboa.',[c('main','Filmes de Rocky','Os seis longas da saga principal.',[1366,1367,1371,1374,1375,1246])]),
  f('creed','Creed','O legado continua com Adonis Creed.',[c('main','Filmes de Creed','Os três capítulos de Adonis Creed.',[312221,480530,677179])])
 ],{kind:'universe',overview:'Rocky Balboa e Adonis Creed compartilham o mesmo universo. As duas franquias ficam juntas, com suas histórias organizadas separadamente.'}),
 root([173710],'Planeta dos Macacos',[f('planet-apes','Planeta dos Macacos','A franquia, organizada por continuidade.',[
  c('classic','Saga clássica','Os cinco longas iniciados em 1968.',[871,1685,1687,1688,1705]),
  c('burton','Adaptação de 2001','A versão de Tim Burton tem continuidade própria.',[869]),
  c('modern','A nova saga','De A Origem a O Reinado.',[61791,119450,281338,653346])
 ])]),
 root([77816],'Kung Fu Panda',[f('kung-fu-panda','Kung Fu Panda','As aventuras de Po e do Guerreiro Dragão.',[c('main','Saga principal','Os quatro longas de Kung Fu Panda.',[9502,49444,140300,1011985])])]),
 root([14740],'Madagascar',[f('madagascar','Madagascar','Alex, Marty, Melman e Gloria em uma viagem pelo mundo.',[c('main','Trilogia principal','Os três filmes da turma do zoológico.',[953,10527,80321])])]),
 root([33514],'Crepúsculo',[f('twilight','Crepúsculo','A história de Bella e Edward.',[c('main','Saga principal','Os cinco longas, incluindo as duas partes de Amanhecer.',[8966,18239,24021,50619,50620])])]),
 root([656],'Jogos Mortais',[f('saw','Jogos Mortais','A história central de Jigsaw.',[c('main','Saga principal e prelúdio','Os capítulos centrais da franquia. Jogos Mortais X se passa entre o primeiro e o segundo filme.',[176,215,214,663,11917,22804,41439,298250,951491])])])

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
  // Explicit collections are an editorial selection, not an exhaustive filmography.
  // Keep omitted or newly received peripheral titles out, including stale API results.
  const selectedIds=definition.franchises.length?new Set(definition.franchises.flatMap(franchise=>franchise.collections.flatMap(collection=>collection.ids)).map(String)):null;
  const films=orderedSagaFilms(available.flatMap(saga=>saga.parts||[])).filter(film=>!excluded.has(String(film.id))&&(!selectedIds||selectedIds.has(String(film.id))));
  const byId=new Map(films.map(film=>[String(film.id),film])),used=new Set();
  const franchiseDefinitions=definition.franchises.length?definition.franchises:[f(String(definition.id),definition.title,'Todos os filmes desta franquia.',[c('main','Filmes da franquia','Em ordem de lançamento.',films.map(film=>film.id))],definition.sourceIds)];
  const franchises=franchiseDefinitions.map(franchise=>({...franchise,collections:franchise.collections.map(collection=>pickCollection(collection,byId,used)).filter(collection=>collection.parts.length)}));
  const visibleFranchises=franchises.map(franchise=>({...franchise,collections:franchise.collections.map(collection=>({...collection,parts:orderedSagaFilms(collection.parts)})),parts:orderedSagaFilms(franchise.collections.flatMap(collection=>collection.parts))})).filter(franchise=>franchise.parts.length);
  return {...available[0],...definition,parts:orderedSagaFilms(visibleFranchises.flatMap(franchise=>franchise.parts)),franchises:visibleFranchises};
 }).filter(saga=>saga?.parts.length);
}
