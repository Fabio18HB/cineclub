// Include only years confirmed in the catalog index or represented by loaded films.
export function catalogYears(movies,indexedYears=[]){
 return [...new Set([...indexedYears,...movies.map(movie=>Number(movie.year))].map(Number).filter(year=>Number.isInteger(year)&&year>=1000&&year<=9999))].sort((a,b)=>b-a);
}
