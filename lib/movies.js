import {movieGenreNames,movieGenreIds,movieGenreLabels} from '../supabase/functions/cineclub-api/movie-genres.js';
export {movieGenreNames,genreNames,matchesGenre} from '../supabase/functions/cineclub-api/movie-genres.js';
export const movies=[
[157336,'Interestelar','Interstellar',2014,'Ficção científica','Christopher Nolan','/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg','/xJHokMbljvjADYdit5fK5VQsXEG.jpg','Uma equipe de exploradores atravessa um buraco de minhoca em busca de um novo lar para a humanidade.',169],
[693134,'Duna: Parte Dois','Dune: Part Two',2024,'Ficção científica','Denis Villeneuve','/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg','/xOMo8BRK7PfcJvTi7FufnYufgRU.jpg','Paul Atreides se une a Chani e aos Fremen em uma jornada entre o amor, o destino e o futuro do universo.',167],
[872585,'Oppenheimer','Oppenheimer',2023,'Drama','Christopher Nolan','/ptpr0kGAckfQkJeJIt8st5dglvd.jpg','/fm6KqXpk3M2HVveHwCrBSSBaO0V.jpg','A história do físico J. Robert Oppenheimer e do projeto que mudou o mundo para sempre.',181],
[569094,'Homem-Aranha: Através do Aranhaverso','Spider-Man: Across the Spider-Verse',2023,'Animação','Joaquim Dos Santos','/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg','','Miles Morales atravessa o multiverso e descobre que ser um herói também significa escolher seu próprio caminho.',140],
[545611,'Tudo em Todo o Lugar ao Mesmo Tempo','Everything Everywhere All at Once',2022,'Ficção científica','Daniel Kwan','/w3LxiVYdWWRvEVdn5RYq6jIqkb1.jpg','','Uma mulher comum é envolvida em uma aventura extraordinária através de diferentes universos.',139],
[496243,'Parasita','Parasite 기생충',2019,'Suspense','Bong Joon-ho','/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg','','As vidas de duas famílias se cruzam em uma história sobre ambição e desigualdade.',132],
[346698,'Barbie','Barbie',2023,'Comédia','Greta Gerwig','/iuFNMS8U5cb6xfzi51Dbkovj7vM.jpg','','Barbie e Ken deixam seu mundo perfeito para descobrir as contradições do mundo real.',114],
[27205,'A Origem','Inception',2010,'Ficção científica','Christopher Nolan','/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg','','Um especialista em extrair segredos dos sonhos recebe uma missão: plantar uma ideia.',148],
[129,'A Viagem de Chihiro','Spirited Away 千と千尋の神隠し',2001,'Animação','Hayao Miyazaki','/39wmItIWsg5sZMyRUHLkWBcuVCM.jpg','','Chihiro entra em um mundo de espíritos e precisa encontrar a coragem para salvar sua família.',125],
[313369,'La La Land: Cantando Estações','La La Land',2016,'Romance','Damien Chazelle','/uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg','','Uma atriz e um pianista se apaixonam enquanto perseguem seus sonhos em Los Angeles.',128],
[238,'O Poderoso Chefão','The Godfather',1972,'Drama','Francis Ford Coppola','/3bhkrj58Vtu7enYsRolD1fZdja1.jpg','','Uma poderosa família do crime vive uma transição entre gerações, lealdade e poder.',175],
[105,'De Volta para o Futuro','Back to the Future',1985,'Aventura','Robert Zemeckis','/fNOH9f1aA7XRTzl1sAOx9iF553Q.jpg','','Marty McFly viaja ao passado e precisa garantir que seus pais se apaixonem.',116],
[550,'Clube da Luta','Fight Club',1999,'Drama','David Fincher','/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg','','Um homem insatisfeito conhece um vendedor de sabonetes e forma um clube secreto.',139],
[324857,'Homem-Aranha no Aranhaverso','Spider-Man: Into the Spider-Verse',2018,'Animação','Bob Persichetti','/iiZZdoQBEYBv6id8su7ImL0oCbD.jpg','','Miles Morales descobre que qualquer pessoa pode usar a máscara.',117],
[680,'Pulp Fiction: Tempo de Violência','Pulp Fiction',1994,'Suspense','Quentin Tarantino','/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg','','Histórias de criminosos se encontram em uma narrativa de humor e tensão.',154],
[76341,'Mad Max: Estrada da Fúria','Mad Max: Fury Road',2015,'Ação','George Miller','/8tZYtuWezp8JbcsvHYO0O46tFbo.jpg','','Furiosa e Max atravessam o deserto em busca de liberdade.',120]
].map(([id,title,original,year,genre,director,poster,backdrop,overview,runtime])=>{
 const genreIds=({157336:[12,18,878],693134:[878,12],872585:[18,36],569094:[16,28,12],545611:[28,12,878],496243:[35,53,18],346698:[35,12],27205:[28,878,12],129:[16,10751,14],313369:[35,18,10749,10402],238:[18,80],105:[12,35,878],550:[18],324857:[16,28,12,878],680:[53,80],76341:[28,12,878]})[id]||[];
 return {id,title,original,year,genre,genres:genreIds.map(id=>movieGenreLabels[id]),genreIds,director,poster,backdrop,overview,runtime};
});
export const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export const fromTMDB=m=>({genres:movieGenreNames(m),genreIds:movieGenreIds(m),id:m.id,title:m.title,original:m.original_title,year:Number(m.release_date?.slice(0,4)),genre:movieGenreNames(m)[0]||'Cinema',director:m.credits?.crew?.find(x=>x.job==='Director')?.name||'',poster:m.poster_path,backdrop:m.backdrop_path,overview:m.overview,runtime:m.runtime});
