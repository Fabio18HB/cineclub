const key=owner=>'cineclub-list-visits:'+owner;
export function readCollectionVisits(storage,owner){
 if(!owner)return {};
 try{const value=JSON.parse(storage.getItem(key(owner))||'{}');if(!value||typeof value!=='object'||Array.isArray(value))return {};return Object.fromEntries(Object.entries(value).filter(([id,at])=>id&&Number.isFinite(at)&&at>0))}catch{return {}}
}
export function saveCollectionVisit(storage,owner,id,visits={},at=Date.now()){
 const next={...visits,[id]:at};if(owner)try{storage.setItem(key(owner),JSON.stringify(next))}catch{}return next;
}
export function compareCollectionVisits(a,b,visits={}){return (visits[b.id]||0)-(visits[a.id]||0)||(b.created||0)-(a.created||0)||String(a.id).localeCompare(String(b.id))}
