'use strict';
const google='https://www.google.com/travel/flights';
const samples=[
 {a:'GYD',b:'HKG',type:'rt',d:'2027-04-05',r:'2027-04-11',price:973,c:'USD',air:'Emirates',out:1000,back:900,via:'Dubai · 1 stop each way',source:'KAYAK',url:'https://www.kayak.com/flights/GYD-HKG/2027-04-05/2027-04-11?sort=price_a'},
 {a:'GYD',b:'HKG',type:'rt',d:'2027-01-14',r:'2027-01-20',price:950,c:'USD',air:'Emirates / flydubai',out:1740,via:'One stop · return duration not shown',source:'Google Flights route snapshot',url:google+'/flights-from-baku-to-hong-kong.html'},
 {a:'GYD',b:'PEK',type:'rt',d:'2027-04-11',r:'2027-04-21',price:540,c:'USD',air:'Azerbaijan Airlines',out:445,via:'Nonstop · outbound time approximate',source:'Skyscanner',url:'https://www.skyscanner.co.il/routes/gyd/pek/baku-heydar-aliyev-international-to-beijing-capital.html'},
 {a:'PKX',b:'HKG',type:'rt',d:'2027-02-22',r:'2027-03-01',price:143,c:'USD',air:'HK Express',out:210,via:'Nonstop · return duration not shown',source:'Google Flights route snapshot',url:google+'/deals/flights-from-beijing.html'},
 {a:'PKX',b:'HKG',type:'ow',d:'2027-04-12',price:49,c:'EUR',air:'HK Express',out:235,via:'Nonstop · UO235',source:'Kibrisyolcu',url:'https://www.kibrisyolcu.com/en/flights/beijing-hong-kong-bjs-hkg'}
].map(x=>({...x,example:true}));
function gLink(a,b,d,r,c){
 const tx=(k,s)=>[k,s.length,...Array.from(s,x=>x.charCodeAt(0))];
 const block=(k,v)=>[k,v.length,...v];
 const leg=(x,y,date)=>block(26,[...tx(18,date),...block(106,[8,1,...tx(18,x)]),...block(114,[8,1,...tx(18,y)])]);
 const bytes=[8,28,16,r?2:1,...leg(a,b,d),...(r?leg(b,a,r):[]),64,1,72,1,112,1,130,1,11,8,...Array(9).fill(255),1,152,1,1];
 return google+'/search?'+new URLSearchParams({tfs:btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),hl:'en',curr:c});
}
function greatCircle(a,b){
 const rad=Math.PI/180, deg=1/rad;
 const v=([,, ,lat,lon])=>[Math.cos(lat*rad)*Math.cos(lon*rad),Math.cos(lat*rad)*Math.sin(lon*rad),Math.sin(lat*rad)];
 const x=v(a),y=v(b),theta=Math.acos(Math.min(1,Math.max(-1,x.reduce((s,p,i)=>s+p*y[i],0))));
 let path='',last;
 for(let i=0;i<=100;i++){
   const t=i/100,s=Math.sin(theta);
   let p;
   if(s<1e-7){const dx=((b[4]-a[4]+540)%360)-180;p=[((a[4]+t*dx+540)%360)-180,a[3]+t*(b[3]-a[3])];}
   else{const z=x.map((q,j)=>(Math.sin((1-t)*theta)*q+Math.sin(t*theta)*y[j])/s);p=[Math.atan2(z[1],z[0])*deg,Math.atan2(z[2],Math.hypot(z[0],z[1]))*deg];}
   const [lon,lat]=p;path+=(i===0||Math.abs(lon-last)>180?'M':'L')+(lon+180).toFixed(2)+','+(90-lat).toFixed(2);last=lon;
 }
 return {path,km:Math.round(theta*6371)};
}
if(typeof module!=='undefined')module.exports={gLink,greatCircle};
if(typeof document!=='undefined')init();
function init(){
 const e=id=>document.getElementById(id);
 const field=['from','to'].map(e), date=e('depart'), ret=e('ret'), trip=e('trip'), cur=e('currency');
 const toISO=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 const today=toISO(new Date());
 date.min=today; date.value=today<='2027-04-05'?'2027-04-05':today;
 const after=new Date(date.value+'T12:00:00');after.setDate(after.getDate()+6);ret.value=toISO(after);
 let airports=[['GYD','Baku','AZ',40.4675,50.0467],['HKG','Hong Kong','HK',22.3089,113.915],['PEK','Beijing Capital','CN',40.0801,116.5846],['PKX','Beijing Daxing','CN',39.5098,116.4105]];
 let saved=[];try{saved=JSON.parse(localStorage.getItem('portfolio-flight-fares-v1')||'[]');if(!Array.isArray(saved))saved=[];}catch{}
 const remember=()=>{try{localStorage.setItem('portfolio-flight-fares-v1',JSON.stringify(saved));}catch{}};
 const fmt=r=>r[1]+' ('+r[0]+')';
 const parse=s=>{s=s.trim();const c=s.match(/\(([a-z]{3})\)$/i)?.[1]||s;return airports.find(a=>a[0].toLowerCase()===c.toLowerCase())||airports.find(a=>a[1].toLowerCase()===s.toLowerCase());};
 const citypair=()=>field.map(f=>parse(f.value)); const back=()=>trip.value==='rt';
 const svg=(tag,attrs={})=>{const o=document.createElementNS('http://www.w3.org/2000/svg',tag);Object.keys(attrs).forEach(k=>o.setAttribute(k,attrs[k]));return o;};
 const el=(tag,s,cls)=>{const n=document.createElement(tag);if(s)n.textContent=s;if(cls)n.className=cls;return n;};
 const amount=(n,c)=>new Intl.NumberFormat('en',{style:'currency',currency:c,maximumFractionDigits:0}).format(n);
 const azn={AZN:1,USD:1.7,EUR:1.8261};
 const conv=f=>f.price*azn[f.c]/azn[cur.value];
 const time=n=>Number.isFinite(n)?Math.floor(n/60)+'h '+String(n%60).padStart(2,'0')+'m':'Not shown';
 function fillChoices(){e('airports').replaceChildren(...airports.map(a=>{const o=el('option');o.value=fmt(a);o.label=a[2];return o;}));}
 async function loadAirports(){
  try{const response=await fetch('airports.json');if(!response.ok)throw Error();airports=await response.json();fillChoices();update();}
  catch{e('error').textContent='The full airport list did not load. Baku, Hong Kong and Beijing are still available.';}
 }
 function draw(a,b){
  const m=e('map');m.replaceChildren(svg('image',{href:'world.svg',width:360,height:180}));
  for(let x=30;x<360;x+=30)m.append(svg('line',{x1:x,x2:x,y1:0,y2:180,stroke:'#466679','stroke-opacity':'.26','stroke-width':'.22'}));
  for(let y=30;y<180;y+=30)m.append(svg('line',{x1:0,x2:360,y1:y,y2:y,stroke:'#466679','stroke-opacity':'.26','stroke-width':'.22'}));
  if(!a||!b||a===b){m.setAttribute('aria-label','World map');e('distance').textContent='';return;}
  const {path,km}=greatCircle(a,b);
  m.append(svg('path',{d:path,fill:'none',stroke:'#83ecd2','stroke-width':1.2,'stroke-linecap':'round'}));
  [a,b].forEach((p,i)=>{const x=p[4]+180,y=90-p[3];const dot=svg('circle',{cx:x,cy:y,r:2.4,fill:i?'#ffd280':'#83ecd2',stroke:'#0b151e','stroke-width':.8});const label=svg('text',{x:x+(i?4:-4),y:y+(i?8:-4),fill:'#effaff','font-size':'5','font-weight':'750','text-anchor':i?'start':'end',stroke:'#0b151e','stroke-width':'1.1','paint-order':'stroke'});label.textContent=p[0];m.append(dot,label);});
  e('distance').textContent=km.toLocaleString()+' km';m.setAttribute('aria-label','Shortest path from '+a[1]+' to '+b[1]+', '+km+' kilometres');
 }
 function fares(a,b){
  const wrap=e('quotes');wrap.replaceChildren();
  if(!a||!b||a===b){wrap.append(el('p','Choose two different airports to see fares.','empty'));return;}
  const route=[...samples,...saved].filter(q=>q.a===a[0]&&q.b===b[0]&&q.type===trip.value);
  const exact=q=>q.d===date.value&&(!back()||q.r===ret.value);
  const selected=route.filter(exact).sort((x,y)=>conv(x)-conv(y));
  const other=route.filter(q=>!exact(q)&&q.example).sort((x,y)=>conv(x)-conv(y));
  if(!selected.length)wrap.append(el('p','No saved fare for these dates. Open Google Flights for current results, or add a fare to compare here.','empty'));
  for(const q of [...selected,...other]){
   const row=el('article',null,'fare'),carrier=el('div'),cost=el('div'),dur=el('div');
   carrier.append(el('strong',q.air),el('small',q.d+(q.r?' / '+q.r:'')),el('small',q.via));
   if(q.example){const s=el('a',q.source,'example');s.href=q.url;s.target='_blank';s.rel='noopener';carrier.append(s);}
   else{const del=el('button','Remove','remove');del.type='button';del.setAttribute('aria-label','Remove '+q.air+' fare');del.onclick=()=>{saved=saved.filter(f=>f.id!==q.id);remember();update();};carrier.append(del);}
   cost.append(el('div',(q.c===cur.value?'':'≈ ')+amount(conv(q),cur.value),'price'),el('small',q.example?'Dec 2026 snapshot':'Saved on this device'));
   dur.append(el('strong',time(q.out)),el('small','Outbound'));if(q.type==='rt')dur.append(el('strong',time(q.back)),el('small','Return'));
   row.append(carrier,cost,dur);wrap.append(row);
  }
 }
 function update(){
  const [a,b]=citypair();e('routeTitle').textContent=a&&b?a[1]+' to '+b[1]:'Select two airports';draw(a,b);fares(a,b);
  e('retLabel').hidden=!back();ret.required=back();ret.min=date.value||today;
  e('backLabel').hidden=!back();e('backtime').required=back();e('unit').textContent=cur.value;
  if(a){e('explore').href='https://www.google.com/travel/explore?'+new URLSearchParams({q:'Flights from '+a[0],curr:cur.value,hl:'en'});}
 }
 function valid(){
   const [a,b]=citypair();let msg='';
   if(!a||!b||a===b)msg='Choose two different airports from the list. You can type a city or airport code.';
   else if(!date.value||date.value<today||(back()&&(!ret.value||ret.value<date.value)))msg='Pick valid dates. Return must be on or after departure.';
   e('error').textContent=msg;return !msg;
 }
 e('search').onsubmit=event=>{event.preventDefault();if(!valid())return;const [a,b]=citypair();window.open(gLink(a[0],b[0],date.value,back()?ret.value:null,cur.value),'_blank','noopener');};
 field.forEach(f=>{f.addEventListener('input',()=>{e('error').textContent='';update();});f.addEventListener('change',()=>{const a=parse(f.value);if(a)f.value=fmt(a);update();});});
 [date,ret,trip,cur].forEach(x=>x.addEventListener('change',update));
 e('swap').onclick=()=>{[field[0].value,field[1].value]=[field[1].value,field[0].value];update();};
 e('showAdd').onclick=()=>{if(valid()){e('add').hidden=false;e('airline').focus();}};
 e('cancel').onclick=()=>{e('add').hidden=true;e('showAdd').focus();};
 const mins=v=>{const [h,m]=v.split(':').map(Number);return 60*h+m;};
 e('add').onsubmit=event=>{event.preventDefault();if(!valid())return;const [a,b]=citypair();saved.push({id:Date.now(),a:a[0],b:b[0],d:date.value,r:back()?ret.value:null,type:trip.value,c:cur.value,air:e('airline').value.trim(),price:Number(e('price').value),out:mins(e('outtime').value),back:back()?mins(e('backtime').value):null});remember();e('add').reset();e('add').hidden=true;update();e('showAdd').focus();};
 fillChoices();update();loadAirports();
}
