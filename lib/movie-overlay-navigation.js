// A legacy/incomplete history entry must not skip the movie underneath its list picker.
export function restoreMovieLayerBack(current,next){
 if(current.account===next.account&&current.modal?.type==='add-list'&&current.movie&&!next.movie&&!next.modal){return {...next,page:current.page,section:current.section,listTab:current.listTab,movie:current.movie,modal:null}}
 return next;
}
