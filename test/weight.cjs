/* What Brew.Run makes of weights while things are put on and taken off. No browser. */
const fs=require('fs'),path=require('path');global.window={};eval(fs.readFileSync(path.join(__dirname,'../src/brew.js'),'utf8'));
let bad=0;
const sim=(name,steps,want,tol=4,o={})=>{let worst=0;for(let k=0;k<20;k++){const r=new window.Brew.Run(0,400);let t=0,raw=400,water=0,mx=0;
 const go=(s,rate=0,obj=0,wob=0)=>{const n=Math.round(s*10);for(let i=0;i<n;i++){t+=100;const f=rate*(1+wob*Math.sin(i/3));water+=f/10;raw+=f/10+obj/n;r.add(t,raw+(Math.random()-.5)*(o.noise??.1)+(rate?(Math.random()-.5)*.8:0));mx=Math.max(mx,r.w-water)}};
 steps(go);const e=r.w-(want==null?water:want);if(Math.abs(e)>Math.abs(worst))worst=e;if(mx>(o.over??8)){bad++;console.log(name,'FAILED showed',mx.toFixed(1),'g too much');return}}
 if(Math.abs(worst)>tol)bad++;console.log(name,Math.abs(worst)>tol?'FAILED':'ok','worst error',worst.toFixed(1))};
sim('plain pour',g=>{g(6,8);g(10)},null,1);
sim('slow pour',g=>{g(20,2);g(5)},null,1);
sim('fast, uneven pour',g=>{g(12,14,0,.4);g(5)},null,1);
for(const M of[12,30,60,150]){
 sim(`${M} g off in the wait, pour, on, pour`,g=>{g(6,8);g(5);g(.2,0,-M);g(8);g(10,5);g(5);g(.2,0,M);g(5);g(10,5);g(3)},null,1.5);
 sim(`${M} g put on in mid pour`,g=>{g(6,8);g(.2,8,M);g(6,8);g(5)},null,5);
 sim(`${M} g off in mid pour`,g=>{g(6,8);g(.2,8,-M);g(6,8);g(5)},null,5)}
sim('40 g put on gently',g=>{g(6,8);g(5);g(1,0,40);g(5)},null,2,{over:12});
sim('40 g taken off gently',g=>{g(6,8);g(5);g(1.5,0,-40);g(5)},null,2);
sim('pressed, then lifted',g=>{g(6,8);g(5);g(.3,0,15);g(.3,0,-55);g(5)},null,4,{over:12});
sim('swirl, put back',g=>{g(6,8);g(3);g(.4,0,-350);g(6);g(.4,0,350);g(5);g(5,5);g(3)},null,2);
sim('bumped',g=>{g(6,8);g(2);g(.2,0,30);g(.2,0,-30);g(5)},null,1);
sim('all off for good',g=>{g(30,8);g(20);g(.5,0,-600);g(120)},null,2);
process.exit(bad?1:0);
