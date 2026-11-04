export const ratingExperiences=[
 {title:'Não me pegou',description:'Os créditos chegaram, mas a história não me conquistou.'},
 {title:'Quase me ganhou',description:'Teve boas cenas, mas faltou encaixar o resto.'},
 {title:'Valeu a sessão',description:'Uma boa história para aquele tempo de tela.'},
 {title:'Ficou depois dos créditos',description:'A sessão acabou, mas a história continuou na cabeça.'},
 {title:'Merece replay',description:'Dá vontade de ver de novo e chamar alguém para assistir.'}
];
export function ratingFromKey(value,key){if(key==='Home')return 1;if(key==='End')return 5;if(key==='ArrowRight'||key==='ArrowUp')return value>=5?1:Math.max(1,value+1);if(key==='ArrowLeft'||key==='ArrowDown')return value<=1?5:value-1;return null}

// Choose the nearest star, including the gaps and gestures beyond either edge.
export function ratingFromPosition(clientX,bounds){
 if(!Number.isFinite(clientX)||!bounds.length)return 0;
 let nearest=0,distance=Infinity;
 bounds.forEach((b,i)=>{const d=Math.abs(clientX-(b.left+b.width/2));if(d<distance){nearest=i+1;distance=d}});
 return nearest;
}
