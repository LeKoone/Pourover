/* a Bookoo Ultra made of the maker's packet format. window.sim controls it. */
(()=>{const sim=window.sim={raw:0,zero:0,on:true,tareWorks:true,taken:false,mute:false,rate:0,log:[],noise:.02};let dev=null,notify=null,timer=null;
const pkt=()=>{const w=Math.round((sim.raw-sim.zero+(Math.random()-.5)*sim.noise)*100),a=Math.abs(w),p=[3,0x0b,0,0,0,2,w<0?0x2d:0x2b,a>>16&255,a>>8&255,a&255,0x2b,0,0,77,0,50,1,0,0];p.push(p.reduce((x,y)=>x^y,0));return p};
const emit=p=>{const u=new Uint8Array(p);notify.value=new DataView(u.buffer);notify.dispatchEvent(new Event('characteristicvaluechanged'))};
class Ch extends EventTarget{constructor(n){super();this.n=n;this.properties={writeWithoutResponse:true,write:true,notify:true}}
 async startNotifications(){notify=this;clearInterval(timer);timer=setInterval(()=>{sim.raw+=sim.rate/10;if(sim.on&&dev.gatt.connected&&!sim.mute)emit(pkt())},100);return this}
 async writeValueWithoutResponse(b){const p=[...new Uint8Array(b.buffer||b)];if(p.slice(0,5).reduce((x,y)=>x^y,0)!==p[5])throw new Error('checksum');sim.log.push(p[2]);if((p[2]===7||p[2]===1)&&sim.tareWorks)sim.zero=sim.raw;if(p[2]===10)setTimeout(()=>{const q=[3,12,1,0x90];while(q.length<19)q.push(0);q.push(q.reduce((x,y)=>x^y,0));emit(q)},50)}}
class Dev extends EventTarget{constructor(){super();this.name='BOOKOO_SC_U 123456';const d=this,cs={};this.gatt={connected:false,async connect(){if(!sim.on)throw new Error('Out of range');this.connected=true;return{getPrimaryService:async u=>{if(!u.startsWith('00000ffe-'))throw new Error('service');return{getCharacteristic:async c=>cs[c]??=new Ch(c)}}}},disconnect(){if(this.connected){this.connected=false;d.dispatchEvent(new Event('gattserverdisconnected'))}}}}}
Object.defineProperty(navigator,'bluetooth',{value:window.noBT?undefined:{async requestDevice(o){sim.asked=o;if(sim.taken)throw new DOMException('User cancelled','NotFoundError');return dev??=new Dev()},setScreenDimEnabled(v){sim.dim=v}},configurable:true});
sim.off=()=>{sim.on=false;dev.gatt.disconnect()};sim.junk=()=>emit([9,9,3,1,1]);
/* the hand: pours amount grams at a rate */
sim.pour=(g,r)=>{sim.rate=r;setTimeout(()=>sim.rate=0,g/r*1000)}})();
