/* A travelling steelyard. Nominal loads in jin, distances in equal divisions.
   The beam and empty pan are tared. The inclination illustrates the sign
   of net torque, not a calibrated dynamical simulation. */
(function(){
'use strict'
const arm=3, loads=[[2,4,5],[4,7,8]], options=[[3],[2,3,4]]
const moment=(hard,round,stop,weight)=>weight*stop-arm*loads[+hard][round]
function solutions(hard,round){
 const out=[]
 for(const weight of options[+hard])for(let stop=1;stop<=8;stop++)
  if(!moment(hard,round,stop,weight))out.push({stop,weight})
 return out
}
function valid(s,hard){
 return s&&[0,1,2].includes(s.round)&&options[+hard].includes(s.weight)&&
   Number.isInteger(s.stop)&&s.stop>=1&&s.stop<=8&&
   [s.errors,s.hints].every(n=>Number.isSafeInteger(n)&&n>=0)&&
   ['ready','tilted','read','passed'].includes(s.mode)&&
   (s.mode==='ready'||(s.mode==='tilted'?moment(hard,s.round,s.stop,s.weight)!==0:
     !moment(hard,s.round,s.stop,s.weight)&&(s.mode==='read'?hard:s.round<2)))
}
if(typeof module!=='undefined')module.exports={solutions,valid,moment}
if(typeof window==='undefined')return
const pivot=296,level=163,space=61
function illustration(){
 const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const gradient=(id,colors,v=false)=>'<linearGradient id="bw'+id+'" x2="'+(v?0:1)+'" y2="'+(v?1:0)+'">'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>'
 return `<svg id="balDrawing" viewBox="0 0 880 566" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
 <defs>
 ${gradient('bronze',['#4b200c','#b36a2d','#ffe296','#c1843a','#955426','#ffd687','#6e360e'])}
 ${gradient('rim',['#fff5c3','#f9c267','#a65621','#652c09','#dba357'],true)}
 ${gradient('wood',['#311412','#541e16','#ab4421','#7f3015','#53120c','#341211'])}
 ${gradient('rod',['#bc5023','#762110','#a13b17','#742712','#421309'],true)}
 ${gradient('thread',['#811716','#e03718','#fcb746','#ad1b0e','#6b0d0a'])}
 ${gradient('jade',['#bce3af','#3f9782','#154c41','#0c3025'],true)}
 ${gradient('shadow',['#5d1700','#ffcb75','#693215'])}
 ${[['#60142b','#af2621','#ea5d33','#ab2718','#600f0e'],['#151c38','#2e4371','#546f98','#284464','#101b35'],['#15382f','#265e55','#669b7a','#1a5442','#122f2b']].map((c,i)=>gradient('fabric'+i,c)).join('')}
 <pattern id="bwweave" width="31" height="23" patternUnits="userSpaceOnUse"><path d="M0 11.5 15.5 0 31 11.5 15.5 23Z M8 11.5 15.5 6 23 11.5 15.5 17Z" fill="none" stroke="#ffe0a2" stroke-width="1.1"/><circle cx="15.5" cy="11.5" r="2" fill="#ffda8f"/></pattern>
 <radialGradient id="bwshade"><stop stop-color="#270800" stop-opacity=".76"/><stop offset="1" stop-color="#290d00" stop-opacity="0"/></radialGradient>
 <g id="bwfloret" fill="none" stroke="#ffe1a0" stroke-width="2">${many(8,i=>`<path d="M0 -3Q-11 -15 0 -21 Q11 -15 0 -3" transform="rotate(${i*45})"/>`)}<circle r="4" fill="#ffe1a0"/></g>
 <g id="bwcurl" stroke-width="2.7" fill="none" stroke="#ffce72" stroke-linecap="round"><path d="M0 0C18 4 25 -14 42 -10C57 -6 52 5 41 2C32 0 39 -5 42 -4M6 4 Q25 8 33 -4M50 -6 Q57 -14 68 -9Q81 -2 89 -9"/><circle cx="83" cy="-2" r="1.3"/></g>
 <g id="bwcord">
 <circle r="9" fill="url(#bwbronze)" stroke="#783312" stroke-width="2"/>
 <g stroke="url(#bwthread)" fill="none" stroke-width="5"><path d="M0 7Q-25 22 0 35Q25 22 0 7M-10 14 10 29M10 14 -10 29"/></g>
 <circle cy="40" r="9" fill="url(#bwjade)" stroke="#e9b869" stroke-width="2"/>
 <path d="M-6 49L-12 95Q0 101 12 95L6 49Z" fill="url(#bwthread)"/>
 ${many(9,i=>`<path d="M${i-4} 51l${(i-4)*1.8} ${42+i%3*3}" stroke="#ff6a3d" stroke-width="1" opacity=".8"/>`)}
 <rect x="-7" y="46" width="14" height="9" rx="3" fill="url(#bwbronze)"/></g>
 </defs>
 <ellipse cx="355" cy="510" rx="350" ry="48" fill="url(#bwshade)"/>
 <g transform="translate(296 0)" stroke="#481507" stroke-width="2.5">
 <path d="M-129 505 Q-146 478 -118 471L-77 456 Q-27 442 -22 384V170H22V384Q29 442 77 456L118 471Q146 478 129 505L88 506Q80 486 62 489H-62Q-80 486 -88 506Z" fill="url(#bwrod)"/>
 <path d="M-119 485Q-127 487 -118 497H-98Q-86 480 -60 481H60Q86 480 98 497H118Q127 487 119 485M-106 466Q-32 463 -17 415M106 466Q32 463 17 415" stroke="#dc9d43" fill="none"/>
 <rect x="-139" width="278" y="469" height="10" rx="4" fill="url(#bwrim)"/>
 <path d="M-31 458L-17 405L-17 157Q0 118 17 157V405L31 458Z" fill="url(#bwwood)"/>
 <path d="M-10 194V403M10 194V403" stroke="#e19f53" stroke-width="1.7" />
 ${[219,227,396,406,450].map(y=>`<rect x="${y===450?-35:-22}" width="${y===450?70:44}" y="${y}" height="8" rx="2" fill="url(#bwbronze)" stroke-width="1"/>`).join('')}
 <path d="M0 246Q25 270 0 290Q-25 270 0 246Z" fill="url(#bwjade)" stroke="#dda549"/>
 <path d="M0 295L0 367M-4 369L0 382L4 369Z" stroke="#e7aa55" stroke-width="1.6"/>
 <path d="M-29 182V114Q-29 97 -11 92L0 72L11 92Q29 97 29 114V182Z" fill="url(#bwbronze)"/>
 <circle cy="111" r="11" fill="url(#bwjade)" stroke="#6b3112"/>
 </g>
 <g id="balBeam">
 <path d="M65 143H365L829 150Q844 154 844 163Q844 173 829 176L365 183H65Q45 173 49 159Q49 145 65 143Z" fill="url(#bwrod)" stroke="#401306" stroke-width="4"/>
 <path d="M66 147H351L828 154M66 179H351L828 172" stroke="#fdc267" fill="none" stroke-width="1.8"/>
 <g stroke="#491707" stroke-width="1.8" fill="url(#bwbronze)"><rect x="54" y="142" width="35" height="42" rx="9"/><rect x="93" y="142" width="6" height="42" rx="2"/>
 <rect x="810" y="148" width="7" height="30" rx="2"/><rect x="821" y="148" width="24" height="30" rx="7"/></g>
 <use href="#bwcurl" transform="translate(143 167) scale(.96)"/>
 ${many(3,i=>`<path d="M${pivot-space*(i+1)} 145v9" stroke="#ffe79b" stroke-width="3"/>`)}
 ${many(8,i=>{
 const x=pivot+(i+1)*space
 return `<g transform="translate(${x} 163)"><path d="M0 -12V10" stroke="#ffd779" stroke-width="3"/><circle r="4" fill="#ffe7a4" stroke="#782e0f"/><text y="-35" fill="#fff3c8" stroke="#47200e" stroke-width="7" paint-order="stroke" font-size="31" font-family="Georgia,serif" text-anchor="middle" font-weight="bold">${i+1}</text></g>`
 })}
 <g transform="translate(296 163)"><circle r="36" fill="url(#bwbronze)" stroke="#451708" stroke-width="3"/><circle r="29" fill="url(#bwrod)" stroke="#ffde8e" stroke-width="2"/><use href="#bwfloret"/><circle r="10" fill="url(#bwjade)" stroke="#ebbe76" stroke-width="3"/></g>
 </g>
 <g id="balPan">
 <path d="M0 -9V27L-92 206M0 27L92 206" stroke="#401809" stroke-width="5.8" fill="none"/>
 <path d="M0 -9V27L-92 206M0 27L92 206" stroke="#e9a953" stroke-width="2.9" fill="none"/>
 <rect x="-9" y="-19" width="18" height="44" rx="7" fill="url(#bwbronze)" stroke="#652a0d" stroke-width="2"/>
 <ellipse cy="209" rx="95" ry="14" fill="#6c350f" stroke="#df9a49" stroke-width="5"/>
 <g id="balBundle" fill="url(#bwfabric0)" stroke="#391618" stroke-width="2">
 <path d="M-14 120Q-38 122 -49 104Q-43 82 -10 98Q-16 68 13 83Q38 70 41 94Q28 114 10 117L3 141Z"/>
 <path d="M-10 114Q-49 124 -64 150Q-83 160 -74 197Q-68 216 -47 215Q0 227 52 215Q80 207 72 170Q72 139 39 134L12 113Z"/>
 <path d="M-10 114Q-49 124 -64 150Q-83 160 -74 197Q-68 216 -47 215Q0 227 52 215Q80 207 72 170Q72 139 39 134L12 113Z" fill="url(#bwweave)" opacity=".37"/>
 <path d="M-12 119Q-22 136 -44 146Q-29 145 -13 138L-29 166L-1 135L12 148L8 125Q27 141 49 149L9 115Z" fill="#31060f" opacity=".33" stroke="none"/>
 <path d="M-15 115Q-28 145 -18 216M15 115Q29 145 18 216" stroke="#d49745" stroke-width="5" fill="none"/>
 <rect x="-21" y="107" width="42" height="11" rx="5" fill="url(#bwbronze)" />
 <circle cy="169" r="32" fill="#4a140f" stroke="#edb85e" stroke-width="3"/>
 <text id="balMass" x="0" y="181" font-family="Georgia,serif" font-size="38" font-weight="bold" text-anchor="middle" fill="#ffe7a7" stroke="none"/>
 </g>
 <path d="M-99 207Q0 232 99 207Q89 241 0 243Q-89 241 -99 207Z" fill="url(#bwbronze)" stroke="#532208" stroke-width="3"/>
 <path d="M-98 207Q0 232 98 207" fill="none" stroke="#ffd879" stroke-width="5"/>
 <use href="#bwcord" transform="translate(0 246) scale(.78)"/>
 </g>
 <g id="balBob">
 <rect x="-11" y="-21" width="22" height="46" rx="8" fill="url(#bwthread)" stroke="#6d290f" stroke-width="2"/>
 <path d="M-4 21V84Q0 92 4 84V21" fill="none" stroke="#471112" stroke-width="5.5"/>
 <path d="M-4 21V84Q0 92 4 84V21" fill="none" stroke="#f3ae5d" stroke-width="2"/>
 <rect x="-14" y="69" width="28" height="40" rx="13" fill="none" stroke="#673613" stroke-width="11"/>
 <rect x="-14" y="69" width="28" height="40" rx="13" fill="none" stroke="url(#bwbronze)" stroke-width="7"/>
 <path d="M-23 96Q-36 106 -34 122L-48 184Q-32 207 0 205Q32 207 48 184L34 122Q36 106 23 96Z" fill="url(#bwbronze)" stroke="#4b210d" stroke-width="3"/>
 <path d="M-34 119Q0 129 34 119M-45 178Q0 193 45 178" stroke="#824619" stroke-width="6" fill="none"/>
 <path d="M-34 117Q0 127 34 117M-45 176Q0 191 45 176" stroke="#ffe49a" stroke-width="2" fill="none"/>
 <circle r="26" cy="153" fill="url(#bwjade)" stroke="#4d280d" stroke-width="2"/>
 <circle r="23" cy="153" fill="none" stroke="#f8d682" stroke-width="1.5"/>
 <text id="balBobMass" y="165" text-anchor="middle" font-family="Georgia,serif" font-size="37" font-weight="bold" fill="#fff1ba"/>
 </g>
 </svg>`
}
window.BalanceGame=function({tr,fx,get,save,svg,animate,lock,refresh,active,disabled,home}){
 const $=id=>document.getElementById('bal'+id)
 const root=document.getElementById('scaleRoom'),name=h=>'balanceV1'+(h?'Hard':'Easy')
 const list=(items,id)=>items.map(n=>'<button id="bal'+id+n+'">'+n+'</button>').join('')
 const preview=()=>illustration().replace('id="balDrawing"','width="100%" height="100%"').replace('id="balPan"','transform="translate(113 163)"').replace('id="balBob"','transform="translate(662 163)"').replace(/id="bal\w+"/g,'').replace(/bw/g,'bHome')
 root.innerHTML=`<div id="balCopy"><div id="balIntro"><div class="kicker" id="balTag"></div><h2 id="balTitle"></h2><p id="balTale"></p></div><div id="balStatus" role="status" aria-live="polite"></div></div>
 <div id="balStage">${illustration()}</div>
 <div id="balBar">
  <div id="balControls">
   <div id="balSelector"><b id="balLabel"></b><div id="balWeights">${list([2,3,4],'Weight')}</div></div>
   <div id="balTrack"><b id="balStep"></b><div id="balStops">${list([1,2,3,4,5,6,7,8],'Stop')}</div></div>
  </div>
  <div id="balRead"><b id="balQuestion"></b><div id="balAnswers">${list([2,3,4,5,6,7,8,9,10],'Answer')}</div></div>
  <div id="balResult"></div>
  <div id="balActions">
   <button id="balClue" class="tool">${svg('light')}</button>
   <button id="balTest" class="lacquer"></button><button id="balNext" class="lacquer"></button>
   <button id="balReplay" class="soft"></button><button id="balHome" class="lacquer"></button>
  </div>
 </div>`
 let s,hard=false,hint=0,wrong=false,angle=0
 const hasSave=h=>!!valid(get(name(h),null),h)
 const done=()=>s.mode==='passed'&&s.round===2
 const msg=(id,t)=>$(id).textContent=t
 const ok=()=>active()&&!disabled()
 const mass=()=>loads[+hard][s.round]
 const net=()=>moment(hard,s.round,s.stop,s.weight)
 const tilt=()=>Math.sign(net())*Math.min(11,3.8+Math.abs(net())*.74)
 const numbers=()=>tr('斤',' jin')
 function initial(round=0){
  return {round,stop:1,weight:hard?2:3,errors:s?.errors||0,hints:s?.hints||0,mode:'ready'}
 }
 function record(){
  if(done())save('solved.balance'+(hard?'.hard':'.easy'),true)
  save(name(hard),done()?null:s)
 }
 function begin(resume,h){
  hard=!!h;s=null
  s=resume&&hasSave(hard)?get(name(hard),null):initial()
  hint=0;wrong=false;angle=s.mode==='tilted'?tilt():0
  record()
 }
 function paint(a){
  const rad=a*Math.PI/180
  const place=(id,d)=>$(id).setAttribute('transform','translate('+(pivot+d*space*Math.cos(rad))+' '+(level+d*space*Math.sin(rad))+')')
  $('Beam').setAttribute('transform','rotate('+a+' '+pivot+' '+level+')')
  place('Pan',-arm);place('Bob',s.stop)
 }
 function draw(){
  if(!s)return
  $('Drawing').setAttribute('preserveAspectRatio',matchMedia('(max-aspect-ratio:1035/1000)').matches?'xMidYMax meet':'xMidYMid meet')
  paint(angle)
 }
 function note(){
  const target=mass()
  if(done())return tr('「箱子再满，也装得下家乡的味道。」外婆笑着系紧了最后一个结。','“There’s always room for a taste of home.” Grandma ties the last knot.')
  if(s.mode==='passed')return tr('两边力矩相等，秤杆稳稳停住了。','The turning effects match. The beam rests level.')
  if(hint){
   if(s.mode==='read')return hint===1?tr('秤砣重量乘以格数，再除以包裹到支点的 3 格。','Multiply the weight by its mark and divide by the parcel’s three marks.'):s.weight+' × '+s.stop+' ÷ 3 = '+target+numbers()
   if(hint===2){
    let choices=solutions(hard,s.round),a=choices.find(c=>c.weight===s.weight)||choices[0]
    return tr('用 '+a.weight+' 斤的砣，挂在第 '+a.stop+' 格。','Try the '+a.weight+' jin weight at mark '+a.stop+'.')
   }
   return tr('包裹沉，砣就往外移。砣沉，往里移。'+(hard?'到底还不平就换个砣。':''),'If the parcel drops, slide the weight out. If the weight drops, slide it in.'+(hard?' Try a different weight too.':''))
  }
  if(wrong)return tr('再算一遍。包裹到支点有三格。','Check the distance. The parcel is three marks out.')
  if(s.mode==='read')return tr('秤平了！包裹重 × 3 = '+s.weight+' × '+s.stop+'。','Level! Parcel weight × 3 = '+s.weight+' × '+s.stop+'.')
  if(s.mode==='tilted'){
   if(net()<0&&s.stop===8)return tr('砣已到尽头，左边仍沉。换个重些的砣。','The parcel still dips at the last mark. Try a heavier weight.')
   return net()>0?tr('右边沉了。砣离支点越远，压下的劲越大。','Right side down. The farther the weight is from the pivot, the harder it pulls.') :tr('左边沉了。想想怎样让右边的砣更有力。','The parcel drops. How could the counterweight pull harder?')
  }
  return hard?tr('包裹在左侧第 3 格。换砣、移砣，试到秤平，再读出重量。','The parcel hangs three marks out. Change or slide the weight to balance it, then read the mass.'):tr('左边 '+target+' 斤 × 3 格，右边 3 斤 × 几格？拖动秤砣或点刻度。','Left side '+target+' jin × 3 marks. How far should the 3 jin weight go? Drag it or tap a mark.')
 }
 function update(){
  if(!s)return
  const passed=s.mode==='passed',read=s.mode==='read',solving=!passed&&!read
  msg('Tag',tr('墨家工坊','Mohist workshop')+' · '+(hard?'Hard':'Easy')+' · '+(s.round+1)+' / 3')
  msg('Title',done()?tr('一路平安','Safe travels'):tr(['一包春茶','一方旧砚','一坛桂花蜜'],['Spring tea','An inkstone','Osmanthus honey'])[s.round])
  msg('Tale',done()?tr('三件行李都称好了。','All three parcels are weighed.'):tr(['外婆包好春茶，要在新家沏给大家喝。','外公的旧砚台，也得带上。掂一掂，这回重了多少？','还剩一小坛桂花蜜。外婆说，等到了新家，要做桂花圆子。'],['Grandma wraps tea for the very first pot in our new home.','Grandpa’s inkstone has to come too. How much heavier is it?','One last jar of honey. Grandma promises sweet rice dumplings when we arrive.'])[s.round])
  msg('Status',note());$('Status').className=hint?'clue':wrong||s.mode==='tilted'?'miss':passed||read?'success':''
  msg('Mass',!hard||passed?targetLabel():'?')
  msg('BobMass',s.weight)
  $('Bundle').setAttribute('fill','url(#bwfabric'+s.round+')')
  $('Drawing').style.cursor=solving?'ew-resize':'default'
  $('Controls').hidden=!solving;$('Read').hidden=!read;$('Result').hidden=!passed
  $('Next').hidden=!passed||done();$('Clue').hidden=passed;$('Test').hidden=!solving
  $('Replay').hidden=$('Home').hidden=!done()
  msg('Label',hard?tr('选砣 · 斤','Weight · jin'):tr('秤砣 3 斤','Weight · 3 jin'))
  $('Weights').hidden=!hard
  msg('Step',tr('砣在第 '+s.stop+' 格','Mark '+s.stop))
  for(let n=1;n<=8;n++)$('Stop'+n).setAttribute('aria-pressed',String(n===s.stop))
  for(let n=2;n<=4;n++)$('Weight'+n).setAttribute('aria-pressed',String(n===s.weight))
  msg('Question',tr('包裹有多重？','What does it weigh?'))
  for(let n=2;n<=10;n++){
   const b=$('Answer'+n);b.hidden=![ [3,4,6],[5,7,8],[6,8,9] ][s.round].includes(n)
   b.textContent=n+numbers()
  }
  msg('Result',done()?tr('试错 '+s.errors+' 次 · 提示 '+s.hints+' 次','Misses '+s.errors+' · Hints '+s.hints):targetLabel()+numbers()+' × 3 = '+s.weight+numbers()+' × '+s.stop)
  $('Clue').title=tr(hint===1?'再给点提示':'提示',hint===1?'More help':'Hint')
  $('Clue').setAttribute('aria-label',$('Clue').title)
  $('Clue').setAttribute('aria-pressed',String(!!hint))
  msg('Test',tr('试秤','Test balance'));msg('Next',tr('下一包','Next parcel'))
  msg('Replay',tr('再称一次','Play again'));msg('Home',tr('回到章节','Chapters'))
 }
 function targetLabel(){return String(mass())}
 function submit(){record();refresh()}
 function choose(stop,weight){
  if(!ok()||!['ready','tilted'].includes(s.mode))return
  angle=0;hint=0;s.mode='ready';s.stop=stop;s.weight=weight;fx('pick');submit()
 }
 function pass(){wrong=false;s.mode='passed';fx(done()?'win':'lock')}
 async function test(){
  if(!ok()||!['ready','tilted'].includes(s.mode))return
  lock(true);hint=0;fx('tap')
  try{
   const next=tilt(),start=angle
   await animate(710,t=>{
    const f=1-Math.pow(1-t,3)*Math.cos(8*t)
    angle=start+(next-start)*f+(next===start?Math.sin(2*Math.PI*t)*3*(1-t):0)
    paint(angle)
   })
   angle=next
   if(net()){s.errors++;s.mode='tilted';fx('mistake')}
   else if(hard){s.mode='read';fx('lock')}
   else pass()
  }finally{lock(false);submit()}
 }
 function hintMe(){
  if(!ok()||s.mode==='passed')return
  hint=(hint+1)%3;if(hint)s.hints++
  fx('tap');submit()
 }
 $('Test').onclick=test;$('Clue').onclick=hintMe
 $('Next').onclick=()=>{if(ok()&&!done()){s=initial(s.round+1);hint=0;angle=0;fx('open');submit()}}
 $('Home').onclick=()=>{if(ok())home()}
 $('Replay').onclick=()=>{if(ok()){begin(false,hard);refresh();fx('open')}}
 for(let n=1;n<=8;n++)$('Stop'+n).onclick=()=>choose(n,s.weight)
 for(let n=2;n<=4;n++)$('Weight'+n).onclick=()=>choose(s.stop,n)
 for(let n=2;n<=10;n++)$('Answer'+n).onclick=()=>{
  if(!ok()||s.mode!=='read')return
  hint=0;if(n===mass())pass();else{wrong=true;s.errors++;fx('mistake')}
  submit()
 }
 let dragging=false,offset=0
 const picture=$('Drawing')
 function point(e){return new DOMPoint(e.clientX,e.clientY).matrixTransform(picture.getScreenCTM().inverse())}
 function slide(e){
  if(!dragging||!e.isPrimary||!ok())return
  const x=point(e).x
  const n=Math.max(1,Math.min(8,Math.round((x-pivot-offset)/space)))
  if(n!==s.stop)choose(n,s.weight)
 }
 picture.onpointerdown=e=>{
  if(!ok()||!e.isPrimary||!['ready','tilted'].includes(s.mode))return
  const p=point(e);if(p.x<pivot+7)return
  dragging=true
  offset=$('Bob').contains(e.target)?p.x-pivot-space*s.stop:0
  picture.setPointerCapture(e.pointerId);slide(e)
 }
 picture.onpointermove=slide
 picture.onpointerup=picture.onpointercancel=picture.onlostpointercapture=()=>{dragging=false}
 function key(e){
  if(!ok()||e.metaKey||e.ctrlKey||e.altKey)return
  if(e.code==='KeyH')hintMe()
  if(e.code==='KeyF')test()
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault();choose(Math.max(1,Math.min(8,s.stop+(e.key==='ArrowRight'?1:-1))),s.weight)
  }
  if(/^[1-8]$/.test(e.key))choose(+e.key,s.weight)
 }
 function help(){return tr([
  '墨家工坊 · 权衡','《墨子·经说下》曾讨论长短不同的力臂。试试让轻巧的秤砣，称出外婆行李的分量。',
  '包裹挂在支点左侧第 3 格。拖动右边秤砣或点刻度，用「试秤」松开秤杆。','两侧的重量乘以各自的格数，结果相等时秤就平了。挑战模式还要换砣、读数。','左右键移砣，F 试秤，H 看提示。点第二次灯泡可看具体做法。',
  '本关是力学原理改编，非古器复原。秤杆和空盘已去皮，倾角只表示偏重趋势。','回到秤前'
 ],['The Mohist workshop','The Mohist Canons discuss unequal lever arms. Use a small weight to weigh Grandma’s parcels.',
 'The parcel hangs three marks left of the pivot. Drag the weight or tap a mark on the right, then test the balance.',
 'The beam balances when weight × distance matches on both sides. In Hard, choose your weight and read the mass too.',
 'Use left or right to slide, F to test and H for a hint. Tap the bulb twice for a specific solution.',
 'An original adaptation of the lever principle. Beam and pan are tared. Tilt illustrates which side pulls harder.','Return to the scale'])}
 return {begin,update,draw,key,help,hasSave,preview}
}
})()
