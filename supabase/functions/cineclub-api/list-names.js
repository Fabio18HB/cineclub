export const cleanListName=value=>typeof value==='string'?value.normalize('NFKC').replace(/\s+/gu,' ').trim():'';
export const listNameKey=value=>cleanListName(value).toLowerCase();
export const duplicateListName=(lists,name,excludeId)=>{const key=listNameKey(name);return !!key&&lists.some(list=>list.id!==excludeId&&listNameKey(list.data?.name)===key)};
