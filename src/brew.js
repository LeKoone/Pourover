/* What the weight means: from raw grams to water poured, flow, things put on or taken off. No screen and no Bluetooth in here. */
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
 /* While brewing only water counts. Water changes the weight gently. A jump is something put on or taken off
    (a Melodrip, the dripper, the server for a swirl): the water stays as it was and the zero point moves. Nothing here ever ends a brew. */
 class Run{
  constructor(t0,zero){Object.assign(this,{t0,zero,t:0,w:0,m:0,hit:-1,log:[],tr:new Track,q:[],p:[],zs:[zero],d:null,up:null,flag:'',seen:t0})}
  tick(t){this.t=(t-this.t0)/1000}
  add(t,raw){
   this.tick(t);const gap=t-this.seen>1500;this.seen=t;if(gap){this.tr.clear();this.q=[];this.p=[];if(this.d)this.d.ok=null}
   const v=this.tr.add(t,raw),q=this.q;q.push({t,v});while(t-q[0].t>420)q.shift();
   const dv=v-q[0].v,back=gap&&v-this.zero<this.w-5;
   if(dv>10||dv<-4||back){if(!this.d){const p=this.p.find(e=>t-e.t<=600);if(p)this.hit=p.hit;this.d={t,w:p?p.w+p.m*(t-p.t)/1000:this.w,m:p?p.m:0}}this.d.ok=null}
   else if(this.d){const d=this.d,ok=d.ok??={t,v};
    if(t-ok.t>=600){const f=(v-ok.v)/(t-ok.t)*1000;if(d.m>1&&f>1&&ok.t-d.t<3000)d.w+=(d.m+f)/2*(ok.t-d.t)/1000; // the pour went on meanwhile
     let z=this.zs.find(z=>Math.abs(ok.v-z-d.w)<3);if(z==null)this.zs.push(z=ok.v-d.w);
     if(this.zero-z>25)this.up=d.t;else if(z-this.zero>25)this.up=null;
     this.zero=z;this.d=null;this.tr.clear();this.tr.add(t,raw);this.p=[]}}
   if(this.d){this.w=this.d.w;this.m=0}else{this.w=Math.max(0,v-this.zero);this.m=Math.min(30,Math.max(0,this.tr.flow));this.p.push({t,w:this.w,m:this.m,hit:this.hit});while(t-this.p[0].t>1200)this.p.shift()}
   if(this.t>=this.log.length*.5&&(!this.log.length||this.t-this.log.at(-1)[0]>=.45))this.log.push([+this.t.toFixed(2),+this.w.toFixed(1),+this.m.toFixed(2)])}
 }
 return{Track,Arm,Run};
})();
