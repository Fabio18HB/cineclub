export const ratingExperiences=[
 {title:'Não gostei',description:'Não foi uma boa experiência para você.'},
 {title:'Podia ser melhor',description:'Teve bons momentos, mas faltou algo.'},
 {title:'Gostei',description:'Uma boa sessão. Valeu assistir.'},
 {title:'Muito bom',description:'Um filme que você recomendaria.'},
 {title:'Excelente',description:'Um daqueles que você veria de novo.'}
];
export function ratingFromKey(value,key){if(key==='Home')return 1;if(key==='End')return 5;if(key==='ArrowRight'||key==='ArrowUp')return value>=5?1:Math.max(1,value+1);if(key==='ArrowLeft'||key==='ArrowDown')return value<=1?5:value-1;return null}

// Choose the nearest star, including the gaps and gestures beyond either edge.
export function ratingFromPosition(clientX,bounds){
 if(!Number.isFinite(clientX)||!bounds.length)return 0;
 let nearest=0,distance=Infinity;
 bounds.forEach((b,i)=>{const d=Math.abs(clientX-(b.left+b.width/2));if(d<distance){nearest=i+1;distance=d}});
 return nearest;
}
