# Sagas para maratonar — hierarquia e revisão de 10/11/2026

## Análise antes da alteração

A versão anterior tinha 24 coleções TMDB como fontes. Acrescentava derivados ao campo `parts`, mas a interface chamava cada agrupamento de “franquia”. Com isso, as três trilogias de Star Wars, filmes isolados e versões live-action pareciam franquias independentes. Animais Fantásticos e O Hobbit tinham cards próprios e também apareciam nos cards de Harry Potter e O Senhor dos Anéis.

A revisão preserva as 24 fontes e a integração existente, mas distingue seus dados editoriais das coleções do provedor. O resultado é uma seleção de 22 cards, após consolidar as duas duplicações. Não foram adicionados cards para completar artificialmente um número.

## Modelo e critérios

- **Universo**: reúne franquias oficialmente conectadas. Mundo Bruxo; Terra-média; Universo Shrek; Universo Meu Malvado Favorito; Universo Invocação do Mal.
- **Franquia**: identidade estável que mantém sagas principais, prelúdios, sequências e derivados juntos. Star Wars, Jogos Vorazes, Jurassic Park, Alien e Transformers não são subdivididos em novas franquias.
- **Coleção interna**: organiza trilogias, sagas principais, animações, derivados, reinícios e crossovers. Saga Skywalker contém as três trilogias como subdivisões internas.
- IDs de filme definem pertencimento, independentemente da tradução do título. Cada filme aparece uma vez por seleção. Filmes novos de uma fonte conhecida ficam dentro da franquia correspondente, em uma coleção provisória, sem criar franquias automaticamente.
- Crossovers não autorizam unir todos os filmes das duas marcas. Alien vs. Predador é uma coleção interna de crossovers; não incorpora a filmografia de Predador a Alien.
- Compartilhar uma propriedade intelectual não garante continuidade entre adaptações. As animações clássicas da Terra-média, as versões de Batman, as adaptações live-action de Como Treinar o Seu Dragão e Legends estão identificadas.

## Conferência das seleções

As contagens incluem longas lançados e títulos futuros já presentes e identificados como “Em breve”. Não incluem séries, curtas, bastidores ou remontagens de episódios. Batman inclui os longas live-action com participação central e uma seleção dos principais derivados animados, não toda a produção animada da DC.

| Card | Franquias e coleções | Filmes |
|---|---|---:|
| Mundo Bruxo | Harry Potter (8); Animais Fantásticos (3) | 11 |
| Terra-média | O Senhor dos Anéis (trilogia, derivados e adaptações); O Hobbit (trilogia e animação) | 11 |
| Star Wars | Saga Skywalker (9 em três trilogias), derivados (4), animação (1), TV/Legends (2) | 16 |
| Piratas do Caribe | Os cinco longas | 5 |
| Toy Story | Saga principal (5); derivados de Buzz (2) | 7 |
| Batman | Clássicos (5), Nolan (3), The Batman (1), encontros DC (4), animações selecionadas (12) | 25 |
| Jurassic Park | Trilogia Jurassic Park (3); Jurassic World (4) | 7 |
| Indiana Jones | Os cinco longas | 5 |
| De Volta para o Futuro | Trilogia completa | 3 |
| Matrix | Saga principal (4); Animatrix (1) | 5 |
| O Exterminador do Futuro | Os seis longas, com aviso de linhas do tempo diferentes | 6 |
| Alien | Saga principal (5), prelúdios (2), crossovers (2) | 9 |
| John Wick | Saga principal (4); Bailarina (1) | 5 |
| Missão: Impossível | Oito longas, incluindo O Acerto Final | 8 |
| Velozes e Furiosos | Saga principal (11 incluindo o anunciado); Hobbs & Shaw (1) | 12 |
| Universo Shrek | Shrek (5 incluindo o anunciado); Gato de Botas (2) | 7 |
| Jogos Vorazes | Saga de Katniss (4); prelúdios de Panem (2) | 6 |
| Como Treinar o Seu Dragão | Trilogia animada (3); live-action (2 incluindo o anunciado) | 5 |
| Transformers | Ciclo de Michael Bay (5), outra fase live-action (2), animações e derivados (4) | 11 |
| Universo Meu Malvado Favorito | Meu Malvado Favorito (4); Minions (3) | 7 |
| A Era do Gelo | Saga principal (6 incluindo o anunciado); Buck (1) | 7 |
| Universo Invocação do Mal | Invocação do Mal (4); Annabelle (3); A Freira (2) | 9 |

### Correções de catálogo

- Jogos Vorazes mantém **A Cantiga dos Pássaros e das Serpentes** e **Amanhecer na Colheita** dentro da mesma franquia, como prelúdios.
- Batman tinha apenas Nolan. Foram adicionados 22 títulos conferidos por ID, título e metadados: os demais longas live-action centrais e animações importantes. A trilogia de Nolan permanece com seus três filmes em uma coleção interna.
- A Maldição da Chorona foi retirada da seleção oficial de Invocação do Mal. O site oficial descreve O Último Ritual como o nono filme; a coleção oficial reúne os quatro Invocação do Mal, três Annabelle e dois A Freira. A obra continua disponível na busca geral.
- A entrada TMDB “Untitled Jurassic World Rebirth Sequel”, sem confirmação oficial encontrada nesta revisão, não é apresentada como oitavo filme da franquia. Mantidos os sete filmes da coleção oficial até Recomeço. A seleção não altera o catálogo geral.
- As adições salvas continuam protegidas contra respostas antigas ou incompletas da API.

## Fontes consultadas

- Mundo Bruxo: https://www.harrypotter.com/discover/films
- Star Wars: https://www.starwars.com/films e https://www.starwars.com/news/star-wars-movies-and-series-guide
- Batman live-action: https://www.dc.com/blog/2024/09/18/how-to-watch-batman-s-live-action-movies-in-order
- Batman animações: https://www.dc.com/blog/2025-09-29/how-to-watch-batman-s-animated-movies-in-order
- Terra-média: https://www.lotrthewaroftherohirrim.com/
- Shrek e Gato de Botas: https://www.dreamworks.com/shrek
- Illumination: https://www.illumination.com/
- Jogos Vorazes: https://hungergames.movie/ e https://www.lionsgate.com/movies
- John Wick e Bailarina: https://johnwick.movie/
- Alien: https://www.20thcenturystudios.com/movies/alien-romulus
- Transformers: https://www.paramountplus.com/sneak-peak/where-to-watch-transformers-movies/
- Jurassic: https://www.universalpicturesathome.com/movies/jurassic-world-7-movie-collection
- Invocação do Mal: https://www.theconjuringmovie.com/trailer/ e https://www.primevideo.com/detail/0J6X2352POV4W3GI7Z2VESFG5J
- Pixar: https://www.pixar.com/feature-films
- Missão: Impossível: https://www.paramountmovies.com/collections/mission-impossible-franchise
- Velozes: https://www.universalpicturesathome.com/movies/fast-furious-10-movie-collection
- De Volta para o Futuro: https://www.universalpicturesathome.com/movies/back-to-the-future-trilogy
- Como Treinar o Seu Dragão: https://www.dreamworks.com/how-to-train-your-dragon e https://www.universalpictures.com/movies/how-to-train-your-dragon-2/
- A Era do Gelo: https://iceage.disney.com/
- Metadados de filmes: API TMDB por meio da integração existente do aplicativo. Nenhuma chave é persistida neste documento.

## Compatibilidade

Mantidos o componente dos cards, capas, banners, grades responsivas, modal de filmes, indicadores pessoais, paginação de seis cards, botão de retorno, estados de carregamento e repetição da consulta. O endpoint continua retornando as mesmas 24 fontes para compatibilidade; a nova hierarquia editorial é aplicada ao catálogo mesclado na interface. Sem alterações em contas, listas pessoais ou banco de dados.
