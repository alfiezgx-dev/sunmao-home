'use strict'
/* One independent workbench. A pose is per piece. A camera is per player.
   The assembly history is also the undo stack. */
function HardGame({model,tr,fx,get,save,svg,animate,lock,refresh,active,disabled,style,complete}){
 const $=id=>document.getElementById(id),put=(k,v)=>$(k).textContent=v
 const label=(k,v)=>{$(k).setAttribute('aria-label',v);$(k).title=v}
 const rules=HardRules(model), rack=[6,3,8,2,7,5,1,4]
 const names=()=>tr(['后框','左牙条','右牙条','左横枨','右横枨','前框','椅面','靠背板','搭脑'],['Rear frame','Left apron','Right apron','Left rail','Right rail','Front frame','Seat','Back panel','Top rail'])
 const sides=()=>tr(['上','下','左','右','前','后'],['Top','Below','Left','Right','Front','Back'])
 const axisName=a=>tr({x:'竖翻',y:'横转',z:'侧滚'},{x:'Pitch',y:'Yaw',z:'Roll'})[a]
 const legal=new Set([rules.identity.join()])
 for(const pose of legal)for(const axis of 'xyz')legal.add(rules.turn(pose.split(',').map(Number),axis).join())
 function valid(s){
  if(!Array.isArray(s?.on)||s.on[0]!==0||s.on.length>9||new Set(s.on).size!==s.on.length)return false
  if(!Array.isArray(s.rot)||s.rot.length!==9||!s.rot.every(r=>Array.isArray(r)&&r.length===9&&r.every(Number.isInteger)&&legal.has(r.join())))return false
  if(![s.misses,s.hints].every(n=>Number.isSafeInteger(n)&&n>=0))return false
  return s.on.slice(1).every((i,t)=>rack.includes(i)&&rules.check(s.on.slice(0,t+1),i,s.rot[i],i<=5?4:0).ok)
 }
 let state=get('hardSave',null)
 if(!valid(state))state=null
 let view=null,on,rot,hints,misses,id=0,dir=-1,notice=null,level=0,lastStyle=-1
 const open=()=>active()&&!disabled()
 const check=()=>id&&dir>=0?rules.check(on,id,rot[id],dir):null
 const blocked=()=>on.includes(5)&&![1,2,3,4].every(n=>on.includes(n))?5:on.includes(8)&&!on.includes(7)?8:0
 function checkpoint(){
   state={on:on.slice(),rot:rot.slice(),hints,misses,id,dir}
   save('hardSave',state)
 }
 function scramble(i){
   if(!i)return rules.identity
   // Leave one to three positive quarter-turns to discover. Do not start
   // a symmetric piece in an already valid pose.
   let r
   do{
    r=rules.identity
    for(let n=1+Math.floor(Math.random()*3);n>0;n--)r=rules.turn(r,'xyz'[Math.floor(Math.random()*3)],-1)
   }while(!rules.shortest(i,r).length)
   return r
 }
 function clear(){notice=null;level=0}
 function begin(resume){
   clear();closeLens();gesture=null
   if(resume&&state){
    on=state.on.slice();rot=state.rot.slice();hints=state.hints;misses=state.misses
    id=rack.includes(state.id)&&!on.includes(state.id)?state.id:0
    dir=id&&Number.isInteger(state.dir)&&rules.offsets[state.dir]?state.dir:-1
    if(on.length===9){complete();return}
    if(blocked())notice={type:'warning',piece:blocked()}
   }else{
    on=[0];rot=rules.groups.map((_,i)=>scramble(i));id=0;dir=-1;hints=misses=0
    save('hardSave',null);state=null
   }
   if(!view)view=new BenchView(model,rules)
   view.reset()
 }
 function paintIcons(){
   if(lastStyle===style())return
   view.decorate(style())
   for(const i of rack)if(i===7||lastStyle<0)$('wood'+i).firstChild.src=view.icon(i)
   lastStyle=style()
 }
 function draw(extra={}){
   if(!active()||!view||!$('whole').clientHeight)return
   paintIcons()
   const r=check(),error=notice?.type==='bad',good=notice?.type==='good'
   const from=r?.from||0
   view.draw({on,id,dir,rotation:rot[id],mark:error?r?.point:good?notice.point:null,
     hit:error?r?.hit:null,bad:error,good,dec:style(),from,distance:error?r.stop+.08:from,...extra})
 }
 function pick(i){
   if(!open()||on.includes(i)&&i!==0)return
   clear();id=i;dir=-1;view.view.zoom=1;fx(i?'pick':'tap');checkpoint();refresh()
 }
 function choose(d){
   if(!open()||!id)return
   clear();dir=d;view.view.zoom=1;fx('tap');checkpoint();refresh()
 }
 async function spin(axis,sign=1){
   if(!open()||!id)return
   lock(true);clear();update();fx('tap')
   try{
    await animate(235,u=>draw({fast:true,dir:-1,spin:{axis,angle:sign*u*u*(3-2*u)*Math.PI/2}}))
    rot[id]=rules.turn(rot[id],axis,sign);checkpoint()
   }finally{lock(false);refresh()}
 }
 async function fit(){
   if(!open()||!id||dir<0)return
   const r=check()
   lock(true);clear();update();fx('slide')
   try{
     await animate(530,u=>draw({fast:true,moving:true,distance:r.from+(r.stop-r.from)*u*u*(3-2*u)}))
     if(!r.ok){
      misses++;fx('mistake');notice={type:'bad',reason:r.reason,piece:r.hit}
     }else{
      fx('lock');on.push(id)
      notice={type:r.warning?'warning':'good',piece:id,point:r.point}
      id=0;dir=-1;view.view.zoom=1
     }
     checkpoint()
     if(on.length===9){update();draw();await animate(380,()=>{});complete()}
   }finally{lock(false);refresh()}
 }
 function remove(piece){
   if(!open()||!piece||!on.includes(piece))return
   // Only the latest fit or a prematurely closed frame/rail can be lifted.
   if(piece!==on[on.length-1]&&!(piece===8&&!on.includes(7))&&!(piece===5&&![1,2,3,4].every(n=>on.includes(n))))return
   on=on.filter(n=>n!==piece);clear();notice={type:'lift',piece}
   fx('slide');checkpoint();refresh()
 }
 function clue(){
   if(!open())return
   if(level===2){clear();refresh();return}
   hints++;level++;notice={type:'hint'};fx('tap');checkpoint();refresh()
 }
 function tips(){
  const N=names(),obstacle=blocked(),missing=()=>[1,2,3,4,5,6,7,8].find(n=>!on.includes(n))
  if(level===1){
    if(obstacle)return tr('检查封口的木料。它下面还有空着的卯眼吗？','Look under the piece that closed the frame. Any unused sockets?')
    if(!id||id<=4)return tr('看看后腿内侧。高低两处卯眼，哪一处更长？','Compare the two sockets on each rear leg. Which one is taller?')
    if(id===5)return tr('前腿一合，侧面的榫头就没地方滑进去了。','Once the front legs close, side tenons have no room to slide in.')
    if(id===6)return tr('两处方孔要绕过长柱。藤面朝上，看看柱顶是否通畅。','The two cutouts go around the long posts. Is the path clear above them?')
    if(id===7)return tr('花纹朝着坐下的人。下端的榫头要插进哪块木料？','The inlay faces the sitter. What receives the tenon at the bottom?')
    return tr('看看搭脑底下的三个卯眼，三个榫头都到齐了吗？','Find the three sockets underneath. Are all three tenons in place?')
  }
  if(obstacle)return tr('先取下'+N[obstacle]+'，再检查空着的卯眼。','Remove the '+N[obstacle].toLowerCase()+' to reopen the sockets.')
  let n=missing()
  if(!id||id>4&&id!==n)return tr('可以先试试'+N[n]+'。','Try the '+N[n].toLowerCase()+' next.')
  const turns=rules.shortest(id,rot[id]).map(axisName)
  return (turns.length?turns.join(' → '):tr('朝向正确','Orientation ready'))+tr('，从'+sides()[id<=5?4:0]+'方装入。','. Insert from the '+sides()[id<=5?4:0].toLowerCase()+'.')
 }
 function feedback(){
   const N=names(),piece=notice?.piece,n=N[piece],type=notice?.type
   if(type==='hint')return [level===1?tr('外婆的提示 · 1/2','Grandma’s hint · 1/2'):tr('再具体一点 · 2/2','A closer hint · 2/2'),tips()]
   if(type==='lift')return [tr('已取下'+n,n+' removed'),tr('卯眼重新露出来了，其他木料都在原位。','The socket is clear again. Everything else stays in place.')]
   if(type==='warning')return [tr('装上了，但封口可能太早了','It fits, but check the order'),piece===5?tr('前框合上了。还有侧面的榫头没装吗？','The front frame is closed. Are any side tenons still loose?'):tr('搭脑扣住了长柱。还有木料需要从柱顶套入吗？','The top rail caps the posts. Does anything else need to slide over them?')]
   if(type==='good')return [tr(n+'已咬合',n+' fitted'),piece===6?tr('翻过椅面时，你认出了小时候划的那道小船。','Under the seat, a little boat you scratched there as a child.'):piece===7?tr('金纹迎着光，恰好是外婆最喜欢的样子。','The gold catches the light, just the way Grandma likes it.'):tr('转动椅架，看看还空着哪些卯眼。','Turn the chair and look for the open sockets.')]
   if(type==='bad'){
    switch(notice.reason){
     case 'support':return [tr('顺序不对 · 还缺支撑','Out of order · Missing support'),id===5?tr('前后框之间还是空的，榫头没有着落。','Nothing connects the front and rear frames yet.'):id===6?tr('椅面下还有空边，四角还没托稳。','The seat needs a complete supporting frame.'):tr('靠背下端悬空了，找找承接它的卯眼。','The lower tenon has no socket to sit in yet.')]
     case 'sealed':return [tr('顺序不对 · '+n+'挡住了',n+' fitted too early'),piece===5?tr('两头都封住了，横向的榫头无法滑入。','Both ends are closed. The side tenons cannot slide in.'):tr('长柱顶端已经封住，木料通不过。','The capped posts block the opening above.')]
     case 'face':return [tr('正反面颠倒了','Facing the wrong way'),id===7?tr('靠背的金纹藏到了椅背后面。','The gilded inlay is facing away from the sitter.'):id===8?tr('红穗挂反了。想想开箱前，它垂在哪一端？','The tassel is on the other end. Remember the chair before you opened the crate?'):tr('看看金线和纹饰，哪面应该露在外面？','Check the gold trim. Which face should be on display?')]
     case 'orientation':return [tr('朝向不合','Turn the wood'),tr('对比榫头和卯眼的长短边，再转一转木料。','Match the long edges of the tenon and socket. Turn the loose piece.')]
     case 'direction':return [tr('入口不通','Wrong entry side'),tr('朝向对了。保持木料不动，换个方向试试。','The piece is aligned. Keep its angle and approach from another side.')]
    }
   }
   if(id)return dir<0?[tr('观察榫头','Study the tenon'),tr('滑动小窗或按键转动木料，再选装入方向。','Swipe the small view or use the turn buttons. Choose an entry side.')]:[tr('从'+sides()[dir]+'方装入',['From above','From below','From the left','From the right','From the front','From the back'][dir]),tr('金箭头是推入方向。转动椅架，看看榫头能否对准。','The gold arrow shows the path. Turn the chair to check the fit.')]
   return null
 }
 function update(){
   const N=names()
   $('bench').classList.toggle('holding',!!id)
   $('benchintro').hidden=!!id;$('console').hidden=!id
   put('hardcount','Hard  ·  '+(on.length-1)+' / 8')
   $('hardsteps').innerHTML=rack.map((_,i)=>'<i'+(i<on.length-1?' class="done"':'')+'></i>').join('')
   label('backstep',tr('撤下上件','Undo last fit'));$('backstep').disabled=on.length<=1
   label('clue',level===1?tr('再给点提示','More help'):level===2?tr('收起提示','Hide hint'):tr('提示','Hint'))
   label('recenter',tr('复位视角','Reset view'))
   label('whole',tr('拖动观察椅架，双击复位','Drag to orbit the chair. Double-tap to reset.'))
   label('focusWood',tr('左右滑动横转，上下滑动竖翻','Swipe to turn the loose piece'))
   $('facing').lastChild.textContent=tr('椅前','Front')
   put('viewhint',tr('拖动观察 · 长按放大','Drag to orbit · Hold to magnify'))
   put('introKicker',tr('外婆的木箱','Grandma’s crate'))
   put('introTitle',on.length===1?tr('这回，你来掌眼','Your turn to choose'):tr('下一件，装什么？','What fits next?'))
   put('introText',tr('拖动椅架看卯眼，长按放大。从木箱里挑一件。转一转手里的木料，想想榫头该从哪边进去。','Drag to find the sockets. Hold to magnify. Pick a piece, turn it in your hands and decide which way it slides in.'))
   label('rack',tr('从木箱中选一件','Pick a piece from the crate'))
   for(const i of rack){
     const b=$('wood'+i)
     b.disabled=on.includes(i);b.lastChild.textContent=N[i]
     b.setAttribute('aria-pressed',String(i===id))
     label(b.id,N[i]+(b.disabled?tr(' 已装好',' fitted'):''))
   }
   put('held',N[id]);$('stow').innerHTML=tr('换一件','Swap')+svg('close')
   for(const a of 'xyz'){
     put('rot'+a,axisName(a)+' 90°');label('rot'+a,axisName(a)+' 90° ('+a.toUpperCase()+')')
   }
   put('fromSide',tr('从哪边装入？','Entry side'));put('directionNote',tr('以椅子为准','Relative to chair'))
   label('dirs',tr('选择装入方向','Choose an entry side'))
   sides().forEach((v,i)=>{put('dir'+i,v);$('dir'+i).setAttribute('aria-pressed',String(i===dir))})
   $('tryFit').innerHTML=tr('试着装入','Try fit')+svg('arrow');$('tryFit').disabled=dir<0
   let f=feedback()
   $('resultbox').hidden=!f
   if(f){
    put('feedbackHead',f[0]);put('feedbackBody',f[1]);$('resultbox').dataset.kind=notice?.type||'normal'
    const lift=notice?.reason==='sealed'||notice?.type==='warning'||level===2&&!!blocked()
    $('unblock').hidden=!lift
    if(lift)put('unblock',tr('取下','Remove ')+N[level===2?blocked():notice.piece])
   }
   $('clue').classList.toggle('lit',level>0)
 }
 for(const i of rack){
   const b=document.createElement('button')
   b.id='wood'+i;b.innerHTML='<img alt="" draggable="false"><span></span>';b.onclick=()=>pick(i);$('rack').append(b)
 }
 for(let d=0;d<6;d++){
   const b=document.createElement('button');b.id='dir'+d;b.onclick=()=>choose(d);$('dirs').append(b)
 }
 for(const a of 'xyz')$('rot'+a).onclick=()=>spin(a)
 $('stow').onclick=()=>pick(0)
 $('tryFit').onclick=fit;$('backstep').onclick=()=>remove(on.at(-1));$('clue').onclick=clue
 $('unblock').onclick=()=>remove(level===2?blocked():notice?.piece)
 $('recenter').onclick=()=>{if(open()){view.reset();fx('tap');draw()}}
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
 let gesture=null,tapTime=0,renderId=0,holdTimer=0
 const magnifier=$('loupe')
 function closeLens(){
   clearTimeout(holdTimer);magnifier.hidden=true
 }
 function inspectAt(x,y){
   const source=$('whole'),r=source.getBoundingClientRect()
   const size=Math.min(188,r.width*.41,r.height*.55),sx=source.width/r.width,sy=source.height/r.height
   const ctx=magnifier.getContext('2d')
   const u=clamp(x-r.left,0,r.width),v=clamp(y-r.top,0,r.height),span=size/2.85
   ctx.clearRect(0,0,360,360)
   ctx.drawImage(source,(u-span/2)*sx,(v-span/2)*sy,span*sx,span*sy,0,0,360,360)
   magnifier.style.width=magnifier.style.height=size+'px'
   magnifier.style.left=clamp(u-size/2,2,r.width-size-2)+'px'
   magnifier.style.top=clamp(v>size+20?v-size-17:v+17,2,r.height-size-2)+'px'
   magnifier.hidden=false
 }
 $('whole').oncontextmenu=e=>e.preventDefault()

 for(const el of [$('focusWood'),$('whole')]){
  el.onpointerdown=e=>{
    if(!open()||!e.isPrimary)return
    closeLens()
    gesture={x:e.clientX,y:e.clientY,...view.view};el.setPointerCapture(e.pointerId)
    if(el===$('whole'))holdTimer=setTimeout(()=>{if(open()&&gesture)inspectAt(gesture.x,gesture.y)},370)
  }
  el.onpointermove=e=>{
    if(!open()||!gesture||!e.isPrimary||el!==$('whole'))return
    if(!magnifier.hidden){inspectAt(e.clientX,e.clientY);return}
    if(Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>5)clearTimeout(holdTimer)
    const v=view.view
    v.az=gesture.az+(e.clientX-gesture.x)*.011;v.el=clamp(gesture.el+(e.clientY-gesture.y)*.009,-1.23,1.3)
    if(!renderId)renderId=requestAnimationFrame(()=>{renderId=0;if(open())draw({fast:true})})
  }
  el.onpointerup=e=>{
   if(!e.isPrimary)return
   const enlarged=!magnifier.hidden
   closeLens()
   if(!gesture||!open()||enlarged){gesture=null;return}
   const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;gesture=null
   if(el===$('whole')){
    if(Math.hypot(dx,dy)<6){
      if(Date.now()-tapTime<350)view.reset()
      tapTime=Date.now()
    }
    cancelAnimationFrame(renderId);renderId=0;draw()
   }else if(Math.hypot(dx,dy)>16)Math.abs(dx)>Math.abs(dy)?spin('y',Math.sign(dx)):spin('x',-Math.sign(dy))
  }
  el.onpointercancel=()=>{gesture=null;closeLens()}
 }
 $('whole').onwheel=e=>{if(open()){e.preventDefault();view.view.zoom=clamp(view.view.zoom*Math.exp(-e.deltaY*.0012),.75,1.9);draw()}}
 function key(e){
   if(e.metaKey||e.ctrlKey||e.altKey)return
   const k=e.key.toLowerCase(),v=view.view
   if('xyz'.includes(k)&&k.length===1)spin(k,e.shiftKey?-1:1)
   else if(k==='h')clue()
   else if(k==='escape'&&id)pick(0)
   else if(k==='u')remove(on.at(-1))
   else if(k==='f')fit()
   else if(k.startsWith('arrow')){
    e.preventDefault();v.az+=k==='arrowright'?.23:k==='arrowleft'?-.23:0
    v.el=clamp(v.el+(k==='arrowup'?.13:k==='arrowdown'?-.13:0),-1.23,1.3);draw()
   }
 }
 function help(){return tr([
   '自己掌眼','木箱里只有后框是完整的。这一次，外婆把八件木料交给你。凸出来的是榫，凹进去的是卯。',
   '拖动大图看椅架，长按放大，双击复位。选一件木料，滑动小窗或按三个转动键，每次转 90°。',
   '选择从椅子的哪一侧装入，沿金箭头试装。红圈标出受阻处或要检查的接头。还原老椅时，记得看金纹和红穗的位置。',
   '能合上的木料也可能把路封住。可以撤回上件，或单独取下挡路的木料。点灯泡先看线索，再点看具体做法。',
   'X / Y / Z 转木料，方向键转视角，F 试装，U 撤回，H 提示。拼装进度保存在本机。模型及试稳均为游戏简化。','回到木箱'
 ],[
   'Your turn at the bench','Grandma left the rear frame intact. Fit the eight loose pieces by matching each projecting tenon to its socket, the mortise.',
   'Drag the large view to orbit, hold to magnify and double-tap to reset. Pick a piece, then swipe its small view or use the buttons to turn it by 90°.',
   'Choose a side of the chair and try sliding the piece along the gold arrow. Red marks contact or a joint to check. Match the original inlay and tassel too.',
   'A piece may fit too soon and close off another joint. Undo the last fit or remove just the obstruction. Tap the bulb twice for a more specific clue.',
   'X / Y / Z turn wood. Arrow keys orbit. F tries a fit, U undoes, H gives a hint. Progress saves locally. Assembly and balance are simplified for play.','Back to the crate'
 ])}
 return {begin,draw,update,key,help,hasSave:()=>!!state,finished(){state=null;save('hardSave',null)},
   score:()=>tr('挑战完成 · '+misses+' 次试错 · '+hints+' 次提示','Hard · '+misses+(misses===1?' miss':' misses')+' · '+hints+(hints===1?' hint':' hints'))}
}
