export const ratingExperiences=[
 {title:'Não me conquistou',description:'Uma experiência que não funcionou para você.'},
 {title:'Teve seus momentos',description:'Algumas ideias brilharam, outras ficaram pelo caminho.'},
 {title:'Valeu a experiência',description:'Uma boa história para fazer parte do seu repertório.'},
 {title:'Ficou comigo',description:'Daquelas histórias que continuam depois dos créditos.'},
 {title:'Uma obra inesquecível',description:'Uma experiência que merece um lugar especial na memória.'}
];
export function ratingFromKey(value,key){if(key==='Home')return 1;if(key==='End')return 5;if(key==='ArrowRight'||key==='ArrowUp')return value>=5?1:Math.max(1,value+1);if(key==='ArrowLeft'||key==='ArrowDown')return value<=1?5:value-1;return null}
