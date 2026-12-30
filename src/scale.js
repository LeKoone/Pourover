/* The scale, and nothing else. The page only uses window.Scale, so the iPhone app can swap this file for a native one.
   Bookoo Themis Ultra, https://github.com/BooKooCode/OpenSource/blob/main/bookoo_ultra_scale/protocols.md

   Scale.state      'none' | 'search' | 'on' | 'lost' | 'failed' | 'unsupported'
   Scale.reading    {w: grams, battery: percent, at: ms}
   Scale.onreading  called for every valid packet;  Scale.onstate  called when the state changes
   Scale.connect()  must be called from a tap;  Scale.tare();  Scale.disconnect();  Scale.keepAwake = true | false */
window.Scale=(()=>{
 const uuid=n=>`0000${n}-0000-1000-8000-00805f9b34fb`,SERVICE=uuid('0ffe'),DATA=uuid('ff11'),COMMAND=uuid('ff12');
 const STALE=2000,DEAD=6000,LINK=12000;
 const wait=ms=>new Promise(r=>setTimeout(r,ms)),limit=(p,ms)=>Promise.race([p,wait(ms).then(()=>{throw new Error('No answer within '+ms/1000+' s')})]);
 let device=null,command=null,data=null,run=0,buf=[],queue=Promise.resolve(),lastPing=0,relinking=false;
 const info={name:'',packets:0,bad:0,last:'',firmware:'',error:'',lost:0};
 const api={state:navigator.bluetooth?'none':'unsupported',reading:null,onreading:null,onstate:null,keepAwake:false,info,connect,tare,disconnect,parse};
 const set=s=>{if(api.state!==s){api.state=s;api.onstate?.(s)}};
 const hex=a=>[...a].map(b=>b.toString(16).padStart(2,'0')).join(' ');

 /* one 20-byte packet: 03 0B, time, unit, sign, weight x100, sign, flow x100, battery, ..., checksum (XOR of the rest) */
 function parse(p){
  if(p.length!==20||p[0]!==3||p.slice(0,19).reduce((a,b)=>a^b,0)!==p[19])return null;
  if(p[1]===0x0c)return{firmware:p[2]<<8|p[3]};
  if(p[1]!==0x0b)return{};
  return{w:(p[6]===0x2d?-1:1)*(p[7]<<16|p[8]<<8|p[9])/100,battery:p[13]};
 }
 function receive(e){
  const v=e.target.value;if(!v)return;buf.push(...new Uint8Array(v.buffer,v.byteOffset,v.byteLength));
  while(buf.length>=20){
   if(buf[0]!==3){buf.shift();continue}
   const p=buf.slice(0,20),r=parse(p);
   if(!r){info.bad++;info.last=hex(p);buf.shift();continue}
   buf.splice(0,20);
   if(r.firmware!=null)info.firmware=String(r.firmware);
   if(r.w!=null){info.packets++;info.last=hex(p);api.reading={w:r.w,battery:r.battery,at:Date.now()};set('on');api.onreading?.(api.reading)}
  }
 }
 function send(...d){
  const p=[3,0x0a,...d];while(p.length<5)p.push(0);p.push(p.reduce((a,b)=>a^b,0));const c=command,bytes=new Uint8Array(p);if(!c)return Promise.resolve(false);
  return queue=queue.catch(()=>{}).then(async()=>{
   try{
    if(c.properties?.writeWithoutResponse&&c.writeValueWithoutResponse)await limit(c.writeValueWithoutResponse(bytes),3000);
    else if(c.writeValueWithResponse)await limit(c.writeValueWithResponse(bytes),3000);
    else await limit(c.writeValue(bytes),3000);
    return true}
   catch(e){info.error='Command '+p[2]+': '+(e?.message||e);return false}});
 }
 async function link(id){
  const alive=()=>{if(id!==run)throw new Error('cancelled')};
  const server=await limit(device.gatt.connect(),LINK);alive();
  const service=await limit(server.getPrimaryService(SERVICE),LINK);alive();
  const d=await limit(service.getCharacteristic(DATA),LINK),c=await limit(service.getCharacteristic(COMMAND),LINK);alive();
  data?.removeEventListener('characteristicvaluechanged',receive);data=d;command=c;buf=[];
  d.addEventListener('characteristicvaluechanged',receive);await limit(d.startNotifications(),LINK);alive();
  api.reading=null;send(0x0a);
 }
 async function connect(){
  if(!navigator.bluetooth)return set('unsupported');
  const id=++run;info.error='';set('search');
  try{
   const found=await navigator.bluetooth.requestDevice({filters:[{namePrefix:'BOOKOO'}],optionalServices:[SERVICE]});
   if(id!==run)return;
   if(device!==found){device?.removeEventListener('gattserverdisconnected',dropped);device=found;device.addEventListener('gattserverdisconnected',dropped)}
   info.name=found.name||'';await link(id);
   // connected only counts once the first weight has arrived
   const t=Date.now();while(!api.reading&&Date.now()-t<5000){await wait(100);if(id!==run)return}
   if(!api.reading)throw new Error('Connected, but no weight arrives');
  }catch(e){if(id!==run)return;info.error=String(e?.message||e);try{device?.gatt?.disconnect()}catch{}set('failed')}
 }
 function dropped(){if(api.state==='on'||api.state==='lost')relink()}
 async function relink(){
  if(relinking||!device)return;relinking=true;const id=run;info.lost++;command=null;set('lost');
  for(let n=0;id===run&&n<120;n++){
   try{await link(id);const t=Date.now();while(!api.reading&&Date.now()-t<4000&&id===run)await wait(100);if(api.reading)break}catch(e){info.error=String(e?.message||e)}
   await wait(Math.min(5000,500*2**n));
  }
  relinking=false;
 }
 function disconnect(){run++;command=null;api.reading=null;try{device?.gatt?.disconnect()}catch{}set('none')}
 /* 07 = zero and start the scale's own timer (what Bookoo recommends), 01 = zero in the plain weighing mode */
 function tare(){send(1);return send(7)}
 setInterval(()=>{
  const r=api.reading,age=r?Date.now()-r.at:0;
  if(api.state==='on'&&age>STALE)set('lost');
  if(api.state==='lost'&&r&&age>DEAD&&!relinking){try{device?.gatt?.disconnect()}catch{}relink()}
  if(api.state==='on'&&api.keepAwake&&Date.now()-lastPing>20000){lastPing=Date.now();send(0x25)}
 },500);
 return api;
})();
