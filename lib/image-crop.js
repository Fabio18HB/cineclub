export const clamp=(value,min=-1,max=1)=>Math.max(min,Math.min(max,value));
export function cropRectangle(width,height,ratio,zoom=1,x=0,y=0){
 if(width<=0||height<=0||ratio<=0)throw Error('Dimensões inválidas');
 const w=Math.min(width,height*ratio)/Math.max(1,zoom),h=w/ratio;
 const mx=(width-w)/2,my=(height-h)/2;
 return {sx:mx+clamp(x)*mx,sy:my+clamp(y)*my,width:w,height:h,mx,my};
}
