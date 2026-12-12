export const aboutChapters=[
 {id:'perkenalan',label:'Perkenalan'},
 {id:'pendidikan',label:'Pendidikan'},
 {id:'keahlian',label:'Keahlian'},
 {id:'kredensial',label:'Kredensial'},
 {id:'perjalanan',label:'Perjalanan'},
];
const shots=[
 [[5.2,3.4,7.9],[.25,.95,0],42],
 [[5.8,4.3,-1.95],[.1,.9,-9.8],41],
 [[5.65,2.7,-11.8],[.2,1.1,-19.6],39],
 [[5.9,3.8,-21.85],[.12,1.04,-29.4],42],
 [[5.65,3.1,-31.0],[.19,1.28,-39.2],43],
];
export function aboutPose(t){
 const bounded=Math.max(0,Math.min(shots.length-1,t));
 const index=Math.min(shots.length-2,Math.floor(bounded));
 const n=bounded-index, u=n*n*(3-2*n);
 const [a,b,f]=shots[index], [c,d,g]=shots[index+1];
 const interpolate=(x,y)=>x.map((v,i)=>v+(y[i]-v)*u);
 return {eye:interpolate(a,c),aim:interpolate(b,d),fov:f+(g-f)*u};
}


