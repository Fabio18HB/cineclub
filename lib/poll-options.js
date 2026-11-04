export function validatePoll(title,options){
 const question=String(title||'').trim(),choices=options.map(value=>String(value||'').trim()).filter(Boolean);
 if(!question)return {error:'Escreva a pergunta da enquete.',field:'title'};
 if(question.length>120)return {error:'Use até 120 caracteres na pergunta.',field:'title'};
 if(choices.length<2)return {error:'Adicione pelo menos duas opções para votar.',field:'options'};
 if(choices.length>10)return {error:'A enquete pode ter até 10 opções.',field:'options'};
 if(choices.some(option=>option.length>100))return {error:'Use até 100 caracteres em cada opção.',field:'options'};
 const keys=choices.map(option=>option.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR'));
 if(new Set(keys).size!==keys.length)return {error:'Cada opção precisa ter um texto diferente.',field:'options'};
 return {data:{title:question,options:choices}};
}
