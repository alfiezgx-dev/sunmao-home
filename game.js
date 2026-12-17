'use strict'
;(()=>{
const $=id=>document.getElementById(id),B=document.body, ico={
 mountain:'M2 19h20M2 16l6-9 5 7 3-4 6 8M16 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 music:'M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
 mute:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6M16 15l6-6',
 orbit:'M9 10C-2 11-2 18 11 18c14 0 14-7 5-8M7 15l4 3-4 3M8 6l4-3 4 3v7l-4 2-4-2zM8 6l4 2 4-2M12 8v7',
 help:'M8 8a4.2 4.2 0 1 1 7.1 3c-2.6 1.8-3 2-3 4m0 4h.01',
 undo:'M9 5 3 11l6 6M4 11h10c5 0 7 3 7 8',
 light:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4',
 close:'M5 5l14 14m0-14L5 19',arrow:'M3 12h17M14 6l6 6-6 6',
 flip:'M18 7a9 9 0 1 0 1 10M13 7h6V1',tick:'M3 12l6 6L21 5',
 box:'M2 8l2-4h16l2 4v12H2zM2 9h20M10 9v4h4V9M6 4v16M18 4v16',
 play:'M7 4v16l13-8z'
}
const svg=name=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+ico[name]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(x=>x.insertAdjacentHTML('afterbegin',svg(x.dataset.icon)))
const model=kit(designs[2]), grouping=[[0,2,4,5],[8,9,10,11],[1,3,6,7],[12],[13],[14]]
const get=(k,d)=>{try{return JSON.parse(localStorage['sunmao1.'+k])??d}catch{return d}}
const save=(k,v)=>{try{localStorage['sunmao1.'+k]=JSON.stringify(v)}catch{}}
let zh=!!get('zh',/^zh/i.test(navigator.language)),palace=!!get('palace',false),dec=get('dec',0)===1?1:0,sound=!!get("music",true)
let phase='home',on=[0],selected=0,reversed=true,notice='',hinted=false,busy=false,wonAt=0,pick=null
let saved=get('config',null)
if(!Array.isArray(saved?.on)||!['01','012','0123','01234','01235','012345'].includes(saved.on.join(''))||saved.on.some(x=>!Number.isInteger(x)))saved=null
const tr=(a,b)=>zh?a:b,fx=n=>window.SunSound?.fx(n)
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
for(let n=0;n<34;n++){
 let i=document.createElement('i'),r=Math.random()*3+1
 i.style.cssText='width:'+r+'px;height:'+r*1.35+'px;left:'+Math.random()*100+'%;top:0;animation-duration:'+(8+Math.random()*16)+'s;animation-delay:-'+Math.random()*19+'s'
 $('dust').append(i)
}
let V,icons
try{V=new Workshop($('art'),model);icons=V.icons()}
catch(e){
 console.warn('3D unavailable',e.message)
 $('art').outerHTML='<div id="art"></div>'
 V=flatView($('art'));icons=V.icons();B.classList.add('flat')
}
const wantHard=new URLSearchParams(location.search).get('mode')
let hard=wantHard?wantHard==='hard':!!get('hardMode',false)
const H=HardGame({model,tr,fx,get,save,svg,animate,lock,refresh,active:()=>phase==='hard',disabled:()=>busy,style:()=>dec,complete:()=>{
 phase='test';on=[0,1,2,3,4,5];V.reset();clear();refresh()
}})
const chapters=['chair','bed','balance']
const incoming=new URLSearchParams(location.search).get('chapter')
let section=chapters.includes(incoming)?incoming:'chair'
const common={tr,fx,get,save,svg,animate,lock,refresh,disabled:()=>busy}
const J=JourneyGame({...common,active:()=>phase==='bed',style:()=>dec,home:()=>openPage('balance')})
const Q=BalanceGame({...common,active:()=>phase==='balance',home:()=>openPage('balance')})
function preferredSave(){
 if(section==='bed')return J.hasSave(hard)
 if(section==='balance')return Q.hasSave(hard)
 return hard?H.hasSave():!!saved
}
function keepChapterLink(){
 try{
  const url=new URL(location.href)
  url.searchParams.set('chapter',section)
  url.searchParams.set('mode',hard?'hard':'easy')
  history.replaceState(history.state,'',url)
 }catch{} // Local viewers can disallow changes to a file URL.
}
function openPage(p){
 if(busy)return
 fx('tap');section=p;keepChapterLink();J.reset()
 restart()
}
function pages(){
 const choices=tr(['木椅','折榻','权衡'],['Chair','Daybed','Balance'])
 label('book',tr('选择章节','Choose a chapter'))
 for(let [i,k] of ['cChair','cBed','cScale'].entries()){
  const b=$(k)
  b.setAttribute('aria-pressed',String(section===chapters[i]))
  const won=get('solved.'+chapters[i]+(hard?'.hard':'.easy'),false)
  b.innerHTML='<span aria-hidden="true">'+(won?'✓':['Ⅰ','Ⅱ','✧'][i])+'</span>'+choices[i]
  label(k,choices[i]+(won?tr(' 已完成',' completed'):''))
 }
}
function chapterHome(pending){
 const bed=section==='bed'
 put('chapter',bed?tr('第二章　·　远行','Chapter II  ·  On the road'):tr('番外　·　墨家工坊','Interlude  ·  Mohist workshop'))
 $('title').innerHTML=bed?tr('一榻好梦','A Bedtime<br> Story'):tr('一杆知轻重','A Fine<br> Balance')
 $('story').innerHTML=bed?tr('搬来美国的第一晚，外婆解开蓝布包。<br>“还记得这张榻吗？你小时候最爱躺在上面听故事。”','On our first night in America, Grandma unwraps the little bed where she used to tell me stories.'):tr('搬家前，外婆把三个包袱放在门前。<br>“都得带走。你猜猜，有多重？”','Before the move, Grandma sets three parcels by the door. “They’re all coming with us. Guess how heavy they are.”')
 document.title=$('title').textContent+' · SUNMAO'
 put('modeNote',bed?(hard?tr('自由拼装 · 辨认榫头，转动木料，两端试重','Match the joints, rotate each part and test both ends'):tr('展开折榻 · 装好六件木料，再试试两端','Open the frame, fit six pieces and test both ends')):(hard?tr('未知重量 · 选秤砣、找平衡、读出重量','Choose a weight, balance the beam and read the mass'):tr('三件行李 · 移动秤砣，让秤杆平衡','Three parcels · Slide the weight to balance the beam')))
 $('begin').innerHTML=svg(pending?'play':'box')+(pending?tr('继续','Continue'):bed?tr('打开布包','Unwrap the bed'):tr('开始称重','Weigh a parcel'))
 put('rotateLabel',bed?tr('拖动赏榻 · 双击复位','Drag to orbit · Double-tap to reset'):'')
 label('bedPoster',tr('折榻三维视图，拖动旋转','Folding daybed. Drag to rotate.'))
 if(!bed&&!$('scalePoster').childElementCount)$('scalePoster').innerHTML=Q.preview()
}
let delayRender=0
function draw(extra={}){
 if(phase==='home'&&section!=='chair'){if(section==='bed')J.poster();return}
 if(phase==='bed'){J.draw();return}
 if(phase==='balance'){Q.draw();return}
 if(phase==='hard'){H.draw();return}
 let playing=phase==='build'||phase==='test'
 let a={play:playing,on:playing?on:[0,1,2,3,4,5],dec,palace,selected,dist:1,showTarget:!!selected,lift:selected===3?1:0,turn:reversed?Math.PI:0,cat:phase==='win'?Math.max(0,(performance.now()-wonAt)/1000):null,...extra}
 V.paint(a)
}
function paintSoon(){if(!delayRender)delayRender=requestAnimationFrame(()=>{delayRender=0;if(!busy)draw()})}
window.addEventListener('resize',paintSoon)
function animate(ms,f){
 if(matchMedia("(prefers-reduced-motion: reduce)").matches){f(1);return Promise.resolve()}
 return new Promise(resolve=>{let start=performance.now();function step(now){
  const u=Math.min(1,Math.max(0,(now-start)/ms));f(u)
  u<1?requestAnimationFrame(step):resolve()
 }requestAnimationFrame(step)})
}
const ease=t=>t*t*(3-2*t)
const names=()=>zh?['后框','侧枨组','前框','椅面','靠背板','搭脑']:['Rear frame','Side rails','Front frame','Seat','Back panel','Top rail']
const cards=[3,5,1,4,2]
for(let i of cards){
 let btn=document.createElement('button');btn.className='piece';btn.id='part'+i;btn.dataset.i=i
 btn.innerHTML='<img alt="" draggable="false"><span></span>';btn.firstChild.src=icons[i===4&&dec?6:i];$('tray').append(btn)
}
function checkpoint(){
 saved=on.length>1?{on:on.slice(),reversed}:null
 save('config',saved)
}
function next(){return [1,2,3,4,5].find(i=>!on.includes(i))||0}
function put(id,v){$(id).textContent=v}
function label(id,str){$(id).setAttribute('aria-label',str);$(id).title=str}
function show(id,match){$(id).hidden=!match}
function strings(){
 const N=names()
 return {
  rails:tr('先把左右两对横木送进后框。一根低，一根高，榫头才不会撞在一起。','First, slide the two pairs of rails into the back legs. The lower rails sit at different heights so the tenons can pass.'),
  front:tr('把两条短腿连成的框推过来，让四个榫头同时入眼。','Bring the short legs up to the side rails. All four joints meet at once.'),
  board:tr('找出带两个方孔的那块木板。孔要朝向长腿，才能从上面套下去。','Find the seat. The two square holes need to line up with the tall posts at the back.'),
  back:tr('小时候，外婆就靠在这块板上讲故事。让花纹朝前，对准椅面的长槽。','Grandma used to lean against this carving as she told stories. Slot the carved panel into the seat.'),
  crest:tr('还差最上方的弯木。把它扣在两个后柱和靠背板上，锁住三枚榫头。','Lower the curved rail over both posts and the carved panel. Three tenons lock into place together.'),
  first:tr('箱盖里夹着外婆的字条：“先上侧枨，一颗钉子也不用。”选中木料，再点「装入」。','A note reads, “Side rails first. No nails.” Pick the rails, then tap Fit or drag them to the chair.'),
  early:tr('两框之间还少了横木。先给后框接上左右两对侧枨。','There is nothing to join the two frames yet. Fit the side rails to the back frame first.'),
  noframe:tr('前面还没有腿，椅面会悬空。先把较矮的前框合上。','The front of the seat would be left hanging. Fit the short front frame to the rails.'),
  noseat:tr('先留出上方的通道，让椅面的方孔套过两根后柱。','Keep the tops of the posts clear. The seat needs to slide down over them first.'),
  upside:tr('方孔朝前了，碰到了两根长柱。把椅面转半圈再试。','The holes are facing the short legs. Turn the seat halfway so it clears the tall posts.'),
  lock:tr('搭脑挡住了靠背板。点弯箭头取下搭脑，下框不用拆。','The top rail blocks the panel. Tap Undo to lift it off. You can leave the frame in place.'),
  ready:tr('方孔对准了，沿着两根后柱慢慢套下去。','The two holes now line up with the posts. Lower the seat into place.'),
  undo:tr('刚才那件已经取下。其余木件都在原位。','Last piece removed. The rest stayed in place.'),
  tip:tr('推得越高，越容易翻。还好扶住了！试着低一点。','That nearly tipped it! Pushing higher gives you more leverage. Try a lower point.'),
  press:tr('同样的力往后推，推哪里更不容易翻倒？','With the same gentle push, where is the chair less likely to tip backwards?'),
  blocked:tr('这条路被木料挡住了。试试先退一步。','Another piece is in the way. Undo the last step and try again.'),
  select:tr('已经对准。点「装入」或轻点椅子，让榫头滑入对应的卯眼。','Lined up. Tap Fit or tap the chair to slide the tenons into their sockets.'),
  turn:tr('注意两只方孔的位置。可以转动椅面，让它们对向后柱。','Look for two square holes. Turn the seat to line them up with the tall posts.'),
  fitted:tr('下框合拢了。','The frame is together. '),
  target:tr('下一件是','Next piece — ')+N[next()]+tr('。点下方亮起的木料。','. Tap the glowing piece below.'),
  tested:tr('试稳通过。门口传来了脚步声……','Steady. Footsteps at the door…')
 }
}
const tips=['','rails','front','board','back','crest']
function update(){
 B.dataset.phase=phase;B.classList.toggle('winter',palace);B.classList.toggle('resume',preferredSave())
 document.documentElement.lang=zh?'zh-CN':'en'
 const win=phase==='win',home=phase==='home',play=phase==='build',test=phase==='test',N=names(),n=next()
 document.title=tr('一椅归家 · 榫卯','A Seat for Grandma · SUNMAO')
 label('art',B.classList.contains('flat')?tr('木椅固定视图','Fixed chair view'):tr('木椅三维视图，拖动旋转','Chair view. Drag or use arrow keys to rotate.'))
 label('home',tr('回到首页，保留进度','Home and save progress'));label('lang',tr('Switch to English','切换至中文'))
 put('lang',tr('EN','中'));put('themeLbl',tr('换景','Scene'))
 label('theme',tr('换场景和纹样','Scenes & inlays'));label('how',tr('玩法与故事','How to play'));label('close',tr('关闭','Close'))
 label('hint',tr('提示','Hint'));label('undo',tr('退一步','Undo'));label('camera',tr('复位视角','Reset view'))
 label('sound',sound?tr('静音','Mute'):tr('开启音乐和音效','Enable music & sound'))
 $('sound').setAttribute('aria-pressed',String(sound));$('sound').innerHTML=svg(sound?'music':'mute')
 B.dataset.section=section
 show('bench',phase==='hard');show('art',section==='chair'&&phase!=='hard')
 show('journey',phase==='bed');show('scaleRoom',phase==='balance')
 show('book',home);show('goBed',win)
 show('bedPoster',home&&section==='bed');show('scalePoster',home&&section==='balance')
 if(home)pages()
 show('modes',home);show('welcome',home||win);show('build',play||test);show('tray',play);show('action',play&&!!selected);show('push',test)
 put('rotateLabel',B.classList.contains('flat')?tr('简版 · 固定视角','Lite mode · Fixed view'):tr('拖动赏椅 · 双击复位','Drag to turn  ·  Double-tap to reset'))
 if(phase==='bed'){document.title=tr('一榻好梦 · 远行','A Bedtime Story · SUNMAO');J.update();return}
 if(phase==='balance'){document.title=tr('权衡 · 墨家工坊','A Fine Balance · SUNMAO');Q.update();return}
 if(phase==='hard'){H.update();return}
 if(home||win){
  let pending=preferredSave()
  label('modes',tr('选择难度','Difficulty'))
  put('easyMode',tr('引导 · Easy','Easy'));put('hardMode',tr('挑战 · Hard','Hard'))
  $('hardMode').setAttribute('aria-pressed',String(hard));$('easyMode').setAttribute('aria-pressed',String(!hard))
  put('modeNote',hard?tr('八件木料 · 自己判断朝向、入口和顺序','8 pieces · Choose how, where and when to fit each one'):tr('五步拼装 · 跟着外婆的字条学榫卯','5 steps · Follow Grandma’s notes'))

  put('chapter',win?tr('第一章　·　团圆','Chapter I  ·  Complete'):tr('第一章　·　漂洋过海','Chapter I  ·  Across the sea'))
  $('title').innerHTML=win?tr('开饭了','Just in time'):tr('一椅归家','A Seat for <br>Grandma')
  $('story').innerHTML=win?tr('“外婆，您的椅子拼好啦！”<br>“那我坐哪儿呀？”外婆笑了。<br>小橘猫又抢了她的老位子。','“Grandma, your chair is ready!”<br>“Then where do I sit?” she laughs. Marmalade got there first.'):tr('今晚是搬来美国的第一顿团圆饭。<br>外婆的老椅子，还在漂洋过海的木箱里。','Our first dinner in America is tonight. Grandma’s chair is still in pieces.')
  $('begin').innerHTML=svg(win?'flip':pending?'play':'box')+(win?tr('再拼一次','Play again'):pending?tr('继续拼装','Continue'):tr('打开木箱','Open the crate'))
  if(hard&&win)put('chapter',H.score())
  $('goBed').innerHTML=tr('下一章 · 远行','Next · Daybed')+svg('arrow')
  $('begin').className=win?'bare':'lacquer'
  show('startOver',win||pending);put('startOver',win?tr('回到首页','Back home'):tr('重新开始','Start over'))
  if(section!=='chair')chapterHome(pending)
  return
 }
 put('status',test?tr('最后一步　·　试稳','Last step  ·  Balance'):tr('拼装　','Assembly  ')+String(on.length-1).padStart(2,'0')+' / 05')
 $('progress').innerHTML=Array.from({length:5},(_,i)=>'<i'+(i<on.length-1?' class="done"':'')+'></i>').join('')
 const L=strings()
 let title=test?tr('轻轻推一推','A gentle push'):tr(['','接上侧枨','合上前框','套下椅面','插入靠背','扣上搭脑'][n],['','Join the sides','Fit the front','Lower the seat','Add the back','Lock the top'][n])
 if(selected)title=N[selected]
 if(notice==='lock')title=tr('上面封住了','No way in')
 if(['early','noframe','noseat','blocked'].includes(notice))title=tr('顺序还不对','Out of order')
 put('task',title)
 let msg=notice?L[notice]:hinted?L.target:test?L.press:selected?(selected===3?(reversed?L.turn:L.ready):L.select):n===1?L.first:L[tips[n]]
 if(selected===1&&!notice)msg=tr('侧枨比前枨高一格。这样两枚榫头就能错开，藏进同一条腿里。','The side rails sit higher than the front rail. That way their tenons miss each other inside the leg.')
 if(selected===2&&!notice)msg=tr('四个榫头同时对准卯眼。轻轻一推，椅子就能自己站住了。','Four tenons meet four sockets. One push, and the chair can stand on its own.')
 if(selected===4&&!notice)msg=tr('木头背面，还有小时候你偷偷刻下的身高记号。把下端插进椅面。','Your childhood height marks are still on the back. Slot the lower end into the seat.')
 if(selected===5&&n===4&&!notice)msg=tr('搭脑会封住柱顶。想一想，靠背板还能从上面放进去吗？','The top rail closes off the posts. Will the back panel still be able to slide in?')
 put('message',msg)
 $('lines').className=['early','noframe','noseat','lock','upside','blocked','tip'].includes(notice)?'error':''
 show('undo',play);show('hint',play);$('undo').disabled=on.length===1&&!selected
 if(B.classList.contains('flat'))show('camera',false)
 $('undo').classList.toggle('mark',notice==='lock')
 $('fit').innerHTML=tr('装入','Fit')+svg('arrow')
 show('flip',selected===3);$('flip').innerHTML=svg('flip')+tr('转半圈','Turn 180°')
 put('high',tr('推搭脑','Top rail'));put('low',tr('推椅面','Seat edge'))
 for(let i of cards){
  let b=$('part'+i);b.disabled=on.includes(i);b.lastChild.textContent=N[i]
  b.classList.toggle('selected',selected===i);b.classList.toggle('suggest',!selected&&(hinted||n===1)&&i===n)
  b.setAttribute('aria-pressed',String(selected===i))
  label('part'+i,N[i]+(b.disabled?tr(' 已装好',' fitted'):''))
 }
 label('tray',tr('木箱里的零件','Pieces in the crate'))
}
function refresh(){update();draw()}
function lock(v){busy=v;B.setAttribute('aria-busy',String(v));B.classList.toggle('anim',v)}
function clear(){selected=0;hinted=false;notice=''}
function restart(){
 lock(false);phase='home';clear();on=[0];reversed=true;V.reset();refresh()
}
function soundOn(v){sound=v;save('music',sound);SunSound.set(v);update()}
async function begin(resume){
 if(busy)return
 if(sound)SunSound.set(true);fx('open');V.reset();clear()
 if(section==='bed'||section==='balance'){
  phase=section
  const level=section==='bed'?J:Q
  level.begin(!!resume,hard);refresh();return
 }
 if(hard){
  phase='hard';H.begin(resume);if(phase==='hard')refresh()
  return
 }
 phase='build'
 if(resume&&saved){on=saved.on.slice();reversed=!!saved.reversed;if(on.includes(5))notice='lock';if(on.length===6){phase='test';notice=''}}
 else {on=[0];reversed=true;checkpoint()}
 lock(true);update()
 if(!resume)await animate(820,u=>draw({burst:ease(u),lift:u*.96}))
 else await animate(200,()=>{})
 lock(false);refresh()
}
function why(i){
 if(on.includes(5)&&!on.includes(4))return 'lock'
 if(i!==next()&&!(i===5&&next()===4))return ['','','early','noframe','noseat'][next()+1]||'blocked'
 return ''
}
function select(i){
 if(busy||phase!=='build'||on.includes(i))return false
 fx('pick');clear()
 let err=why(i)
 if(err){notice=err;fx('mistake');refresh();if(!reduced)$('part'+i).animate?.([{translate:'0'},{translate:'-5px'},{translate:'4px'},{translate:'0'}],280);return false}
 selected=i;refresh();return true
}
function highlight(){if(reduced)return;
 const el=$('glimmer');el.hidden=true;void el.offsetWidth;el.hidden=false
}
async function fit(){
 if(!selected||busy||phase!=='build')return
 lock(true)
 const i=selected
 // Test moving the candidate back out along its insertion axis. For a reversed
 // seat the two through holes are at +Z, leaving solid wood at both rear posts.
 const ints=on.concat(i).flatMap(j=>grouping[j])
 let parts=ints.map(k=>model.parts[k])
 if(i===3&&reversed)parts=parts.map(p=>p.name==='椅面'?{...p,boxes:p.boxes.map(([x,y,z,X,Y,Z])=>[-X,y,-Z,-x,Y,-z])}:p)
 const conflict=obstruct(parts,grouping[i].map(j=>model.parts[j].name),i<3?4:0)
 if(conflict.hits.length){
   fx('mistake');notice=i===3?'upside':'blocked';update()
   await animate(490,u=>draw({dist:1-.095*Math.sin(Math.PI*u),bump:.075*Math.sin(Math.PI*u*4)}))
   lock(false);draw();return
 }
 fx('slide')
 await animate(i===3?980:610,u=>{
  let d=1-ease(u);draw({dist:d,lift:i===3?d:0,showTarget:false})
 })
 on.push(i);clear();fx('lock');highlight()
 if(i===5&&!on.includes(4))notice='lock'
 if(on.length===6)phase='test'
 checkpoint();lock(false);refresh()
}
async function turn(){
 if(busy||selected!==3)return
 lock(true);notice='';fx('slide');const initial=reversed?Math.PI:0
 await animate(480,u=>draw({turn:initial+Math.PI*ease(u)}))
 reversed=!reversed;lock(false);checkpoint();refresh()
}
function undo(){
 if(busy||phase!=='build')return
 if(!selected&&on.length>1){let i=on.pop();if(i===3)reversed=true;clear();notice='undo'}
 else clear()
 fx('slide');checkpoint();refresh()
}
async function push(high){
 if(busy||phase!=='test')return
 lock(true);fx('tap')
 // Constant horizontal push F/W = .32. Empty rigid chair on level ground.
 let height=high?model.height:7.62,edge=model.edge,torque=.32*height-edge
 let fail=torque>0
 if(fail){notice='tip';fx('mistake');update()}
 await animate(fail?1100:530,u=>draw({lean:(fail?.243:.012)*Math.pow(Math.sin(Math.PI*u),2)}))
 if(fail){lock(false);draw();return}
 notice='tested';update();fx('lock')
 await animate(650,()=>{})
 save('solved.chair'+(hard?'.hard':'.easy'),true)
 if(hard)H.finished();else {saved=null;save('config',null)}clear();V.reset();phase='win';wonAt=performance.now();update();fx('win')
 await animate(1000,u=>draw({cat:reduced?2:u}))
 lock(false);wonAt=performance.now()-1000;draw()
}
setInterval(()=>{if(!B.classList.contains('flat')&&!document.hidden&&!busy&&phase==='win'&&!reduced&&!$('modal').open)draw()},65)
for(let [id,v] of [['hardMode',true],['easyMode',false]])$(id).onclick=()=>{hard=v;save('hardMode',hard);keepChapterLink();fx('tap');update()}
$('goBed').onclick=()=>openPage('bed')
for(let [i,k] of ['cChair','cBed','cScale'].entries())$(k).onclick=()=>openPage(chapters[i])
$('begin').onclick=()=>begin(phase==='home'&&preferredSave())
$('home').onclick=()=>openPage(section)
$('startOver').onclick=()=>{if(busy)return;if(phase==='win')restart();else begin(false)}
$('lang').onclick=()=>{zh=!zh;save('zh',zh);update()}
$('sound').onclick=()=>{soundOn(!sound);if(sound)fx('pick')}
$('fit').onclick=fit;$('flip').onclick=turn
$('high').onclick=()=>push(true);$('low').onclick=()=>push(false)
$('undo').onclick=undo
$('camera').onclick=()=>{if(!busy){V.reset();fx('tap');draw()}}
$('hint').onclick=()=>{
 if(busy)return
 clear();fx('tap');hinted=true;if(on.includes(5))notice='lock';refresh()
}
function overlay(theme){
 if(busy)return
 let p=$('content'),m=$('modal')
 if(theme){
 p.innerHTML='<h2>'+tr('一窗两景','Set the scene')+'</h2><h3>'+tr('窗外','Setting')+'</h3><div class="choices">'+[0,1].map(i=>'<button id="s'+i+'"><img alt="" src="'+$(i?'palace':'garden').src+'">'+(i?tr('宫苑初雪','Palace snow'):tr('江南秋庭','Autumn garden'))+'</button>').join('')+'</div><h3>'+tr('木作嵌金','Furniture inlay')+'</h3><div class="choices">'+[0,1].map(i=>'<button id="d'+i+'"><canvas width="512" height="1024"></canvas>'+(i?tr('金凤朝日','Phoenix'):tr('祥云玉莲','Clouds & lotus'))+'</button>').join('')+'</div><button class="lacquer" id="ok">'+tr('选好了','Done')+'</button>'
 function mark(){
   for(let [k,v] of [['s',+palace],['d',dec]])for(let i of [0,1]){
    $(k+i).classList.toggle('on',i===v);$(k+i).setAttribute('aria-pressed',String(i===v))
   }
 }
 for(let i of [0,1]){
  drawInlay($('d'+i).firstChild.getContext('2d'),i)
  $('s'+i).onclick=()=>{palace=!!i;save('palace',palace);mark();fx('tap');refresh()}
  $('d'+i).onclick=()=>{dec=i;save('dec',i);mark();fx('pick');draw();$('part4').firstChild.src=icons[i?6:4]}
 }
 mark()
 }else{
 let h=tr(['漂洋过海','外婆带来的旧椅子没用一颗钉子。凸出的部分叫榫，凹进去的孔槽叫卯。试着让它们重新咬合。','从木箱里选一组，点「装入」。也可以把木料拖到椅子上。','拖动椅子查看榫眼。卡住时用灯泡找下一件，弯箭头可以退一步。','座面装反就转半圈。最后，试试往后推哪一处更稳。','返回首页会保留已拼进度。这里的木作和空载试推都经过简化，仅供游戏体验。','回到庭院'],['A chair from home','A wooden peg called a tenon fits into a matching socket called a mortise. This is sǔnmǎo, the joinery that holds Grandma’s chair together without nails.','Pick a piece and tap Fit, or drag it to the chair.','Drag to look around. The light bulb reveals the next piece. The curved arrow undoes a move.','Turn the seat if the holes face the wrong way. Finish with a gentle push.','Home saves your progress on this device when storage is available. The furniture and balance test are simplified for play.','Back to the game'])
 if(section==='bed')h=J.help();else if(section==='balance')h=Q.help();else if(hard&&phase!=='win')h=H.help();else if(B.classList.contains('flat'))h[3]=tr('当前浏览器使用固定视图。灯泡提示下一件，弯箭头能退一步。','This browser uses a fixed view. Use the bulb for a hint and the curved arrow to undo.')
 p.innerHTML='<h2>'+h[0]+'</h2><p>'+h[1]+'</p><ol><li>'+h.slice(2,5).join('</li><li>')+'</li></ol><small>'+h[5]+'</small><button class="lacquer" id="ok">'+h[6]+'</button>'
 }
 $('ok').onclick=()=>m.close();m.showModal();fx('tap')
}
$('theme').onclick=()=>overlay(true);$('how').onclick=()=>overlay(false);$('close').onclick=()=>$('modal').close()
$('modal').onclick=e=>{if(e.target===$('modal'))$('modal').close()}
let drag=null,lastTap=0
const art=$('art')
art.onpointerdown=e=>{
 if(busy||!e.isPrimary)return
 drag={x:e.clientX,y:e.clientY,a:V.cameraState.angle,h:V.cameraState.up,moved:false};art.setPointerCapture(e.pointerId)
}
art.onpointermove=e=>{
 if(!drag||busy)return
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)<5)return
 drag.moved=true
 V.cameraState.angle=drag.a+dx*.009
 V.cameraState.up=Math.max(.06,Math.min(.62,drag.h+dy*.005))
 paintSoon()
}
art.onpointerup=e=>{
 if(drag&&!drag.moved&&!busy){
   if(selected)fit()
   else if(Date.now()-lastTap<320){V.reset();draw()}
   lastTap=Date.now()
 }drag=null
}
art.onpointercancel=()=>{drag=null}
art.onkeydown=e=>{
 if(!e.key.startsWith('Arrow')||busy)return;e.preventDefault()
 let k=V.cameraState;k.angle+=(e.key==='ArrowRight'?.2:e.key==='ArrowLeft'?-.2:0)
 k.up=Math.max(.06,Math.min(.62,k.up+(e.key==='ArrowDown'?.06:e.key==='ArrowUp'?-.06:0)));draw()
}
document.addEventListener('keydown',e=>{
 if(e.repeat||busy||$('modal').open)return
 if(phase==='bed'){J.key(e);return}
 if(phase==='balance'){Q.key(e);return}
 if(phase==='hard'){H.key(e);return}
 if(e.key==='Escape'&&selected){clear();refresh()}
 if(phase==='build'){
  if(e.code==='KeyR')turn()
  if(e.code==='KeyZ')undo()
  if(e.code==='KeyH')$('hint').click()
  if(/^[1-5]$/.test(e.key))select(cards[+e.key-1])
  if(e.key==='Enter'&&selected&&e.target.tagName!=='BUTTON')fit()
 }
})
for(let i of cards){
 const btn=$('part'+i)
 let suppress=0
 btn.onpointerdown=e=>{
  if(busy||!e.isPrimary||e.button!==0)return
  pick={x:e.clientX,y:e.clientY,i,moved:false};btn.setPointerCapture(e.pointerId)
 }
 btn.onpointermove=e=>{
  if(!pick||busy||pick.i!==i)return
  if(!pick.moved&&Math.hypot(e.clientX-pick.x,e.clientY-pick.y)>8){
   pick.moved=true;$('pointer').innerHTML='<img alt="" src="'+btn.firstChild.src+'">';show('pointer',true)
  }
  $('pointer').style.left=e.clientX+'px';$('pointer').style.top=e.clientY+'px'
 }
 btn.onpointerup=e=>{
  if(!pick)return
  if(pick.moved){suppress=Date.now()+420;show('pointer',false)
    if(e.clientY<$('tray').getBoundingClientRect().top-10&&e.clientY>innerHeight*.09&&select(i))fit()
  }
  pick=null
 }
 btn.onpointercancel=()=>{show('pointer',false);pick=null}
 btn.onclick=()=>{if(Date.now()>suppress)select(i)}
}
refresh()
})()
