export const CONVERSATION_INDEX='__conversation_index__';
export function restoreConversationBack(current,next){
 const overlay=current.movie||current.modal||current.actor||current.viewedProfile||current.mobile||current.notification;
 if(current.page!=='club'||overlay)return next;
 const inside=current.room&&current.room!==CONVERSATION_INDEX;
 const staleRoom=current.room===CONVERSATION_INDEX&&next.page==='club'&&next.room&&next.room!==CONVERSATION_INDEX;
 if(staleRoom||(inside&&(next.page!=='club'||next.room!==current.room))){return {...next,account:current.account,page:'club',room:CONVERSATION_INDEX,viewedProfile:null,movie:null,modal:null,actor:null,mobile:false,notification:false}}
 return next;
}
// The in-app arrow closes the conversation even when contact/event panels added
// their own history entries. Native Back is handled by restoreConversationBack.
export function returnToConversations(fallback,browser=window){
 const entry=browser.history.state,app=entry?.cineclub?.app;
 if(!app){fallback?.();return}
 const next={...entry,cineclub:{...entry.cineclub,app:{...app,page:'club',room:CONVERSATION_INDEX,movie:null,modal:null,actor:null,viewedProfile:null},chat:{panel:null,tab:'all'}}};
 browser.history.replaceState(next,'');browser.dispatchEvent(new PopStateEvent('popstate',{state:next}));
}
