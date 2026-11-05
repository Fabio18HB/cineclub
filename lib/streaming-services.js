export function providerKey(name){return String(name||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\(via amazon prime\)|amazon channels?|channels?/g,'').replace(/[^a-z0-9+]/g,'').replace('hbomax','max').replace('amazonprimevideo','amazon').replace('primevideo','amazon').replace('amazonvideo','amazon')}
export function uniqueStreamingServices(offers=[]){
 const services=new Map(),priority={sub:0,free:1,tve:2,rent:3,buy:4};
 for(const offer of offers){const key=providerKey(offer.name);if(!key)continue;const previous=services.get(key);if(!previous||(priority[offer.type]??5)<(priority[previous.type]??5))services.set(key,offer)}
 return [...services.values()];
}
