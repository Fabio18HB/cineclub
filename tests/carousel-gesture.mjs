import assert from 'node:assert/strict';
import {carouselSwipe} from '../lib/carousel-gesture.js';
const start={x:180,y:200};
for(const width of [280,320,390,768]){
 assert.equal(carouselSwipe(start,{x:70,y:208},width),1,'swipe left advances');
 assert.equal(carouselSwipe(start,{x:290,y:208},width),-1,'swipe right returns');
 assert.equal(carouselSwipe(start,{x:185,y:203},width),0,'tap stays on current film');
 assert.equal(carouselSwipe(start,{x:185,y:400},width),0,'vertical scrolling is preserved');
 assert.equal(carouselSwipe(start,{x:80,y:350},width),0,'diagonal scrolling does not change films');
}
console.log('PASS: left/right touch direction, tap tolerance and vertical/diagonal scroll rejection across phone and tablet widths.');
