{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),mmss=(s,u=' s')=>{s=Math.max(0,Math.round(s));return s<60?s+u:Math.floor(s/60)+':'+String(s%60).padStart(2,'0')},g=v=>String(+(+v).toFixed(1));
/* one rule for every time: 17 s below a minute, 3:24 from there on. big() is the same with a small unit */
const big=s=>mmss(s,'<em>s</em>');
const ic=(d,n=22,x='')=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${x}>${d}</svg>`;
const I={pen:ic('<path d="M5 19l.9-3.8L15.6 5.5a1.6 1.6 0 0 1 2.3 0l.6.6a1.6 1.6 0 0 1 0 2.3L8.8 18.1z"/><path d="m13.8 7.3 2.9 2.9"/>',20),bt:ic('<path d="M7 7.5 17 16.5 12 21V3l5 4.5L7 16.5"/>',18),more:ic('<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.4"/>'),back:ic('<path d="M14.5 5.5 8 12l6.5 6.5"/>'),x:ic('<path d="M6 6l12 12M18 6 6 18"/>',20),star:ic('<path d="m12 3.8 2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z"/>'),tick:ic('<path d="m5.5 12.5 4.3 4.3L18.5 8"/>'),tk:ic('<path d="m5.5 12.5 4.3 4.3L18.5 8"/>',15,'style="stroke-width:2.6"'),drop:ic('<path d="M12 3.5c3.6 4.3 5.8 7.2 5.8 10.2a5.8 5.8 0 0 1-11.6 0c0-3 2.2-5.9 5.8-10.2z"/>'),plus:ic('<path d="M12 5.5v13M5.5 12h13"/>',20),minus:ic('<path d="M5.5 12h13"/>',20),bin:ic('<path d="M5 7h14M10 7V4.5h4V7M7 7l.8 12.5h8.4L17 7"/>',20),
curve:ic('<path d="M3.5 19.5h17M4 16l4-1 4-6 3.5-1L20 5"/>'),focus:ic('<path d="M5.2 18.5a9 9 0 1 1 13.6 0"/><path d="m12 13.5 3.8-4.6"/><circle cx="12" cy="13.5" r="1.1" fill="currentColor"/>'),
tare:ic('<path d="M4 15.5h16M6 19.5h12"/><rect x="9" y="3.5" width="6" height="8" rx="3"/>')};

/* ---- recipes: at = start second, flow = target flow, to = water on the scale at the end of the pour ---- */
/* flow = target in g/s; the seconds of pouring follow from it, and pours never overlap */
const sync=r=>{let a=0,e=0;for(const p of r.pours){p.dur=(p.to-a)/p.flow;p.at=Math.max(p.at,Math.ceil(e));a=p.to;e=p.at+p.dur}r.end=Math.max(r.end,Math.ceil(e)+5);return r};
/* the dripper decides which time counts: a V60 is lifted off when it's through. On an Orea Z1 a lift is mostly the Melodrip, so there (and on anything else) the tap on Finish counts. */
const DRIP=['V60','Orea Z1'],LIFT=r=>r.dripper==='V60',dripOf=(v,text='')=>{const t=v==null?text:String(v);return/\borea\b|\bz1\b/i.test(t)?'Orea Z1':/\bv60\b/i.test(t)?'V60':v==null?'':t.trim().slice(0,20)};
const mk=(id,name,desc,dose,temp,grind,end,p)=>sync({id,name,desc,dripper:dripOf(null,name+' '+desc),dose,temp,grind,end,pours:p.map(([n,at,flow,to])=>({n,at,flow,to}))});
/* Times and amounts of r1 to r3 follow the published recipes; flow targets are ours: amount divided by a calm pour. r0 is our own. */
const START=()=>[mk('r0','Long bloom · Light roast','V60, sweet and clear, for dense beans',15,97,'22',195,[['Bloom',0,8,45],['Second pour',75,5,140],['Last pour',120,5,250]]),
 mk('r1','One cup V60 · Hoffmann','V60, five small pours',15,100,'20',180,[['Bloom',0,5,50],['Second pour',45,3.5,100],['Third pour',70,5,150],['Fourth pour',90,5,200],['Last pour',110,5,250]]),
 mk('r2','4:6 method · Kasuya','V60, coarse grind, forgiving',20,93,'30',210,[['First pour',0,6,60],['Second pour',45,6,120],['Third pour',90,6,180],['Fourth pour',135,6,240],['Last pour',180,6,300]]),
 mk('r3','La Cabra V60','V60, bright, three even pours',15,96,'22',180,[['Bloom',0,6,60],['Second pour',45,5,155],['Last pour',90,5,250]])];
const plan=(r,t)=>{let a=0;for(const p of r.pours){if(t<=p.at)return a;if(t<p.at+p.dur){const x=(t-p.at)/p.dur;return a+(p.to-a)*(.6*x+.4*x*x*(3-2*x))}a=p.to}return a};
const pf=(r,i)=>r.pours[i].flow,total=r=>r.pours.at(-1).to;

/* ---- what is kept on this phone ---- */
const KEY='pourover-1',num=(v,d,a,b)=>{v=Number(v);return Number.isFinite(v)?clamp(v,a,b):d},str=(v,n=200)=>String(v??'').slice(0,n),id=v=>str(v,40).replace(/[^\w-]/g,'')||'x'+Math.random().toString(36).slice(2);
/* nothing from storage or a backup is trusted: every field is checked */
const cleanR=r=>{const p=(Array.isArray(r?.pours)?r.pours:[]).slice(0,8).map((q,i)=>({n:str(q.n,40)||'Pour '+(i+1),at:i?num(q.at,0,0,1800):0,flow:num(q.flow,5,.5,15),to:num(q.to,0,1,2000)}));if(!p.length||p.some((q,i)=>i&&q.to<=p[i-1].to))return null;return sync({id:id(r.id),name:str(r.name,80)||'Recipe',desc:str(r.desc,2000),dripper:dripOf(r.dripper,str(r.name,80)+' '+str(r.desc)),dose:num(r.dose,15,1,100),temp:num(r.temp,95,50,100),grind:str(r.grind,20),end:num(r.end,180,10,1800),pours:p})};
/* a recipe from outside: says what is wrong or what had to be changed, instead of quietly fixing it */
const readJ=t=>{t=String(t);const a=t.search(/[[{]/),e=Math.max(t.lastIndexOf('}'),t.lastIndexOf(']'));if(a<0||e<a)throw 0;t=t.slice(a,e+1);try{return JSON.parse(t)}catch{return JSON.parse(t.replace(/[“”„]/g,'"').replace(/\u00a0/g,' ').replace(/,\s*([}\]])/g,'$1'))}};
const check=q=>{const ps=q?.pours,nm=str(q?.name,80).trim();if(!nm)return{err:'The recipe has no name.'};if(!Array.isArray(ps)||!ps.length)return{err:`${nm} has no pours.`};if(ps.length>8)return{err:`${nm} has ${ps.length} pours. Up to 8 work here.`};
 for(let i=0;i<ps.length;i++){const v=ps[i]?.to;if(v==null||v===''||!(Number(v)>0))return{err:`${nm}: pour ${i+1} has no amount (“to”).`};if(i&&Number(v)<=Number(ps[i-1].to))return{err:`${nm}: pour ${i+1} has to end above ${ps[i-1].to}\u00a0g. “to” is the total on the scale.`}}
 const r=cleanR(q),n=[];if(!r)return{err:`${nm} can’t be read.`};const d=(a,b)=>a==null||a===''||Math.abs(Number(a)-b)>.001||Number.isNaN(Number(a));
 if(d(q.dose,r.dose))n.push(`Coffee is set to ${g(r.dose)} g`);if(d(q.temp,r.temp))n.push(`Water is set to ${r.temp} °C`);
 r.pours.forEach((p,i)=>{if(d(ps[i].to,p.to))n.push(`${p.n} goes to ${p.to} g`);if(d(ps[i].flow,p.flow))n.push(`${p.n} is set to ${p.flow} g/s`);if(d(ps[i].at,p.at))n.push(`${p.n} starts at ${mmss(p.at)}`)});if(d(q.end,r.end))n.push(`Finished is set to ${mmss(r.end)}`);return{r,n}};
const same=(a,b)=>{const k=r=>JSON.stringify([r.name,r.desc,r.dripper,r.dose,r.temp,r.grind,r.end,r.pours.map(p=>[p.n,p.at,p.flow,p.to])]);return k(a)===k(b)},twin=r=>S.R.find(x=>x.name.trim().toLowerCase()===r.name.trim().toLowerCase());
const cleanB=b=>{const plan=cleanR(b?.plan),log=(Array.isArray(b?.log)?b.log:[]).filter(q=>Array.isArray(q)&&q.length===3&&q.every(Number.isFinite)).slice(0,4000);if(!plan||log.length<2)return null;return{id:id(b.id),rid:id(b.rid),name:str(b.name,80),ts:num(b.ts,Date.now(),0,1e14),log,time:num(b.time,log.at(-1)[0],0,7200),tap:num(b.tap,num(b.time,log.at(-1)[0],0,7200),0,7200),lift:b.lift==null?null:num(b.lift,null,0,7200),water:num(b.water,0,0,5000),dose:num(b.dose,15,0,200),grind:str(b.grind,20),taste:Array.isArray(b.taste)&&b.taste.length===2?b.taste.map(v=>num(v,.5,0,1)):null,note:str(b.note,2000),plan}};
const pack=()=>({app:'pourover',v:1,R:S.R.map(({base,...r})=>r),B:S.B,cur:S.cur,opt:S.opt});
const OLD='pourover-saved';let kept=0;try{kept=+localStorage.getItem(OLD)||0}catch{}
const unpack=d=>{const R=(d?.R||[]).map(cleanR).filter(Boolean),B=(d?.B||[]).map(cleanB).filter(Boolean);return R.length?{R,B,cur:R.some(r=>r.id===d.cur)?d.cur:R[0].id,opt:Object.fromEntries(Object.keys(OPT).map(k=>[k,typeof d.opt?.[k]==='boolean'?d.opt[k]:OPT[k]]))}:null};
const OPT={focus:true,auto:true,sound:false};
let full=false;const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(pack()));full=false}catch{if(!full)toast('Couldn’t save. Is the storage full?');full=true}};
const S={R:START(),B:[],cur:'r0',opt:{...OPT},mode:'idle',scale:'none',gross:0,zero:0,dose:null,b:null,arm:null,pg:null,sheet:null,cmp:null,ser:'w',d:null,sel:0,last:null};
try{const d=unpack(JSON.parse(localStorage.getItem(KEY)));if(d)Object.assign(S,d)}catch{}
const whenOf=b=>{const d=new Date(b.ts),n=new Date,days=Math.round((new Date(n.getFullYear(),n.getMonth(),n.getDate())-new Date(d.getFullYear(),d.getMonth(),d.getDate()))/864e5);return(days<=0?'Today':days===1?'Yesterday':days<7?d.toLocaleDateString('en-GB',{weekday:'long'}):d.toLocaleDateString('en-GB',{day:'numeric',month:'short'}))+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
const rec=()=>S.R.find(r=>r.id===S.cur)||S.R[0],W=()=>S.gross-S.zero,brews=()=>S.B,lastOf=id=>brews().find(b=>b.rid===id);

/* ---- where we are in the recipe ---- */
function phase(r,b){let i=0;while(i<r.pours.length-1&&r.pours[i+1].at<=b.t)i++;const p=r.pours[i],nx=r.pours[i+1];
 if(b.w>=p.to-1||b.w>=p.to*.94&&b.m<.3&&b.t>p.at+p.dur+2)b.hit=Math.max(b.hit??-1,i);
 if(S.scale!=='on'&&b.t>p.at+p.dur&&b===S.b&&S.mode==='brew')return nx?{k:'wait',i,p,nx,left:nx.at-b.t}:{k:'run',i,p,left:r.end-b.t};
 if((b.hit??-1)<i)return{k:'pour',i,p,left:p.to-b.w,tleft:p.at+p.dur-b.t};
 return nx?{k:'wait',i,p,nx,left:nx.at-b.t}:{k:'run',i,p,left:r.end-b.t}}

/* ---- drawing ---- */
const FM=14;const line=(a,X,Y,y)=>a.map((q,i)=>(i?'L':'M')+X(q[0]).toFixed(1)+' '+Y(q[y]).toFixed(1)).join('');
const planPts=r=>{const a=[];for(let k=0;k<=220;k++){const t=r.end*k/220;a.push([t,plan(r,t)])}return a};
function thumb(r,log,w,h,lab){const E=log?log.at(-1)[0]:r.end,X=t=>t/E*w,M=total(r)*1.04,top=lab?26:3,Y=v=>h-v/M*(h-top),a=log||planPts(r),d=line(a,X,Y,1);
 return`<svg class="pl" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path class="a" d="${d}L${w} ${h}L0 ${h}Z"/><path class="w" d="${d}" vector-effect="non-scaling-stroke"/>${lab?r.pours.map((p,i)=>{const e=(r.pours[i+1]?.at??r.end),x=X((p.at+p.dur+e)/2);return`<text x="${clamp(x,24,w-28)}" y="${Y(p.to)-9}" text-anchor="middle">${p.to}${r.pours[i+1]?'':' g'}</text>`}).join(''):''}</svg>`}
function live(){const el=$('#live'),r=rec(),b=S.b,w=el.clientWidth,h=el.clientHeight;if(!w)return;const E=Math.max(r.end,b.t+4),pw=w-112,H=h-30,X=t=>t/E*pw,M=total(r)*1.02,Y=v=>H-v/M*(H-22),F=v=>H-Math.min(v,FM)/FM*(H*.5),ph=phase(r,b);
 if(!el.firstChild)el.innerHTML='<svg class="pl" aria-hidden="true"></svg><div class="v" style="--s:var(--w)"><small></small><span class="num"></span></div><div class="v" style="--s:var(--f)"><small></small><span class="num"></span></div>';
 const lost=S.scale!=='on',log=b.log,now=[b.t,b.w,b.m],a=lost?log.slice(0,b.lostAt):[...log,now],hd=a.at(-1)||[0,0,0],x=X(hd[0]);
 el.children[0].setAttribute('viewBox',`0 0 ${w} ${h}`);
 el.children[0].innerHTML=(a.length>1?`<path class="a" d="${line(a,X,Y,1)}L${x} ${H}L0 ${H}Z"/>`:'')+`<line class="base" x1="0" x2="${pw}" y1="${H}" y2="${H}"/><path class="tg" style="stroke:var(--w)" d="${line(planPts(r),X,Y,1)}"/>`+
 (a.length>1?`<path class="f" d="${line(a,X,F,2)}"/><path class="w" d="${line(a,X,Y,1)}"/><circle cx="${x}" cy="${F(hd[2])}" r="4.5" fill="var(--f)" stroke="var(--bg)" stroke-width="2"/><circle cx="${x}" cy="${Y(hd[1])}" r="4.5" fill="var(--w)" stroke="var(--bg)" stroke-width="2"/>`:'')+
 r.pours.map((p,i)=>{const e=r.pours[i+1]?.at??r.end;return`<text class="${i===(ph.k==='wait'?ph.i+1:ph.i)?'on':''}" x="${clamp(X((p.at+p.dur+e)/2),22,pw-18)}" y="${Y(p.to)-12}" text-anchor="middle">${p.to}</text>`}).join('')+`<text class="clk" x="${clamp(X(b.t),20,pw-16)}" y="${h-7}" text-anchor="middle">${mmss(b.t)}</text>`;
 let yw=clamp(Y(hd[1])-24,0,H-76),yf=clamp(F(hd[2])-8,54,H-14);if(Math.abs(yf-yw-20)<38)yf<yw+20&&yw>30?yf=yw-20:(yw=Math.max(0,Math.min(yw,yf-56)),yf=Math.max(yf,yw+56))
 const[,vw,vf]=el.children,set=(e,y,l,v,u,fl)=>{e.style.transform=`translate(${pw+10}px,${y}px)`;e.classList.toggle('stale',lost);const s=e.firstChild;s.textContent=l;s.className=fl?'flag':'';e.lastChild.innerHTML=v+`<u>${u}</u>`};
 set(vw,yw,lost?'Last weight':'Water',hd[1].toFixed(0),'g');vf.firstChild.textContent='Flow';vf.lastChild.innerHTML='';vf.style.transform=`translate(${pw+10}px,${yf}px)`;vf.classList.toggle('stale',lost)}

/* ---- the stage ---- */
const setT=(el,h)=>{if(el._h!==h){el._h=h;el.innerHTML=h}};
function hero(n,u,c=''){const h=$('#hero');h.dataset.c=c;setT(h.querySelector('b'),n);setT(h.querySelector('u'),u)}
/* the same moment without the graph: one giant number, the flow to steer by, or what comes next */
function focus(ph,r,b){let a_='';const[a,al,fill,v,,c,at]=S.D,run=ph.k==='run',on=S.scale==='on',pour=fill!=null,p=ph.p,nx=ph.nx,from=ph.i?r.pours[ph.i-1].to:0;
 const span=run?r.end-p.at-p.dur:nx?nx.at-p.at-p.dur:1,bar=pour?fill:clamp(ph.k==='pour'?ph.tleft/p.dur:run&&on?b.t/r.end:ph.left/span,0,1),say2=(l,n,u,q)=>`<div><p>${l}</p><div class="fl2"><span class="num mid ${q}">${n}</span><u>${u}</u></div></div>`,half=(n,u,q)=>`<div><span class="num mid ${q||''}">${n}</span><p>${u}</p></div>`;
 const low=b.flag==='Too slow',high=b.flag==='Too fast';
 const soon=ph.k==='wait'&&ph.left<=5&&on,C=2*Math.PI*46;
 if(!pour)a_=`<div class="ring ${soon?'soon':run&&on?'up':''}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><circle class="go2" cx="50" cy="50" r="46" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C*(1-bar)).toFixed(1)}"/></svg><span class="num">${a}</span>${run&&on?`<small>${al}</small>`:''}</div>`;
 return(pour?`<div><span class="num big">${a}</span><p><span>${al}</span><span>${b.w.toFixed(0)} of ${p.to} g</span></p><span class="m"><i style="width:${(clamp(bar,0,1)*100).toFixed(1)}%"></i></span></div>`:a_)
 +(pour?`<div><div class="fl2"><span class="num mid ${S.mode==='armed'?'q':c==='off'?'off':'blue'}">${v}</span><u>g/s</u></div><div class="gz ${c==='off'?'off':''}">${at==null?'':`<i style="left:${clamp(at*50,3,97).toFixed(1)}%"></i>`}</div><p class="lb"><span class="${low?'on':''}">Too slow</span><span>Aim for ${g(p.flow)}</span><span class="${high?'on':''}">Too fast</span></p></div>`
 :!on?`<div class="nx">${v==null?half('–','g/s','q'):half(v,'g/s was the target','q')}</div>`
 :nx?`<div class="nx">${say2('Next, pour to',nx.to,'g',ph.left<=5?'':'q')}${say2('at',g(nx.flow),'g/s',ph.left<=5?'blue':'q')}</div>`
 :`<div class="nx">${half(b.w.toFixed(0),'g of water','q')}</div>`)
 +`<p class="ft"><b>${run&&on?'':mmss(b.t)}</b><span>${run?(liftOf(b)!=null?`Lifted at ${mmss(liftOf(b))}`:'All pours done'):`Pour ${ph.i+1} of ${r.pours.length}${ph.k==='pour'?'':' done'}`}</span></p>`}
function duo(a,al,fill,v,vl,c,at){S.D=[a,al,fill,v,vl,c,at];const[A,B]=$('#duo').children;setT(A.children[0],String(a));A.children[0].className='num '+(fill==null&&c!=='soon'?'q':'');setT(A.children[1],al);A.children[2].classList.toggle('hid',fill==null);A.children[2].firstChild.style.width=clamp(fill||0,0,1)*100+'%';
 B.classList.toggle('hid',v==null);if(v==null)return;setT(B.children[0],String(v));B.children[0].className='num '+c;setT(B.children[1],vl);const z=B.children[2];z.classList.toggle('hid',at==null);z.classList.toggle('off',c==='off');z.firstChild.style.left=clamp((at||0)*50,2,98)+'%'}
function says(a,b=''){const h=`<b>${a}</b> ${b}`;if($('#say')._h!==h){setT($('#say'),h);$('#talk').textContent=(a+' '+b).replace(/<[^>]+>/g,'')}}
const cnt=s=>[big(Math.ceil(s)),'to wait'];
function stage(){const r=rec(),m=S.mode,on=S.scale==='on',brew=m==='brew'||m==='armed'||m==='done';
 const ph=S.b&&brew?phase(r,S.b):null,b=S.b;
 setT($('#scl'),I.bt+(on?'Scale':S.scale==='lost'||S.scale==='search'?'Searching':'No scale'));$('#scl').classList.toggle('on',on);
 $('#nav').hidden=m==='brew'||m==='armed';$('#swipe').hidden=brew;$('#live').hidden=!brew;$('#cap').hidden=brew;const two=m==='armed'||m==='brew';const fo=two&&S.opt.focus;$('#hero').hidden=two;$('#duo').hidden=!two||fo;$('#foc').hidden=!fo;$('#fld').hidden=fo;$('#vw').hidden=!two;setT($('#vw'),fo?I.curve:I.focus);$('#vw').setAttribute('aria-label',fo?'Show the graph':'Show large numbers only');
 let dk;if(m==='done')$('#hero').dataset.a='time';else delete $('#hero').dataset.a;
 if(m==='idle'){const w=W(),st=S.scale;let main;
  if(st==='unsupported'){says('No Bluetooth here.','Open this page in Bluefy.');hero('–','','stale');main=['link','Copy the address','go']}
  else if(st==='none'){says('Connect your scale.','Switch it on first.');hero('–','','stale');main=['find','Connect','go']}
  else if(st==='search'){says('Looking for your scale.','Pick the BOOKOO in the list.');hero('–','','stale');main=[null,'Searching…','r']}
  else if(st==='failed'){says('Can’t reach the scale.','Is GaggiMate using it?');hero('–','','stale');main=['find','Try again','go']}
  else if(st==='lost'){says('Scale lost.','It reconnects when it’s on.');hero('–','','stale');main=['find','Connect again','r']}
  else{const near=Math.abs(w-r.dose)<=.3,ready=w>70||S.dose&&Math.abs(w)<.5;
   if(w<-1)says('Below zero.','Tap the button at the bottom left.');
   else if(w>70)says(S.dose?`${S.dose.toFixed(1)} g of coffee.`:'Dripper is on.','Ready when you are.');
   else if(near)says('That’s it.','Now grind it.');
   else if(w>.5)says(w>r.dose?`${(w-r.dose).toFixed(1)} g too much.`:`${(r.dose-w).toFixed(1)} g more.`,`You need ${g(r.dose)} g.`);
   else if(S.dose)says(`${S.dose.toFixed(1)} g of coffee.`,'Set up the dripper.');
   else says(`Weigh ${g(r.dose)} g of coffee.`,'Or start right away.');
   hero(Math.abs(w)<.05?'0.0':Math.abs(w)>70?w.toFixed(0):w.toFixed(1),'g',near?'ok':'');main=['start',I.drop+'Start',ready?'go':'r']}
  dk=`<button class="r" data-a="tare" aria-label="Set the scale to zero" ${on?'':'disabled'}>${I.tare}</button><button class="main ${main[2]}" ${main[0]?`data-a="${main[0]}"`:'disabled'}>${main[1]}</button>`}
 else if(m==='armed'){S.arm.zero==null?says('One moment.','Setting the scale to zero.'):!on?says('Scale lost.','Wait until it is back.'):says('Pour when you’re ready.','The clock starts by itself.');duo(r.pours[0].to,'g to go',0,g(r.pours[0].flow),'g/s to aim for','q');dk=`<button class="main r" data-a="cancel">Cancel</button>`}
 else if(m==='brew'){
  if(!on){const p=ph.k==='pour'?ph.p:null;says('Scale lost.',p?`Pour to ${p.to} g by eye.`:'The clock keeps going.');const c=cnt(Math.max(0,p?ph.tleft:ph.left));duo(c[0],c[1],null,p?g(p.flow):null,'g/s was the target','q')}
  else if(ph.k==='pour'){const a=ph.i?r.pours[ph.i-1].to:0,T=ph.p.flow;ph.left<=Math.max(10,T*2)?says('Nearly there.',`Stop at ${ph.p.to} g.`):says(`Pour to ${ph.p.to} g`,`at ${g(T)} g/s.`);duo(Math.max(0,Math.round(ph.left)),'g to go',(b.w-a)/(ph.p.to-a),b.m.toFixed(1),b.flag?`<b>${b.flag}</b>, aim for ${g(T)}`:`g/s, aim for ${g(T)}`,b.flag?'off':'pour',b.m/T)}
  else if(ph.k==='wait'){const ov=Math.round(b.w-ph.p.to);if(ph.left<=5)says('Get ready.',S.opt.focus?ph.nx.n+' is next.':`Next, pour to ${ph.nx.to} g.`);else says(ov>=4?`${ov} g over.`:'Wait.',S.opt.focus?ph.nx.n+' is next.':`${ov>=4?'Wait, then':'Then'} pour to ${ph.nx.to} g.`);const c=cnt(ph.left);duo(c[0],c[1],null,g(ph.nx.flow),'g/s next',ph.left<=5?'soon':'q')}
  else{says('All the water is in.','Let it run through.');duo(big(b.t),`planned ${mmss(r.end)}`,null,null,'','soon')}
  dk=`<button class="main ${ph.k==='run'?'go':'r'}" data-a="finish">${I.tick}Finish</button>`}
 else{const o=S.B.find(x=>x.id===S.last),q=brews().find(x=>x.rid===o.rid&&x!==o),df=q?Math.round(o.time-q.time):null;
  const cut=short(o);says(cut?'Ended early.':vsPlan(o)+'.',cut?`${o.water.toFixed(0)} of ${total(o.plan)} g poured.`:q?(df===0?'Same as last time.':`${dur(df)} ${df>0?'slower':'faster'} than last time.`):'First time with this one.');hero(big(o.time),`<button class="rnd r" data-a="time" aria-label="Change the brew time">${I.pen}</button>`);
  dk=`<button class="main go" data-a="rate">${I.star}${o.taste?'Edit taste':'Rate it'}</button><button class="r" data-a="close" aria-label="Done">${I.tick}</button>`}
 setT($('#dk'),dk);if(m==='brew'||m==='armed')S.opt.focus?setT($('#foc'),focus(ph,r,b)):live();else if(brew)live()}
/* states how the brew ran against its recipe, without advice; 3 s either way counts as planned */
const short=b=>b.water<total(b.plan)-8,dur=d=>{d=Math.abs(d);return d<60?d+' s':mmss(d)},vsPlan=b=>{const d=Math.round(b.time)-Math.round(b.plan.end);return Math.abs(d)<=3?'As planned':`${dur(d)} ${d>0?'slower':'faster'} than planned`};
function slides(){$('#cap').hidden=false;const r=S.R,el=$('#swipe'),w=el.parentElement.clientWidth,h=el.parentElement.clientHeight;el.innerHTML=r.map(x=>`<div class="sl">${thumb(x,null,w,h-1,true)}</div>`).join('');el.hidden=false;el.scrollLeft=r.findIndex(x=>x.id===S.cur)*w;under()}
function under(){const r=rec(),l=lastOf(r.id);$('#dots').innerHTML=S.R.slice(0,8).map(x=>`<i class="${x.id===S.cur?'on':''}"></i>`).join('');$('#rec').innerHTML=`<span><b>${esc(r.name)}</b><i>${g(r.dose)} g in, ${total(r)} g water, ${r.temp} °C, ${mmss(r.end)}</i><i>${esc(r.desc||'')||'&nbsp;'}</i></span><span class="bd r">${I.star}</span>`;$('#rec').setAttribute('aria-label',`${r.name}, last tasting`)}
$('#swipe').addEventListener('scroll',e=>{const w=e.target.clientWidth;if(!w||S.mode!=='idle'||S.pg)return;const x=S.R[Math.round(e.target.scrollLeft/w)];if(x&&x.id!==S.cur){S.cur=x.id;S.dose=null;under();stage();save()}});
$('#swipe').addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();e.currentTarget.scrollBy({left:d*e.currentTarget.clientWidth})}});

/* ---- taste ---- */
const mix=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k)),col=([x])=>`rgb(${x<.5?mix([201,168,30],[158,112,52],x*2):mix([158,112,52],[86,50,33],x*2-1)})`;
const words=t=>{if(!t)return'Not rated yet';const w=(v,a,b)=>{const d=v-.5,s=Math.abs(d);return s<.09?'':(s<.26?'a little ':'')+(d<0?a:b)},x=w(t[0],'sour','bitter'),y=w(1-t[1],'weak','strong');const s=x&&y?(x+' and '+y.replace(x.startsWith('a little')?'a little ':'~','')):x||y||'just right';return s[0].toUpperCase()+s.slice(1)};
const dot=t=>`<span class="tst">${t?`<i style="left:${10+t[0]*80}%;top:${12+t[1]*76}%;background:${col(t)}"></i>`:''}</span>`;

/* ---- pages ---- */
const step=(l,v,u,k,sub='')=>`<div class="row"><span>${l}${sub?`<small>${sub}</small>`:''}</span><div class="st"><button class="rnd r" data-k="${k}" data-v="-1" aria-label="${l}, less">${I.minus}</button><b>${v}<small>${u}</small></b><button class="rnd r" data-k="${k}" data-v="1" aria-label="${l}, more">${I.plus}</button></div></div>`;
const tb=(t,right='<span class="rnd"></span>')=>`<div class="tb"><button class="rnd r" data-a="back" aria-label="Back">${I.back}</button><h1>${t}</h1>${right}</div>`;
const wide=()=>$('#phone').clientWidth;
const P={
 recipes(){return tb('Recipes',`<button class="rnd r" data-a="ask:add" aria-label="Add a recipe">${I.plus}</button>`)+S.R.map(r=>`<button class="li ${r.id===S.cur?'':'dim'}" data-a="recipe:${r.id}"><span class="t"><b style="padding:0 ${r.id===S.cur?98:0}px 0 0">${esc(r.name)}</b><small>${g(r.dose)} g in, ${total(r)} g water, ${r.temp} °C, ${mmss(r.end)}</small><small class="one">${esc(r.desc||'')}</small>${r.id===S.cur?`<span class="use">${I.tk}In use</span>`:''}</span>${thumb(r,null,wide(),104)}</button>`).join('')},
 brews(){const b=brews();return tb('Brews')+(b.length?b.map(x=>`<button class="li" data-a="brew:${x.id}"><span class="t"><b>${esc(x.name)}</b><span class="num">${mmss(x.time)}</span><small>${dot(x.taste)}<span>${whenOf(x)}, ${words(x.taste).toLowerCase()}</span></small></span>${thumb(x.plan,x.log,wide(),104)}</button>`).join(''):`<div class="empty"><b>No brews yet</b><p class="cap">Every brew you finish is kept here, with its curve and your taste notes.</p></div>`)},
 brew(){const x=S.B.find(b=>b.id===S.pg.id),o=S.B.find(b=>b.id===S.cmp),i=S.ser==='w'?1:2,u=S.ser==='w'?'g':'g/s',avg=b=>S.ser==='w'?b.water.toFixed(0):(b.log.filter(q=>q[2]>1).reduce((a,q,_,l)=>a+q[2]/l.length,0)).toFixed(1);
  const w=wide(),h=250,E=Math.max(x.log.at(-1)[0],o?.log.at(-1)[0]||0,x.plan.end),X=t=>t/E*w,M=S.ser==='w'?Math.max(x.water,o?.water||0)*1.05:FM*.9,Y=v=>h-Math.min(v,M)/M*(h-8),d=line(x.log,X,Y,i),c=S.ser==='w'?'w':'f',oth=brews().filter(b=>b!==x);
  const tg=S.ser==='w'?`<path class="tg" style="stroke:var(--w)" d="${line(planPts(x.plan),X,Y,1)}"/>`:'';
  return tb(whenOf(x),`<button class="rnd r" data-a="ask:del" aria-label="Delete brew">${I.bin}</button>`)+`<div class="ttl"><div><h2>${esc(x.name)}</h2><p class="cap">${g(x.dose)} g in, ${x.water.toFixed(0)} g water, ${mmss(x.time)}</p><p class="cap">${short(x)?'Ended early':vsPlan(x)}</p></div></div><div class="rd"><div><div class="k" style="--s:var(--${c})">This brew</div><div class="num">${avg(x)}<u>${u}</u></div></div>${o?`<div><div class="k" style="--s:var(--gh)">${whenOf(o)}</div><div class="num" style="color:var(--mut)">${avg(o)}<u>${u}</u></div></div>`:''}</div>
  <div class="ch" style="height:${h}px;border-bottom:1px solid var(--line)"><svg class="pl" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="${S.ser==='w'?'Water over time with the recipe as dots':'Flow over time'}">${S.ser==='w'?`<path class="a" d="${d}L${X(x.log.at(-1)[0])} ${h}L0 ${h}Z"/>`:''}${tg}${o?`<path class="g" d="${line(o.log,X,Y,i)}"/>`:''}<path class="${c}" d="${d}"/></svg></div>
  <div class="seg" role="group" aria-label="Value"><button data-a="ser:w" aria-pressed="${S.ser==='w'}">Water</button><button data-a="ser:f" aria-pressed="${S.ser==='f'}">Flow</button></div>
  ${oth.length?`<h3 class="h3">Compare with</h3><div class="chips" style="margin-top:4px">${oth.map(b=>`<button class="r" data-a="cmp:${b.id}" aria-pressed="${S.cmp===b.id}" style="min-height:56px;padding:6px 24px">${whenOf(b)}<small>${mmss(b.time)}, ${words(b.taste).toLowerCase()}</small></button>`).join('')}</div>`:''}
  <div class="ta">${dot(x.taste)}<div><b>${words(x.taste)}</b><span>Grind ${esc(x.grind||'not noted')}, ${g(x.dose)} g in${x.note?'<br><i class="pre">'+esc(x.note)+'</i>':''}</span></div></div><div class="two"><button class="b r" data-a="rate">${x.taste?'Edit taste':'Rate it'}</button><button class="b go" data-a="copy">Copy for Claude</button></div>`},
 recipe(){const d=S.d,i=S.sel=Math.min(S.sel,d.pours.length-1),p=d.pours[i],dirty=isDirty();return tb('Recipe',`<button class="rnd r" data-a="rmenu" aria-label="More">${I.more}</button>`)+`<div class="ttl"><div><h2>${esc(d.name)}</h2><p class="cap pre">${esc(d.desc||'No description')}</p></div>${d.id===S.cur?`<span class="use">${I.tk}In use</span>`:''}</div><div class="ch" id="edc"></div>
  <div class="chips">${d.pours.map((q,k)=>`<button class="r" data-a="sel:${k}" aria-pressed="${k===i}">${esc(q.n)}</button>`).join('')}${d.pours.length<8?`<button class="r add" data-a="addp" aria-label="Add a pour">${I.plus}</button>`:''}</div>
  ${step('Pour to',p.to,'g','to',`${p.to-(i?d.pours[i-1].to:0)} g in this pour`)}${step('Target flow',g(p.flow),'g/s','flow',`Takes about ${Math.round(p.dur)} s`)}${i?step('Start at',mmss(p.at,'<small>s</small>'),'','at'):''}${d.pours.length>1?`<button class="row" data-a="rmp"><span>Remove this pour</span>${I.bin}</button>`:''}
  <h3 class="h3">Whole recipe</h3><div class="row drp"><span>Dripper<small>${LIFT(d)?'The brew time ends when you lift it':'The brew time ends when you tap Finish'}</small></span><div class="seg" role="group" aria-label="Dripper">${[...DRIP,DRIP.includes(d.dripper)||!d.dripper?'':d.dripper].map(k=>`<button data-a="drip:${esc(k)}" aria-pressed="${(d.dripper||'')===k}">${esc(k)||'Other'}</button>`).join('')}</div></div>${step('Coffee',g(d.dose),'g','dose','Water scales along')}${step('Ratio','1:'+(total(d)/d.dose).toFixed(1),'','ratio',total(d)+' g water')}${step('Water temperature',d.temp,'°C','temp')}${step('Finished at',mmss(d.end),'','end')}<button class="row" data-a="names"><span>Name, description, grind</span><i>Grind ${esc(d.grind||'–')}</i></button>
  <div class="bar">${dirty?`<div class="two"><button class="b r" data-a="savenew">Save as new</button><button class="b go" data-a="save">Save</button></div>`:d.id===S.cur?`<button class="b go" data-a="home">Brew this</button>`:`<button class="b go" data-a="use">Use this recipe</button>`}</div>`}};
const isDirty=()=>{const{base,...d}=S.d,o=S.R.find(r=>r.id===d.id);return !o||JSON.stringify(d)!==JSON.stringify(o)};
const base=()=>sync(S.d).base={dose:S.d.dose,to:S.d.pours.map(p=>p.to)};
function edc(){const el=$('#edc');if(!el)return;const d=S.d,w=el.clientWidth,h=el.clientHeight,M=total(d)*1.04,X=t=>t/d.end*w,Y=v=>h-v/M*(h-52),l=line(planPts(d),X,Y,1);
 let sv=el.querySelector('svg');if(!sv||el.children.length!==d.pours.length+1){el.innerHTML='<svg class="pl" aria-hidden="true"></svg>'+d.pours.map((p,i)=>`<button class="hdl" data-hd="${i}" aria-label="${esc(p.n)}, drag to change the water"><span></span></button>`).join('');sv=el.firstChild}
 sv.setAttribute('viewBox',`0 0 ${w} ${h}`);sv.innerHTML=`<path class="a" d="${l}L${w} ${h}L0 ${h}Z"/><line class="base" x1="0" x2="${w}" y1="${h-.5}" y2="${h-.5}"/><path class="w" d="${l}"/>`;
 d.pours.forEach((p,i)=>{const e=el.children[i+1];e.style.left=clamp(X(p.at+p.dur),24,w-24)+'px';e.style.top=Y(p.to)+'px';e.setAttribute('aria-pressed',i===S.sel);e.firstChild.textContent=p.to})}
function edit(k,v){const d=S.d,i=S.sel,p=d.pours[i],a=d.pours[i-1],n=d.pours[i+1];
 if(k==='to')p.to=clamp(p.to+v*5,(a?.to||0)+5,n?n.to-5:1500);if(k==='at')p.at=Math.round(clamp(p.at+v*5,Math.ceil(a.at+a.dur),Math.floor((n?n.at:d.end-5)-p.dur)));if(k==='flow')p.flow=clamp(p.flow+v*.5,1,12);if(k==='temp')d.temp=clamp(d.temp+v,75,100);if(k==='end')d.end=clamp(d.end+v*5,Math.ceil(d.pours.at(-1).at+d.pours.at(-1).dur)+5,900);
 if(k==='to'||k==='flow')base();if(k==='dose'||k==='ratio'){const o=d.base,t=o.to.at(-1);if(k==='dose')d.dose=clamp(+(d.dose+v*.5).toFixed(1),5,60);else{d.rt=clamp(+((d.rt||total(d)/d.dose)+v*.5).toFixed(1),8,25)}const want=k==='ratio'?d.rt*d.dose:t/o.dose*d.dose;d.pours.forEach((q,j)=>q.to=Math.round(o.to[j]/t*want));if(k==='ratio')base();delete d.rt;sync(d)}page()}
function page(){const e=$('#pg'),top=e.scrollTop,same=e._k===S.pg?.k+(S.pg?.id||'');e.hidden=!S.pg;$('#stage').inert=!!S.pg||!!S.sheet;if(!S.pg){e._k='';return}const cs=$('.chips')?.scrollLeft;e.innerHTML=P[S.pg.k]();e._k=S.pg.k+(S.pg.id||'');e.scrollTop=same?top:0;if(same&&cs&&$('.chips'))$('.chips').scrollLeft=cs;edc()}
const go=(k,id)=>{S.pg=k?{k,id}:null;if(!k&&S.mode==='idle')slides();page();stage()};

/* ---- sheets ---- */
const cur=()=>S.B.find(b=>b.id===(S.pg?.k==='brew'?S.pg.id:S.last));
const sw=(k,l,s)=>`<button class="row" role="switch" aria-checked="${S.opt[k]}" data-a="opt:${k}"><span>${l}<small>${s}</small></span><span class="sw"></span></button>`;
const SH={
 more:()=>['Scale and settings',`<div class="row"><span>Bookoo Themis Ultra<small>${S.scale==='on'?'Connected, battery '+(Scale.reading?.battery??'–')+' %':S.scale==='lost'?'Lost, trying again':'Not connected'}</small></span>${S.scale==='on'||S.scale==='lost'?'<button class="b r" style="width:auto;min-height:44px;margin:0;font-size:15px" data-a="unlink">Disconnect</button>':''}</div>${sw('focus','Large numbers while pouring','No graph, only what you need right now')}${sw('auto','Start with the first drop','Otherwise the clock starts when you tap Start')}${sw('sound','Sound cues','A tone when a pour starts and when it ends')}<button class="row" data-a="ask:data"><span>Back up and restore<small>${since()}</small></span></button><button class="row" data-a="ask:info"><span>Connection details<small>For finding problems with the scale</small></span></button>`],
 last(){const l=lastOf(S.cur);return['Last time',l?`<div class="ta" style="border:0;margin:0 0 8px;padding:4px 0 0">${dot(l.taste)}<div><b>${words(l.taste)}</b><span>${whenOf(l)}${l.note?'<br>'+esc(l.note):''}</span></div></div><div class="row"><span>Grind</span><i>${esc(l.grind||'–')}</i></div><div class="row"><span>Coffee in</span><i>${g(l.dose)} g</i></div><div class="row"><span>Time</span><i>${mmss(l.time)}</i></div><button class="b r" data-a="brew:${l.id}">Open this brew</button>`:`<p class="cap">No brew with this recipe yet.</p>`]},
 rate(){const x=cur(),t=S.tt;return['How did it taste?',`<button id="pad" aria-label="Taste map. Left sour, right bitter, top strong, bottom weak. Use the arrow keys."><em></em><span style="left:16px;top:calc(50% - 11px)">Sour</span><span style="right:16px;top:calc(50% - 11px)">Bitter</span><span style="left:0;right:0;top:10px">Strong</span><span style="left:0;right:0;bottom:10px">Weak</span><i ${t?`style="left:${t[0]*100}%;top:${t[1]*100}%;background:${col(t)}"`:'hidden'}></i></button><p class="vd" id="vd">${t?words(t):'Tap where it fits'}</p><label class="nt"><span>Grind</span><input id="t-g" value="${esc(x.grind||'')}" placeholder="Clicks" inputmode="decimal" autocomplete="off"></label><label class="nt"><span>Coffee in</span><input id="t-d" value="${g(x.dose)}" inputmode="decimal" autocomplete="off"></label><div class="nt"><span>Time</span><div class="st" style="margin-left:auto;display:flex;align-items:center"><button class="rnd r" data-a="tm:-5" aria-label="5 seconds less">${I.minus}</button><span class="num" id="t-t" role="status" style="min-width:76px;text-align:center">${mmss(S.tm)}</span><button class="rnd r" data-a="tm:5" aria-label="5 seconds more">${I.plus}</button></div></div><label class="nt tx"><span>Notes</span><textarea id="t-n" rows="2" maxlength="2000" placeholder="Optional">${esc(x.note||'')}</textarea></label><button class="b go" data-a="taste">Save</button>`]},
 time(){const x=cur(),lf=LIFT(x.plan),row=(t,l)=>`<button class="when" data-a="when:${t}" aria-pressed="${mmss(S.tm)===mmss(t)}"><b class="num">${mmss(t)}</b><span>${l}</span><i>${mmss(S.tm)===mmss(t)?I.tick:''}</i></button>`,A2=[x.lift!=null?row(x.lift,lf?'When you lifted the dripper':'When you lifted the dripper or Melodrip'):'',row(x.tap,'When you tapped Finish')];return['When was it done?',`${(lf?A2:A2.reverse()).join('')}<div class="nt own"><span>Set it yourself</span><div style="margin-left:auto;display:flex;align-items:center"><button class="rnd r" data-a="tm:-1" aria-label="1 second less">${I.minus}</button><span class="num" id="t-t" role="status" style="min-width:76px;text-align:center;font-size:20px">${mmss(S.tm)}</span><button class="rnd r" data-a="tm:1" aria-label="1 second more">${I.plus}</button></div></div><button class="b go" data-a="timed">Save</button>`]},
 names(){const d=S.d;return['Name and notes',`<label class="nt" style="border:0"><span>Name</span><input id="n-n" value="${esc(d.name)}" autocomplete="off"></label><label class="nt"><span>Grind</span><input id="n-g" value="${esc(d.grind||'')}" placeholder="Clicks" autocomplete="off"></label><label class="nt tx"><span>Description</span><textarea id="n-d" rows="3" maxlength="2000" placeholder="Optional">${esc(d.desc||'')}</textarea></label><button class="b go" data-a="named">Done</button>`]},
 rmenu:()=>['Recipe',`<button class="b r" data-a="copyr">Copy for Claude</button><button class="b r" data-a="dup">Duplicate</button>${S.R.length>1&&S.R.some(r=>r.id===S.d.id)?`<button class="b r" data-a="ask:delr">Delete</button>`:''}`],
 info(){const i=Scale.info;return['Connection details',`<p class="raw" id="raw">${esc(details())}</p><button class="b r" data-a="copyinfo">Copy</button>`]},
 data:()=>['Back up and restore',`<p class="cap">${since()}</p><button class="b go" data-a="backup">Back up to a file</button><p class="cap" style="margin-top:10px">${many(S.R.length,'recipe')} and ${many(S.B.length,'brew')} in one file. Save it to Files, for example in iCloud Drive.</p><button class="b r" data-a="openb">Open a backup file</button><p class="cap bad" id="ie" role="alert"></p><button class="row" data-a="ask:text"><span>Use text instead<small>If files don’t work in this browser</small></span></button>`],
 text:()=>['Back up as text',`<p class="cap">Copy everything and paste it into Notes. To restore, paste it here.</p><button class="b r" data-a="backupt">Copy everything</button><textarea id="rs" aria-label="Paste a backup" placeholder="Paste a backup"></textarea><p class="cap bad" id="ie" role="alert"></p><button class="b go" data-a="restore">Restore</button>`],
 over(){const n=S.in,m=missing(n),c=m.R.length+m.B.length;return['Restore this backup?',`<p class="cap">It has ${many(n.R.length,'recipe')} and ${many(n.B.length,'brew')}${n.ts?`, saved ${whenOf({ts:n.ts}).replace(/^(To|Yes)/,q=>q.toLowerCase())}`:''}.</p>${c?`<button class="b go" data-a="merge">Add what’s missing</button><p class="cap" style="margin-top:10px">Adds ${[m.R.length&&many(m.R.length,'recipe'),m.B.length&&many(m.B.length,'brew')].filter(Boolean).join(' and ')}. Everything on this phone stays.</p>`:`<p class="cap" style="margin-top:10px">Everything in it is already on this phone.</p>`}<button class="b red" data-a="overwrite">Replace everything</button><p class="cap" style="margin-top:10px">Removes the ${many(S.R.length,'recipe')} and ${many(S.B.length,'brew')} on this phone first.</p>`]},
 del:()=>['Delete this brew?',`<p class="cap">Its curve and your notes are gone for good.</p><button class="b red" data-a="del">Delete brew</button><button class="b r" data-a="shut">Keep it</button>`],
 add:()=>['Add a recipe',`<p class="cap">Ask Claude for a recipe as JSON, then open the file or paste the text.</p><button class="b r" data-a="pick">Choose a JSON file</button><textarea id="ij" aria-label="Paste a recipe" placeholder="Or paste it here" autocapitalize="off" autocorrect="off" spellcheck="false"></textarea><p class="cap bad" id="ie" role="alert"></p><button class="b go" data-a="import">Import</button><button class="b r" data-a="new">Start from scratch</button>`],
 inc(){const L=S.inc,o=L.filter(x=>twin(x.r)),one=L.length===1;return[one?'Add this recipe?':`Add ${L.length} recipes?`,L.map(({r,n})=>`<div class="inc"><b>${esc(r.name)}</b>${r.desc?`<p>${esc(r.desc)}</p>`:''}<p>${g(r.dose)} g in, ${total(r)} g water, ${r.temp} °C, ${mmss(r.end)}${r.grind?', grind '+esc(r.grind):''}${r.dripper?', '+esc(r.dripper):''}</p><ul>${r.pours.map(p=>`<li><span>${esc(p.n)}</span><i>${mmss(p.at)}</i><i>to ${p.to} g</i><i>${g(p.flow)} g/s</i></li>`).join('')}</ul>${n.length?`<p class="chg">Changed to fit: ${esc(n.join('. '))}.</p>`:''}</div>`).join('')+(o.length?`<p class="cap" style="margin-top:16px">${one?'You already have a recipe with this name.':`You already have ${o.length} of these names.`}</p><button class="b go" data-a="incadd:1">Replace ${o.length===1?'the old one':'the old ones'}</button><button class="b r" data-a="incadd:0">Keep both</button>`:`<button class="b go" data-a="incadd:0">${one?'Add recipe':'Add all'}</button>`)]},
 delr:()=>['Delete this recipe?',`<p class="cap">Brews you made with it stay in Brews.</p><button class="b red" data-a="delr">Delete recipe</button><button class="b r" data-a="shut">Keep it</button>`],
 leave:()=>['Save your changes?',`<p class="cap">You changed ${esc(S.d.name)}.</p><button class="b go" data-a="save">Save</button><button class="b r" data-a="drop">Discard changes</button>`]};
let opener=null;
function sheet(k){if(k&&!S.sheet)opener=document.activeElement;S.sheet=k;const e=$('#sheet');e.hidden=$('#scrim').hidden=!k;$('#stage').inert=!!k||!!S.pg;$('#pg').inert=!!k;if(!k){opener?.isConnected&&opener.focus({preventScroll:true});return}const[t,h]=SH[k]();e.innerHTML=`<header><button class="rnd r" data-a="shut" aria-label="Close">${I.x}</button><h2 id="sht">${t}</h2></header>${h}`;e.querySelectorAll('.tx textarea').forEach(grow);e.querySelector('button').focus({preventScroll:true})}
let tt;const toast=(t,b)=>{clearTimeout(tt);$('#toast').innerHTML=`<div><span>${t}</span>${(b||[]).map(q=>`<button data-a="${q[1]}">${q[0]}</button>`).join('')}</div>`;tt=setTimeout(()=>$('#toast').innerHTML='',b?6000:2600)};
let ac;const beep=(f,n=1)=>{if(!S.opt.sound)return;try{ac??=new AudioContext();for(let i=0;i<n;i++){const o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime+i*.16;o.frequency.value=f;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.18,t+.01);v.gain.exponentialRampToValueAtTime(.001,t+.14);o.connect(v).connect(ac.destination);o.start(t);o.stop(t+.15)}}catch{}};

/* ---- actions ---- */
const details=()=>{const i=Scale.info,r=Scale.reading;return`State: ${Scale.state}\nScale: ${i.name||'–'}\nFirmware: ${i.firmware||'–'}\nWeight: ${r?r.w+' g':'–'}\nPackets: ${i.packets} good, ${i.bad} bad\nLost: ${i.lost} times\nLast packet: ${i.last||'–'}\nLast error: ${i.error||'none'}\nScreen stays on: ${lockState}`};
const copy=(t,ok)=>{const p=navigator.clipboard?.writeText(t)||Promise.reject();p.then(()=>toast(ok),()=>{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();let d=false;try{d=document.execCommand('copy')}catch{}a.remove();toast(d?ok:'Copying isn’t allowed here')})};
/* the screen has to stay on: the standard way first, then Bluefy's own */
let lock=null,lockState='not asked yet';
const awake=async on=>{Scale.keepAwake=on;const B=navigator.bluetooth?.setScreenDimEnabled;if(!on){lock?.release?.().catch(()=>{});lock=null;return}
 if(B)try{B.call(navigator.bluetooth,true);lockState='asked Bluefy'}catch{lockState='Bluefy refused'}
 if(navigator.wakeLock&&!lock)try{lock=await navigator.wakeLock.request('screen');lockState='yes';lock.addEventListener('release',()=>lock=null)}catch{if(!B)lockState='refused'}else if(!B&&!navigator.wakeLock)lockState='not possible in this browser'};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&(S.mode==='brew'||S.mode==='armed'))awake(true)});
function arm(){Scale.tare();S.b={t:0,w:0,m:0,hit:-1,log:[],flag:''};S.arm=new Brew.Arm(Date.now(),S.opt.auto);S.mode='armed';S.pg=S.sheet=null;page();$('#live').innerHTML='';awake(true);stage()}
function begin(t0){S.b=new Brew.Run(t0,S.arm.zero);S.zero=S.arm.zero;S.mode='brew'}
/* Only a tap ends a brew. A lift after the last pour is just noted; whether it counts as the end depends on the dripper. */
const liftOf=b=>b.up!=null&&b.runAt!=null&&b.up>=b.runAt?(b.up-b.t0)/1000:null;
function finish(){const b=S.b,r=rec(),t=b.t,l=liftOf(b),lift=l!=null&&t-l>=3?l:null;S.keep=b;if(b.log.length<2)b.log.push([0,0,0],[+Math.max(t,.5).toFixed(2),+b.w.toFixed(1),0]);
 const o={id:'n'+Date.now(),rid:r.id,name:r.name,ts:Date.now(),log:[...b.log],tap:t,lift,time:lift!=null&&LIFT(r)?lift:t,water:b.w,dose:S.dose||r.dose,grind:lastOf(r.id)?.grind||r.grind,taste:null,note:'',plan:structuredClone(r)};if(o.log.length<2)o.log=b.log.slice(0,2);
 S.B.unshift(o);S.last=o.id;S.mode='done';awake(false);save();beep(520,2);stage()}
const reset=()=>{S.mode='idle';S.dose=null;S.b=null;S.arm=null;S.last=null};
/* every weight the scale sends comes in here */
const idle=new Brew.Track;
Scale.onreading=({w,at})=>{S.gross=w;
 if(S.mode==='idle'){const x=idle.add(at,w)-S.zero;if(idle.still&&x>rec().dose*.6&&x<rec().dose*1.5&&x<65)S.dose=+x.toFixed(1)}
 else if(S.mode==='armed'){const t0=S.arm.add(at,w);if(t0!=null){begin(t0);S.b.add(at,w)}}
 else if(S.mode==='brew'){const b=S.b,r=rec(),before=phase(r,b),ph=(b.add(at,w),phase(r,b));if(ph.k==='run')b.runAt??=at;
  if(ph.k!==before.k||ph.i!==before.i)ph.k==='pour'?beep(880,2):beep(520);
  const T=ph.k==='pour'&&!b.d?ph.p.flow:0,off=T&&ph.left>Math.max(8,T*1.5)?(b.m>T*1.25?'Too fast':b.m<T*.75&&b.m>.3?'Too slow':''):'';if(off!==b.of){b.of=off;b.since=at}b.flag=off&&at-b.since>800?off:off?b.flag:'';
  if(b.t>r.end+900&&!b.slept){b.slept=true;awake(false)}}
};
Scale.onstate=st=>{S.scale=st;if(st==='lost'&&S.b)S.b.lostAt=S.b.log.length;idle.clear();if(!S.pg)stage()};S.scale=Scale.state;
const bad=t=>{const e=$('#ie');if(e)e.textContent=t};
const many=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
const since=()=>{const n=S.B.filter(b=>b.ts>kept).length;return kept?`Last backup: ${whenOf({ts:kept})}${n?`, ${many(n,'new brew')} since`:''}`:'Not backed up yet. Everything is only on this phone.'};
/* what a backup has and the phone doesn't; a recipe that was changed since comes in as a second one, nothing is overwritten */
const missing=d=>({R:d.R.filter(r=>!S.R.some(q=>same(q,r))),B:d.B.filter(b=>!S.B.some(q=>q.id===b.id))});
const fresh=(r,i=0)=>{if(S.R.some(q=>q.id===r.id))r.id='r'+Date.now()+i;if(twin(r)){let k=2;const b=r.name.slice(0,74);while(twin({name:b+' '+k}))k++;r.name=b+' '+k}S.R.push(r)};
const saved=()=>{kept=Date.now();try{localStorage.setItem(OLD,kept)}catch{}if(S.sheet==='data')sheet('data');toast('Backup saved')};
/* share sheet first, because that is how an iPhone saves to Files; a download where there is none */
async function backup(){const d=new Date,p=n=>String(n).padStart(2,'0'),name=`pourover-${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}.json`,f=new File([JSON.stringify({...pack(),ts:+d})],name,{type:'application/json'});
 let can=false;try{can=!!navigator.canShare?.({files:[f]})}catch{}
 if(can)try{await navigator.share({files:[f]});return saved()}catch(e){if(e?.name==='AbortError')return;return bad('Sharing didn’t work here. Use text instead.')}
 if(!('download'in document.createElement('a'))||/iPhone|iPad/.test(navigator.userAgent))return bad('This browser can’t save files. Use text instead.');
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);saved()}
function open(t){let d=null;try{const j=readJ(t);d=j.app==='pourover'||j.B?unpack(j):null;if(d)d.ts=num(j.ts,0,0,1e14)}catch{}if(!d)return bad('That isn’t a complete backup.');S.in=d;sheet('over')}
const file=(max,big,then)=>{bad('');const f=S.file=document.createElement('input');f.type='file';f.accept='.json,.txt,application/json,text/plain';f.onchange=()=>{const x=f.files[0];if(!x)return;if(x.size>max)return bad(big);x.text().then(then,()=>bad('That file can’t be opened.'))};f.click()};
function take(t){let d;try{d=readJ(t)}catch{return bad('That isn’t complete JSON. Copy it again, from the first { to the last }.')}
 const L=(Array.isArray(d)?d:Array.isArray(d.R)?d.R:Array.isArray(d.recipes)?d.recipes:[d]).map(check);if(!L.length)return bad('There is no recipe in it.');const e=L.find(x=>x.err);if(e)return bad(e.err);const N=L.filter(x=>!S.R.some(q=>same(q,x.r)));if(!N.length)return bad(L.length===1?'You already have this recipe.':'You already have all of these.');S.inc=N;sheet('inc')}
const A={
 view(){S.opt.focus=!S.opt.focus;stage();$('#vw').focus({preventScroll:true})},recipes:()=>go('recipes'),brews:()=>go('brews'),more:()=>sheet('more'),last:()=>sheet('last'),shut:()=>sheet(null),
 back(){if(S.pg.k==='recipe'&&isDirty())return sheet('leave');go({recipe:'recipes',brew:'brews'}[S.pg.k]||null)},home:()=>go(null),
 tare(){const was=S.gross;Scale.tare();S.zero=0;idle.clear();setTimeout(()=>{if(S.mode==='idle'&&Math.abs(S.gross)>1&&Math.abs(S.gross-was)<1)S.zero=S.gross},1200)},find(){Scale.connect()},unlink(){Scale.disconnect();S.zero=0;sheet(null);stage()},link(){copy(location.href,'Address copied, open it in Bluefy')},start:arm,cancel(){S.zero=S.arm?.zero||0;S.mode='idle';S.b=S.arm=null;awake(false);slides();stage()},
 finish(){const run=phase(rec(),S.b).k==='run';finish();toast(run?'Brew ended':'Brew ended early',[['Carry on','undo']])},time(){$('#toast').innerHTML='';S.tm=cur().time;sheet('time')},when(t){S.tm=+t;sheet('time')},timed(){cur().time=S.tm;sheet(null);save();stage()},tm(v){S.tm=clamp(Math.round(S.tm)+ +v,5,7200);if(S.sheet==='time'){sheet('time');document.querySelector(`#sheet [data-a="tm:${v}"]`).focus({preventScroll:true})}else $('#t-t').textContent=mmss(S.tm)},undo(){if(S.mode!=='done'||!S.keep)return;S.B.shift();S.b=S.keep;S.mode='brew';S.last=null;awake(true);save();$('#toast').innerHTML='';stage()},
 close(){$('#toast').innerHTML='';reset();slides();stage()},
 rate(){$('#toast').innerHTML='';S.tt=cur().taste;S.tm=cur().time;sheet('rate')},taste(){const x=cur();x.taste=S.tt;x.time=S.tm;x.grind=$('#t-g').value.trim();x.dose=parseFloat($('#t-d').value.replace(',','.'))||x.dose;x.note=$('#t-n').value.trim();sheet(null);page();stage();toast('Saved in Brews')},
 brew(id){S.cmp=null;S.ser='w';sheet(null);go('brew',id)},ser(k){S.ser=k;page()},cmp(id){S.cmp=S.cmp===id?null:id;page()},
 del(){const id=S.pg.id;S.B=S.B.filter(b=>b.id!==id);sheet(null);if(S.last===id)reset();go('brews')},
 copy(){const x=cur(),txt=JSON.stringify({recipe:x.name,coffee_g:x.dose,temp_c:x.plan.temp,water_g:Math.round(x.water),time:mmss(x.time),grind:x.grind,taste:words(x.taste),notes:x.note,plan:x.plan.pours,log_t_g_gps:x.log.filter((_,i)=>i%4===0)});copy(txt,'Copied, paste it into Claude')},
 pick(){file(5e5,'That file is too large for a recipe.',take)},import(){const t=$('#ij').value;t.trim()?take(t):bad('Paste a recipe first.')},
 incadd(rep){const L=S.inc;let x;L.forEach(({r},i)=>{const t=rep==='1'&&twin(r);if(t){r.id=t.id;S.R[S.R.indexOf(t)]=r}else fresh(r,i);x=r});delete S.inc;sheet(null);if(S.mode==='idle')S.dose=null;save();if(L.length===1){A.recipe(x.id);toast('Recipe added')}else{go('recipes');toast(L.length+' recipes added')}},
 copyr(){const{name,desc,dripper,dose,temp,grind,end,pours,id}=S.d;sheet(null);copy(JSON.stringify({id,name,desc,dripper,dose,temp,grind,end,pours:pours.map(({n,at,flow,to})=>({n,at,flow,to}))},null,2),'Copied, paste it into Claude')},
 copyinfo(){copy(details(),'Copied')},backup,backupt(){copy(JSON.stringify({...pack(),ts:Date.now()}),'Copied, paste it into Notes')},openb(){file(2e7,'That file is too large for a backup.',open)},restore(){open($('#rs').value)},merge(){const m=missing(S.in);m.R.forEach((r,i)=>{const o=r.id;fresh(r,i);if(r.id!==o)m.B.forEach(b=>{if(b.rid===o&&b.name===b.plan.name&&same(b.plan,{...r,name:b.plan.name}))b.rid=r.id})});S.B=[...S.B,...m.B].sort((a,b)=>b.ts-a.ts);delete S.in;sheet(null);save();slides();stage();toast('Restored')},overwrite(){const{ts,...d}=S.in;Object.assign(S,d);delete S.in;reset();sheet(null);save();slides();stage();toast('Restored')},
 recipe(id){S.d=structuredClone(S.R.find(r=>r.id===id));base();S.sel=0;go('recipe',id)},rmenu:()=>sheet('rmenu'),names:()=>sheet('names'),ask:k=>sheet(k),
 sel(i){S.sel=+i;page()},drip(k){S.d.dripper=k;page();$(`[data-a="drip:${k}"]`).focus({preventScroll:true})},opt(k){S.opt[k]=!S.opt[k];if(k==='sound')beep(880);const e=document.querySelector(`[data-a="opt:${k}"]`);e.setAttribute('aria-checked',S.opt[k])},
 named(){const d=S.d;d.name=$('#n-n').value.trim()||d.name;d.desc=$('#n-d').value.trim();d.grind=$('#n-g').value.trim();sheet(null);page()},
 addp(){const d=S.d,l=d.pours.at(-1);d.pours.push({n:'Pour '+(d.pours.length+1),at:Math.ceil(l.at+l.dur)+20,flow:5,to:l.to+50});d.end+=35;S.sel=d.pours.length-1;base();page();const c=$('.chips');c.scrollLeft=c.scrollWidth},rmp(){const d=S.d;d.pours.splice(S.sel,1);d.pours[0].at=0;S.sel=Math.max(0,S.sel-1);base();page()},
 new(){sheet(null);S.d=mk('r'+Date.now(),'New recipe','',15,95,'',180,[['Bloom',0,5,45],['Main pour',45,6,250]]);base();S.sel=0;go('recipe',S.d.id)},dup(){S.d.id='r'+Date.now();S.d.name+=' copy';sheet(null);S.pg.id=S.d.id;page()},
 save(){const{base:_,...d}=S.d,i=S.R.findIndex(r=>r.id===d.id);i<0?S.R.push(d):S.R[i]=d;S.d=structuredClone(d);base();const lv=S.sheet==='leave';sheet(null);lv?go('recipes'):page();toast('Recipe saved')},savenew(){const o=S.R.find(r=>r.id===S.d.id);S.d.id='r'+Date.now();if(o&&o.name===S.d.name)S.d.name+=' v2';S.pg.id=S.d.id;A.save()},drop(){sheet(null);go('recipes')},
 delr(){S.R=S.R.filter(r=>r.id!==S.d.id);if(S.cur===S.d.id)S.cur=S.R[0].id;sheet(null);go('recipes')},use(){S.cur=S.d.id;if(S.mode==='done')reset();go(null)}};
$('#phone').addEventListener('click',e=>{const s=e.target.closest('[data-k]');if(s)return edit(s.dataset.k,+s.dataset.v),document.querySelector(`[data-k=${s.dataset.k}][data-v="${s.dataset.v}"]`)?.focus({preventScroll:true});const b=e.target.closest('[data-a]');if(b&&!b.disabled){const[k,...v]=b.dataset.a.split(':');A[k](v.join(':'));save()}});
/* long text: the field grows with what you write */
const grow=e=>{e.style.height='auto';e.style.height=e.scrollHeight+'px'};
$('#sheet').addEventListener('input',e=>{if(e.target.matches('.tx textarea'))grow(e.target)});
$('#scrim').onclick=()=>sheet(null);addEventListener('keydown',e=>{if(e.key==='Escape'&&S.sheet)sheet(null);if(e.key==='Tab'&&S.sheet){const f=[...$('#sheet').querySelectorAll('button,input,textarea')],i=f.indexOf(document.activeElement);if(e.shiftKey?i<=0:i===f.length-1){e.preventDefault();f.at(e.shiftKey?-1:0).focus()}}
 if(document.activeElement?.id==='pad'&&/^Arrow/.test(e.key)){e.preventDefault();const t=S.tt||[.5,.5],d={ArrowLeft:[-.05,0],ArrowRight:[.05,0],ArrowUp:[0,-.05],ArrowDown:[0,.05]}[e.key];put(t[0]+d[0],t[1]+d[1])}});
const put=(x,y)=>{S.tt=[clamp(x,.07,.93),clamp(y,.1,.9)];const i=$('#pad i');i.hidden=false;i.style.cssText=`left:${S.tt[0]*100}%;top:${S.tt[1]*100}%;background:${col(S.tt)}`;$('#vd').textContent=words(S.tt)};
let drag=null;
$('#phone').addEventListener('pointerdown',e=>{const h=e.target.closest('.hdl');if(e.target.closest('#pad')){drag={pad:1};mv(e)}else if(h){drag={i:+h.dataset.hd,y:e.clientY,v:S.d.pours[+h.dataset.hd].to,h:$('#edc').clientHeight-52,m:total(S.d)*1.04};S.sel=drag.i;edc()}});
const mv=e=>{if(!drag)return;if(drag.pad){const q=$('#pad').getBoundingClientRect();put((e.clientX-q.left)/q.width,(e.clientY-q.top)/q.height)}else{const p=S.d.pours,i=drag.i;p[i].to=clamp(Math.round((drag.v+(drag.y-e.clientY)/drag.h*drag.m)/5)*5,(p[i-1]?.to||0)+5,p[i+1]?p[i+1].to-5:1500);sync(S.d);edc()}};
addEventListener('pointermove',mv);const up=()=>{if(drag&&!drag.pad){base();page()}drag=null};addEventListener('pointerup',up);addEventListener('pointercancel',up);

/* ---- the clock ---- */
const loop=()=>{if(S.mode==='brew')S.b.tick(Date.now());if(!S.pg&&S.mode!=='done')stage();requestAnimationFrame(loop)};
$('#nav').lastChild.innerHTML=I.more;
let rz;const relay=new ResizeObserver(()=>{clearTimeout(rz);rz=setTimeout(()=>{if(S.mode==='idle')slides();if(!S.sheet||S.pg)page();stage()},60)});relay.observe($('#phone'));
navigator.storage?.persist?.().catch(()=>{});
slides();stage();requestAnimationFrame(loop);
addEventListener('error',e=>{Scale.info.error='Page: '+e.message});
}
