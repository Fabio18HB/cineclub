import {orderedSagaFilms} from './saga-films.js';

// Explicit editorial groups use stable movie IDs, never title matching or release year.
const franchiseGroups={
  "1241": [
    [
      "Harry Potter",
      "A história de Harry, do primeiro ao último ano.",
      [
        671,
        672,
        673,
        674,
        675,
        767,
        12444,
        12445
      ]
    ],
    [
      "Animais Fantásticos",
      "Outra franquia do mundo bruxo, ambientada antes de Harry Potter.",
      [
        259316,
        338952,
        338953
      ]
    ]
  ],
  "119": [
    [
      "O Senhor dos Anéis",
      "A trilogia de Peter Jackson.",
      [
        120,
        121,
        122
      ]
    ],
    [
      "O Hobbit",
      "A trilogia de Bilbo Bolseiro.",
      [
        49051,
        57158,
        122917
      ]
    ],
    [
      "Adaptações animadas clássicas",
      "Outras versões das histórias da Terra-média.",
      [
        1362,
        123,
        1361
      ]
    ],
    [
      "A Guerra dos Rohirrim",
      "Uma história animada da Terra-média.",
      [
        839033
      ]
    ],
    [
      "The Hunt for Gollum",
      "Um filme derivado anunciado.",
      [
        1090869
      ]
    ]
  ],
  "10": [
    [
      "Trilogia original",
      "Episódios IV, V e VI.",
      [
        11,
        1891,
        1892
      ]
    ],
    [
      "Trilogia dos prelúdios",
      "Episódios I, II e III.",
      [
        1893,
        1894,
        1895
      ]
    ],
    [
      "Trilogia das sequências",
      "Episódios VII, VIII e IX.",
      [
        140607,
        181808,
        181812
      ]
    ],
    [
      "Histórias Star Wars",
      "Rogue One e Han Solo: aventuras derivadas.",
      [
        330459,
        348350
      ]
    ],
    [
      "O Mandaloriano e Grogu",
      "Uma aventura própria dentro da galáxia.",
      [
        1228710
      ]
    ],
    [
      "Starfighter",
      "Uma nova história anunciada.",
      [
        1417668
      ]
    ],
    [
      "A Guerra dos Clones",
      "Longa de animação.",
      [
        12180
      ]
    ],
    [
      "Aventuras Ewok",
      "Filmes de TV identificados como Legends.",
      [
        1884,
        10372
      ]
    ]
  ],
  "10194": [
    [
      "Toy Story",
      "Os filmes da turma de brinquedos.",
      [
        862,
        863,
        10193,
        301528,
        1084244
      ]
    ],
    [
      "Lightyear",
      "Outra versão do herói que inspirou o brinquedo.",
      [
        718789
      ]
    ],
    [
      "Buzz Lightyear do Comando Estelar",
      "Uma aventura animada própria.",
      [
        16187
      ]
    ]
  ],
  "121938": [
    [
      "O Hobbit — trilogia",
      "Os três filmes de Peter Jackson.",
      [
        49051,
        57158,
        122917
      ]
    ],
    [
      "O Hobbit — animação",
      "Uma adaptação diferente, feita para TV.",
      [
        1362
      ]
    ]
  ],
  "328": [
    [
      "Jurassic Park",
      "Os três filmes da primeira fase.",
      [
        329,
        330,
        331
      ]
    ],
    [
      "Jurassic World",
      "Uma nova fase da franquia.",
      [
        135397,
        351286,
        507086,
        1234821,
        1714034
      ]
    ]
  ],
  "2344": [
    [
      "Matrix",
      "Os longas da história principal.",
      [
        603,
        604,
        605,
        624860
      ]
    ],
    [
      "Animatrix",
      "Uma antologia de histórias animadas.",
      [
        55931
      ]
    ]
  ],
  "528": [
    [
      "Os dois primeiros filmes",
      "O Exterminador do Futuro e O Julgamento Final.",
      [
        218,
        280
      ]
    ],
    [
      "A Rebelião das Máquinas e A Salvação",
      "Uma das ramificações da franquia.",
      [
        296,
        534
      ]
    ],
    [
      "Gênesis",
      "Uma releitura da história.",
      [
        87101
      ]
    ],
    [
      "Destino Sombrio",
      "Outra ramificação da franquia.",
      [
        290859
      ]
    ]
  ],
  "8091": [
    [
      "Alien — filmes originais",
      "De O Oitavo Passageiro a A Ressurreição.",
      [
        348,
        679,
        8077,
        8078
      ]
    ],
    [
      "Prometheus e Covenant",
      "Prelúdios do universo Alien.",
      [
        70981,
        126889
      ]
    ],
    [
      "Alien: Romulus",
      "Uma história própria do universo Alien.",
      [
        945961
      ]
    ],
    [
      "Alien vs. Predador",
      "Crossovers entre duas franquias.",
      [
        395,
        440
      ]
    ]
  ],
  "404609": [
    [
      "John Wick",
      "A história de John Wick.",
      [
        245891,
        324552,
        458156,
        603692
      ]
    ],
    [
      "Bailarina",
      "Outra protagonista no universo de John Wick.",
      [
        541671
      ]
    ]
  ],
  "9485": [
    [
      "Velozes e Furiosos",
      "Os filmes da série principal.",
      [
        9799,
        584,
        9615,
        13804,
        51497,
        82992,
        168259,
        337339,
        385128,
        385687,
        755679
      ]
    ],
    [
      "Hobbs & Shaw",
      "Uma aventura derivada.",
      [
        384018
      ]
    ]
  ],
  "2150": [
    [
      "Shrek",
      "Os filmes do ogro e sua turma.",
      [
        808,
        809,
        810,
        10192,
        421892
      ]
    ],
    [
      "Gato de Botas",
      "Uma franquia própria no mesmo universo.",
      [
        417859,
        315162
      ]
    ]
  ],
  "131635": [
    [
      "Jogos Vorazes — Katniss",
      "Os quatro filmes da história de Katniss Everdeen.",
      [
        70160,
        101299,
        131631,
        131634
      ]
    ],
    [
      "Prelúdios de Jogos Vorazes",
      "Histórias anteriores à jornada de Katniss.",
      [
        695721,
        1300968
      ]
    ]
  ],
  "89137": [
    [
      "Como Treinar o Seu Dragão — animação",
      "A trilogia animada.",
      [
        10191,
        82702,
        166428
      ]
    ],
    [
      "Como Treinar o Seu Dragão — live-action",
      "Novas adaptações, com uma contagem própria.",
      [
        1087192,
        1458319
      ]
    ]
  ],
  "8650": [
    [
      "Transformers — filmes de Michael Bay",
      "Os cinco filmes desta fase.",
      [
        1858,
        8373,
        38356,
        91314,
        335988
      ]
    ],
    [
      "Bumblebee e O Despertar das Feras",
      "Outra fase dos filmes live-action.",
      [
        424783,
        667538
      ]
    ],
    [
      "Transformers: O Início",
      "Uma nova versão animada da origem.",
      [
        698687
      ]
    ],
    [
      "Transformers — animação de 1986",
      "Uma adaptação animada clássica.",
      [
        1857
      ]
    ],
    [
      "Beast Wars II",
      "Um longa do universo de Beast Wars II.",
      [
        372508
      ]
    ],
    [
      "Transformers Prime",
      "Uma aventura ligada à série Transformers Prime.",
      [
        268092
      ]
    ]
  ],
  "86066": [
    [
      "Meu Malvado Favorito",
      "A franquia de Gru e sua família.",
      [
        20352,
        93456,
        324852,
        519182
      ]
    ],
    [
      "Minions",
      "Os filmes da franquia dos Minions.",
      [
        211672,
        438148,
        1315772
      ]
    ]
  ],
  "8354": [
    [
      "A Era do Gelo",
      "A série principal de filmes.",
      [
        425,
        950,
        8355,
        57800,
        278154,
        1384758
      ]
    ],
    [
      "As Aventuras de Buck",
      "Um filme derivado.",
      [
        774825
      ]
    ]
  ],
  "313086": [
    [
      "Invocação do Mal",
      "Os filmes da série principal.",
      [
        138843,
        259693,
        423108,
        1038392
      ]
    ],
    [
      "Annabelle",
      "Os três filmes da boneca.",
      [
        250546,
        396422,
        521029
      ]
    ],
    [
      "A Freira",
      "Os filmes desta franquia derivada.",
      [
        439079,
        968051
      ]
    ],
    [
      "A Maldição da Chorona",
      "Filme associado, separado das demais franquias.",
      [
        480414
      ]
    ]
  ]
};

export function sagaFranchises(saga){
 const films=orderedSagaFilms(saga.parts||[]),byId=new Map(films.map(f=>[String(f.id),f])),used=new Set();
 const definitions=franchiseGroups[saga.id];
 if(!definitions)return [{id:'main',title:saga.title,description:'Filmes desta franquia, em ordem de lançamento.',parts:films}];
 const groups=definitions.map(([title,description,ids],index)=>({id:String(index),title,description,parts:ids.map(id=>byId.get(String(id))).filter(f=>f&&!used.has(String(f.id))&&used.add(String(f.id)))})).filter(group=>group.parts.length);
 const remaining=films.filter(f=>!used.has(String(f.id)));
 if(remaining.length)groups.push({id:'other',title:'Outros filmes do universo',description:'Novas adições, separadas até a identificação da franquia.',parts:remaining});
 return groups.map(group=>({...group,parts:orderedSagaFilms(group.parts)}));
}
