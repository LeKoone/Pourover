/* What the weight means: from raw grams to water poured, flow, lifted dripper. No screen and no Bluetooth in here. */
window.Brew=(()=>{
 const med=a=>[...a].sort((x,y)=>x-y)[a.length>>1];
 /* slope of the last second, in g/s */
 const slope=h=>{const n=h.length;if(n<3)return 0;const t0=h[0].t,mt=h.reduce((s,q)=>s+q.t-t0,0)/n,mw=h.reduce((s,q)=>s+q.w,0)/n;let a=0,b=0;for(const q of h){a+=(q.t-t0-mt)*(q.w-mw);b+=(q.t-t0-mt)**2}return b?a/b*1000:0};
 class Track{ // keeps the last readings, steadied against single spikes
  constructor(){this.h=[];this.l=[]}
  add(t,raw){this.l.push(raw);if(this.l.length>3)this.l.shift();const w=med(this.l);this.h.push({t,w});while(this.h.length>2&&t-this.h[0].t>1000)this.h.shift();return w}
  get flow(){return slope(this.h)}
  get still(){const h=this.h;return h.length>3&&h.at(-1).t-h[0].t>700&&Math.max(...h.map(q=>q.w))-Math.min(...h.map(q=>q.w))<.25}
  clear(){this.h=[];this.l=[]}
 }
 /* before the first drop: sets zero, then waits for a steady pour. Something heavy put down is not a pour. */
 class Arm{
  constructor(t,auto){this.t=t;this.zero=null;this.tr=new Track;this.placed=false;this.auto=auto}
  add(t,raw){
   if(this.zero==null){if(Math.abs(raw)<.3&&t-this.t>150)this.zero=0;else if(t-this.t>1500)this.zero=raw;else return null;this.tr.clear()}
   const w=this.tr.add(t,raw-this.zero),h=this.tr.h;
   if(Math.abs(this.tr.flow)>25)this.placed=true;
   if(this.placed||w<-1){if(this.tr.still){this.zero+=w;this.tr.clear();this.placed=false}return null}
   if(!this.auto)return t;
   if(w>=2&&this.tr.flow>.8){let i=h.length-1;while(i>0&&h[i].w>.4)i--;if(t-h[i].t>=600)return h[i].t}
   return null}
 }
 class Run{
  constructor(t0,zero){Object.assign(this,{t0,zero,t:0,w:0,m:0,hit:-1,log:[],tr:new Track,up:null,peak:0,flag:'',seen:t0})}
  tick(t){this.t=(t-this.t0)/1000}
  /* returns 'lifted' once the dripper has been off for three seconds */
  add(t,raw){
   this.tick(t);if(t-this.seen>1500)this.tr.clear();this.seen=t;const w=this.tr.add(t,raw-this.zero);
   if(this.up==null&&w<this.w-25)this.up=t;else if(this.up!=null&&w>this.w-15){this.up=null;this.hold=false;this.tr.clear()}
   if(this.up!=null){this.m=0;if(t-this.up>=3000&&!this.hold)return'lifted'}else{this.w=Math.max(0,w);this.m=Math.min(30,Math.max(0,this.tr.flow))}
   if(this.t>=this.log.length*.5&&(!this.log.length||this.t-this.log.at(-1)[0]>=.45))this.log.push([+this.t.toFixed(2),+this.w.toFixed(1),+this.m.toFixed(2)]);
   return''}
 }
 return{Track,Arm,Run};
})();
