// Older recommendations stored the generated heading and note in one string.
export function recommendationNote(data){
 if(typeof data.note==='string'&&data.note.trim())return data.note.trim();
 const text=String(data.text||'').trim(),title=data.movie?.title;
 if(!title)return text;
 for(const prefix of ['🎬 Indicação de filme: '+title,'Indicação de filme: '+title]){
  if(text===prefix)return '';
  if(text.startsWith(prefix+'\n')||text.startsWith(prefix+'\r\n'))return text.slice(prefix.length).trim();
 }
 return text;
}
