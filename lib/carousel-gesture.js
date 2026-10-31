// A tap or predominantly vertical gesture must never change films.
export function carouselSwipe(start,end,width){
 const dx=end.x-start.x,dy=end.y-start.y;
 const threshold=Math.max(40,Math.min(70,width*.12));
 return Math.abs(dx)>=threshold&&Math.abs(dx)>Math.abs(dy)*1.4?(dx<0?1:-1):0;
}
