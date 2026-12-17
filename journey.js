/* Journey. The visual pose interpolates two legal states. Only the pure
   fold rules can change a joint. Rejected moves leave the build intact. */
function JourneyGame({tr,fx,get,save,svg,animate,lock,refresh,active,disabled,style,home}){
 const $=n=>document.getElementById(n),txt=(k,v)=>$(k).textContent=v
 const label=(k,v)=>{$(k).setAttribute('aria-label',v);$(k).title=v}
 const rules=FoldRules(),order=[4,3,0,1,2,5]
 const preset={...rules.fresh(),wings:[true,true],feet:[true,true],fitted:Array(6).fill(true)}
 const keyName=h=>'bedV1'+(h?'Hard':'Easy')
 const ends=()=>tr(['青玉端','朱砂端'],['Jade end','Red end'])
 const names=()=>tr(['青玉枨','朱砂枨','青边席','朱边席','高围屏','矮围屏'],['Jade brace','Red brace','Jade mat','Red mat','Tall screen','Low screen'])
 let view=null,h=false,s,b=0,id=-1,notice=null,block=-1,hint=0,steps=[],misses=0,hints=0,art=-1
 let cached=[read(false),read(true)]
 function read(hard){
  const v=get(keyName(hard),null)
  if(!rules.valid(v?.s)||![0,1].includes(v.b)||!Number.isInteger(v.id)||v.id< -1||v.id>5||!hard&&v.s.turns.some(Boolean))return null
  if(v.id>=0&&(v.s.fitted[v.id]||v.s.step!=='build'))return null
  if(![v.misses,v.hints].every(x=>Number.isSafeInteger(x)&&x>=0))return null
  return v
 }
 function store(){
   const out=s.step==='done'?null:{s,b,id,misses,hints}
   cached[+h]=out;save(keyName(h),out)
 }
 const clickable=()=>active()&&!disabled()
 const ready=()=>s.step==='rest'||s.step==='done'
 const capture=()=>({s,b,id})
 function clear(){notice=null;hint=0;block=-1}
 function mount(){if(!view)view=new BedView()}
 function reset(){view?.reset()}
 function begin(resume,hard){
   mount();reset();h=hard;clear();steps=[]
   let v=resume&&cached[+h]
   s=v?v.s:rules.fresh(h);b=v?v.b:0;id=v?v.id:-1
   hints=v?v.hints:0;misses=v?v.misses:0
   if(!v){cached[+h]=null;save(keyName(h),null)}
 }
 function poster(){
   mount();view.paint($('bedPoster'),preset,{hero:true,style:style()})
 }
 function draw(extra={}){
   if(!active()||!view)return
   if(art!==style()){
    art=style()
    for(let i of order)$('bWood'+i).firstChild.src=view.icon(i,art)
   }
   view.paint($('bedScene'),s,{style:style(),id,b,showPoint:!!notice?.error,...extra})
 }
 function choose(j){
   if(!clickable()||ready())return
   b=j;clear();store();fx('tap');refresh()
 }
 function select(i){
   if(!clickable()||ready())return
   clear()
   if(s.fitted[i]){b=i%2;id=-1;act('take',i);return}
   if(s.step==='pack')return
   id=id===i?-1:i
   if(!h&&id>=0)b=i%2
   fx('pick');store();refresh()
 }
 function undo(){
   if(!clickable()||!steps.length||ready())return
   const prev=steps.pop();s=prev.s;b=prev.b;id=prev.id
   clear();notice={why:'undo'};store();fx('slide');refresh()
 }
 const ease=t=>t*t*(3-2*t)
 async function act(kind,i=id,reverse=false){
   if(!clickable())return
   if(kind==='take'&&i>=0)b=i%2
   const r=rules.attempt(s,{kind,b,i,reverse}),prev=capture()
   clear();lock(true)
   try{
    if(kind==='load'&&['sag','tip'].includes(r.why)||kind==='load'&&r.ok){
      fx('slide')
      await animate(1110,t=>{
        const impact=ease(Math.min(1,Math.max(0,(t-.33)*6)))*(1-ease(Math.max(0,(t-.70)/.30)))
        const rebound=Math.sin(Math.min(1,Math.max(0,(t-.35)/.42))*Math.PI*2)
        draw({load:Math.max(.001,Math.min(1,t/.35,(1-t)/.26)),tilt:r.why==='tip'?impact*.206:0,
          sag:r.why==='sag'?.44*impact:rebound*.035,fast:true})
      })
    }else if(kind==='fit'&&id>=0||kind==='take'&&r.ok){
      fx('slide')
      const take=kind==='take'
      await animate(r.ok?460:480,t=>draw({id:i,drop:r.ok?(take?1-ease(t):ease(t)):.54*Math.sin(t*Math.PI),fast:true}))
    }else if(r.ok&&kind==='turn'){
      fx('tap')
      await animate(235,t=>draw({spin:(reverse?-1:1)*ease(t),fast:true}))
    }else if(r.ok&&(kind==='wing'||kind==='leg')){
      const field=kind==='wing'?'wings':'feet',start=+s[field][b],end=+r.s[field][b]
      fx('slide');await animate(kind==='wing'?680:470,t=>draw({[kind]:start+(end-start)*ease(t),fast:true}))
    }
    if(!r.ok){
      misses++;fx('mistake');block=r.blocker;notice={why:r.why,error:true,i}
      store();return
    }
    if(kind==='pack')steps=[]
    else {steps.push(prev);if(steps.length>48)steps.shift()}
    s=r.s;notice=kind==='turn'?null:{why:r.note,i}
    if(kind==='fit'||kind==='take'||kind==='pack')id=-1
    if(kind==='pack'){b=0;reset()}
    if(r.note==='premature')block=i
    if(ready()){
      clear();id=-1;steps=[];reset()
      save('solved.bed'+(h?'.hard':'.easy'),true)
      store();fx('win');update()
      if(s.step==='rest')await animate(780,t=>draw({hop:t,fast:true}))
    }else{
      if(kind!=='turn')fx('lock')
      store()
    }
   }finally{lock(false);refresh()}
 }
 function advise(){
   if(!clickable()||ready())return
   hint=(hint+1)%3;if(hint)hints++
   notice=null;block=-1;fx('tap');store();refresh()
 }
 function nextStep(){
   if(id<0)return rules.suggest(s,b)
   const end=id%2
   if(end!==b)return {kind:'switch',b:end}
   if(!s.wings[b]||(id<2&&s.fitted[b+2])||(id>=2&&id<4&&!s.fitted[b]))
     return {kind:'drop',b}
   return {kind:rules.aligned(id,s.turns[id])?'fit':'turn',i:id,b}
 }
 function instruction(t){
   const n=names()[t.i],side=ends()[t.b]
   if(t.kind==='switch')return tr('换到'+side+'，颜色要对上。','Switch to the '+side.toLowerCase()+' to match the colour.')
   if(t.kind==='drop'){
    if(!s.wings[b])return tr('先放回木料，把这一翼展开。','Put the piece back and open this wing first.')
    if(id<2)return tr('放回横枨，揭开挡住槽口的席面。','Put the brace back and lift the mat covering its slot.')
    return tr('先放回席面，装好底下的横枨。','Put the mat back and fit the brace underneath first.')
   }
   if(t.kind==='wing')return s.wings[t.b]?tr('向内合起床翼。','Fold up the wing.'):tr('先把这一翼放平。','Lower the wing until flat.')
   if(t.kind==='leg')return s.feet[t.b]?tr('把床足收进框底。','Tuck the legs under the frame.'):tr('转出藏在底下的床足。','Swing the feet out from underneath.')
   if(t.kind==='load')return tr('放上锦枕，试一试这边稳不稳。','Test this end with the bolster.')
   if(t.kind==='take')return tr('点木箱里的「'+n+'」，把它取下。','Tap '+n+' in the tray to lift it out.')
   if(t.kind==='turn'){
    let k=1;while(!rules.aligned(t.i,(s.turns[t.i]+k)%4))k++
    return tr((id===t.i?'':'选「'+n+'」，')+'横转 '+k+' 次再装入。',(id===t.i?'':'Select '+n+'. ')+'Turn '+k+(k===1?' time':' times')+' and fit.')
   }
   return tr('把「'+n+'」从上方装入。','Lower the '+n.toLowerCase()+' into place.')
 }
 function message(){
   const N=names(),side=ends()[b],why=notice?.why,i=notice?.i,pack=s.step==='pack'
   if(s.step==='rest')return tr(['今夜好梦','外婆才讲到第二句，小橘已经占了最暖的位置。明天，带着这张榻去社区教大家做木工吧。'],['A story for two','Grandma is two lines in and Marmalade has the warmest spot. Tomorrow we’ll take the bed to the community workshop.'])
   if(s.step==='done')return tr(['收好，出发！','两翼收拢，木料回到布包里。你摸到一杆旧秤，想起出发前和外婆称行李的那天。'],['Ready to go','A small scale slips out of the bundle. You remember weighing the luggage with Grandma before the move.'])
   const t=nextStep()
   if(hint===2)return [tr('再具体一点 · ','Next step · ')+ends()[t.b],instruction(t)]
   if(hint===1)return [tr('外婆的提示 · 1/2','Grandma’s hint · 1/2'),pack?
     tr('想想刚才什么盖住了什么。框里有木料，或床足还伸在外面，都合不上。','Trace the layers. Each wing must be empty with its legs tucked in before it can fold.'):
     id>=0?tr('对照玉色和朱色。横枨看宽窄，席边的金菱和围屏的穗子都朝外。','Match the colour and width. Face the diamonds on the mat and the screen tassels outwards.'):
     tr('顺着重量往下看。席下得有横枨，外端得有床足。两端都要用枕头试重。','Follow the load. A mat needs a brace, each wing needs legs. Test both ends with the pillow.')]
   const messages={
    closed:tr(['床翼还立着','槽口竖在空中。放回木料，先展开这一翼。'],['Wing still folded','The sockets are vertical. Put any loose piece back and open this wing.']),
    occupied:tr(['有木料没拆','这一翼还装着'+N[block]+'。先把它取下，另一端可以保留。'],['Still attached','The '+N[block]+' is still fitted here. You can leave the other end alone.']),
    feetOut:tr(['床足伸在外面','先把这边的两只脚折进床底，再合起床翼。'],['The feet stick out','Tuck both feet against the underside before folding the wing.']),
    wrongEnd:tr(['榫口不配','再看木料和槽口上的颜色。青玉、朱砂，试试另一端。'],['Wrong end','Compare the jade and red marks on the wood and socket. Try the other end.']),
    covered:tr(['顺序不对，席压住了枨','竹席盖住了上方的入口，先抬起这一片席。'],['The mat blocks the way','The brace has to pass through the opening from above. Lift this mat first.']),
    angle:tr(['长短边没对齐','对着床框的槽口，试试把木料横转九十度。'],['Edges don’t line up','Compare the long edge to the sockets. Try a quarter turn.']),
    reverse:i<4?tr(['席边朝里了','金菱纹该靠近外侧围屏。转半圈看看。'],['Border facing inward','The gold diamonds belong beside the outer screen. Try a half turn.']):tr(['穗子垂到床里了','再转半圈，让穗子垂在围屏外面。'],['Tassels inside','Turn the screen halfway so the tassels hang outside.']),
    bare:tr(['枕头要掉下去了','这里还没有席面。看一看，框里少了哪些木件？'],['Mind the gap','The pillow needs a mat. What else belongs in the frame?']),
    tip:tr(['这一头沉下去了','重量压在转轴外面。把藏在底下的床足放出来，托住外端。'],['This end tips','The weight sits beyond the hinge. Swing out the feet below to support the end.']),
    sag:tr(['中间凹下去了','席边搭在框上，中间却悬空。揭开席面，看看少了什么。'],['The middle dips','The rim holds the edges but the middle has no support. Lift the mat and check beneath.']),
    premature:tr(['搭上了，底下却是空的','横枨的槽口已经被盖住。可以揭开重装，也可以用锦枕试一试。'],['A hollow sound','The mat covers the empty notch. Lift it to investigate, or try the bolster.']),
    load:tr([side+'稳了','锦枕稳稳当当。两个端头都要装好围屏、通过试重。'],[side+' is steady','The bolster stays put. Fit both screens and check both ends.']),
    pack:tr(['明早，带它出门','点下方已装好的木件，依次取下。床足折好后，把两翼合回去。'],['Off to the workshop','Tap fitted pieces in the tray to remove them. Tuck in the legs, then fold up both wings.']),
    undo:tr(['退了一步','其余木件留在原位。'],['One step back','All the other joints stay as they were.']),
    take:tr([N[i]+'已取下',pack?'看看还有谁挡住了合拢的路。':'槽口空出来了，可以重新装配。'],[N[i]+' removed',pack?'What else would get in the way of folding?':'The opening is clear again.'])
   }
   if(notice?.error||['premature','pack','undo'].includes(why))return messages[why]||tr(['暂时不合','换个次序试试。'],['Try another move','Consider a different order.'])
   if(id>=0)return [N[id]+tr(' · ',' · ')+side,h?
     tr('看槽口和纹样，选一端，转好木料再落下。','Check the sockets and motifs. Pick an end, then turn and lower the piece.'):
     instruction(t)]
   if(!h)return [ends()[t.b]+tr(' · ',' · ')+(pack?tr('收榻','Pack'):tr('安榻','Build')),instruction(t)]
   if(messages[why])return messages[why]
   if(pack)return tr(['收拢两翼','点木箱里已装的木料就能取下。观察遮挡关系，再把床足收回去。'],['Fold it for travel','Tap a fitted piece below to remove it. Work through the layers and tuck the legs away.'])
   if(s.fitted.every(Boolean))return tr(['小橘，先等等','拿锦枕试试青玉和朱砂两端，看看重量能不能传到地上。'],['Wait, Marmalade','Test both ends with the bolster. Does the load reach the ground?'])
   if(!s.wings.some(Boolean))return tr(['解开布包','外婆留了两种记号。先选青玉或朱砂这一端，看看木框是怎么折起来的。'],['Two little marks','Grandma marked each end. Choose jade or red and see how the frame opens.'])
   return tr(['让榻站起来','两端各有一根枨、一片席、一扇屏。自己决定先后，别忘了放下锦枕试重。'],['Build both ends','Each end needs a brace, a mat and a screen. Choose your own order and test both with the bolster.'])
 }
 function update(){
   const pack=s.step==='pack'||s.step==='done',won=ready(),n=names(),E=ends()
   $('journey').classList.toggle('finished',won);$('journey').classList.toggle('packing',pack)
   let nFit=s.fitted.filter(Boolean).length+s.wings.filter(Boolean).length+s.feet.filter(Boolean).length
   const num=pack?10-nFit:nFit+s.tested.filter(Boolean).length,count=pack?10:12
   txt('bedCount',(pack?tr('收榻','Pack'):h?'Hard':'Easy')+' · '+num+' / '+count)
   $('bedPips').innerHTML=Array.from({length:count},(_,i)=>'<i'+(i<num?' class="ok"':'')+'></i>').join('')
   $('bUndo').disabled=!steps.length;$('bHint').classList.toggle('glow',!!hint)
   label('bUndo',tr('退一步','Undo'));label('bHint',hint===1?tr('再具体一点','More help'):tr('提示','Hint'));label('bReset',tr('重置视角','Reset camera'))
   label('bedScene',tr('折榻。拖动旋转，长按放大，双击复位。','Folding daybed. Drag to orbit, hold to magnify, double-tap to reset.'))
   txt('bOrbit',tr('拖动观察 · 长按放大','Drag to orbit · Hold to magnify'))
   txt('bedChapter',won?(h?tr('挑战 · '+misses+' 次试错 · '+hints+' 次提示','Hard · Errors '+misses+' · Hints '+hints):tr('第二章 · 远行','Chapter II · On the road')):tr('第二章　·　远行','Chapter II  ·  On the road'))
   const messageText=message()
   txt('bedTitle',messageText[0]);txt('bedText',messageText[1])
   $('bedNote').className=notice?.error||notice?.why==='premature'?'fault':hint?'clued':''
   $('bedBar').hidden=$('bedControls').hidden=$('bTray').hidden=$('bTag0').hidden=$('bTag1').hidden=won
   $('wrapBed').hidden=!won;$('packBed').hidden=s.step!=='rest'
   $('toBalance').className=s.step==='done'?'lacquer':'soft'
   $('packBed').innerHTML=tr('收榻挑战','Pack it up')+svg('arrow')
   txt('toBalance',tr('墨家工坊','Mohist workshop'));txt('replayBed',tr('再拼一次','Play again'))
   const next=nextStep(),guide=(!h||hint===2)&&!won&&!notice?.error
   $('dropBed').classList.toggle('suggested',guide&&next?.kind==='drop')
   $('bActions').hidden=id>=0;$('bPiece').hidden=id<0
   $('loadBed').hidden=pack;$('twistBed').hidden=!h
   for(let j of [0,1]){
    for(let root of ['bTag','bSide']){
      const k=root+j
      $(k).setAttribute('aria-pressed',String(j===b))
      $(k).classList.toggle('suggested',guide&&next?.b===j&&j!==b)
      label(k,E[j]+(s.tested[j]?tr(' 已试稳',' tested'):''))
      $(k).innerHTML='<i></i>'+(root==='bTag'?'':E[j])+(s.tested[j]?svg('tick'):'')
    }
   }
   txt('wingBed',s.wings[b]?tr('合起床翼','Fold wing'):tr('展开床翼','Open wing'))
   txt('legBed',s.feet[b]?tr('收回床足','Tuck legs'):tr('放下床足','Lower legs'))
   txt('loadBed',s.tested[b]?tr('再试一次','Retest'):tr('锦枕试重','Test load'))
   $('dropBed').innerHTML=svg('close')+tr('放回','Put back')
   $('twistBed').innerHTML=svg('flip')+tr('横转 90°','Turn 90°')
   $('placeBed').innerHTML=tr('装入','Fit')+svg('arrow')
   $('fixBed').hidden=block<0
   if(block>=0)txt('fixBed',tr('取下','Remove ')+n[block])
   for(let [k,v] of [['wingBed','wing'],['legBed','leg'],['loadBed','load'],['placeBed','fit'],['twistBed','turn']])
     $(k).classList.toggle('suggested',guide&&next?.kind===v&&next.b===b&&(id<0||id===next.i))
   label('bTray',tr('木件，点已装木件可以取下','Wooden pieces. Tap fitted pieces to remove them.'))
   for(let i of order){
    const btn=$('bWood'+i)
    btn.disabled=pack&&!s.fitted[i]
    btn.classList.toggle('fitted',s.fitted[i]);btn.setAttribute('aria-pressed',String(id===i))
    btn.classList.toggle('suggested',guide&&id<0&&next?.i===i)
    btn.lastChild.textContent=n[i]
    label(btn.id,(s.fitted[i]?tr('取下','Remove '):'')+n[i])
   }
 }
 for(const i of order){
  const el=document.createElement('button');el.id='bWood'+i
  el.innerHTML='<img alt="" draggable="false"><span></span>';el.onclick=()=>select(i);$('bTray').append(el)
 }
 for(let j of [0,1])$('bSide'+j).onclick=$('bTag'+j).onclick=()=>choose(j)
 $('bUndo').onclick=undo;$('bHint').onclick=advise
 $('bReset').onclick=()=>{if(clickable()){reset();draw()}}
 $('dropBed').onclick=()=>{if(clickable()){clear();id=-1;store();fx('tap');refresh()}}
 for(let [k,v] of [['wingBed','wing'],['legBed','leg'],['loadBed','load'],['twistBed','turn'],['placeBed','fit'],['packBed','pack']])$(k).onclick=()=>act(v)
 $('fixBed').onclick=()=>{if(block>=0)act('take',block)}
 $('replayBed').onclick=()=>{if(clickable()){begin(false,h);fx('open');refresh()}}
 $('toBalance').onclick=()=>{if(clickable())home()}
 let drag=null,again=0,last=0,hold=0
 const lens=$('loupe').cloneNode(false);lens.id='bedLoupe';$('bedStage').append(lens)
 const clamp=(n,a,c)=>Math.min(c,Math.max(a,n))
 function enlarge(x,y){
  const el=$('bedScene'),r=el.getBoundingClientRect()
  if(!r.width||!r.height)return
  const size=Math.min(192,r.width*.4,r.height*.55),dx=el.width/r.width,dy=el.height/r.height
  const u=clamp(x-r.left,0,r.width),v=clamp(y-r.top,0,r.height),span=size/2.7
  const ctx=lens.getContext('2d');ctx.clearRect(0,0,360,360)
  ctx.drawImage(el,(u-span/2)*dx,(v-span/2)*dy,span*dx,span*dy,0,0,360,360)
  lens.style.width=lens.style.height=size+'px'
  lens.style.left=clamp(u-size/2,2,r.width-size-2)+'px';lens.style.top=clamp(v>size+20?v-size-17:v+17,2,r.height-size-2)+'px'
  lens.hidden=false
 }
 for(const canvas of [$('bedScene'),$('bedPoster')]){
  const paint=fast=>{if(!canvas.clientWidth)return;canvas.id==='bedScene'?draw({fast}):poster()}
  canvas.oncontextmenu=e=>e.preventDefault()
  canvas.onpointerdown=e=>{
    if(disabled()||!e.isPrimary||e.button!==0)return
    drag={x:e.clientX,y:e.clientY,...view.cam};canvas.setPointerCapture(e.pointerId)
    if(canvas.id==='bedScene')hold=setTimeout(()=>{if(drag&&clickable())enlarge(e.clientX,e.clientY)},380)
  }
  canvas.onpointermove=e=>{
   if(!drag||disabled()||!e.isPrimary)return
   if(!lens.hidden){enlarge(e.clientX,e.clientY);return}
   const x=e.clientX-drag.x,y=e.clientY-drag.y
   if(Math.hypot(x,y)>5)clearTimeout(hold)
   view.cam.az=drag.az+x*.009;view.cam.el=clamp(drag.el+y*.007,-.57,1.31)
   if(!again)again=requestAnimationFrame(()=>{again=0;if(!disabled())paint(true)})
  }
  canvas.onpointerup=e=>{
   if(!e.isPrimary)return
   if(drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6&&lens.hidden){
    if(Date.now()-last<330)reset()
    last=Date.now()
   }
   clearTimeout(hold);lens.hidden=true;drag=null
   cancelAnimationFrame(again);again=0;if(!disabled())paint(false)
  }
  canvas.onpointercancel=()=>{clearTimeout(hold);lens.hidden=true;drag=null}
  canvas.onwheel=e=>{
    if(disabled())return
    e.preventDefault();view.cam.scale=clamp(view.cam.scale*Math.exp(-e.deltaY*.0012),.75,1.95);paint(false)
  }
 }
 function key(e){
   if(e.altKey||e.ctrlKey||e.metaKey)return
   const k=e.key.toLowerCase()
   if(k.startsWith('arrow')){
    e.preventDefault();const cam=view.cam
    cam.az+=k==='arrowright'?.18:k==='arrowleft'?-.18:0
    cam.el=Math.max(-.47,Math.min(1.34,cam.el+(k==='arrowup'?.13:k==='arrowdown'?-.13:0)));draw()
   }else if(k==='h')advise()
   else if(k==='u')undo()
   else if(k==='escape'&&id>=0)$('dropBed').click()
   else if(k==='r'&&id>=0&&h)act('turn',id,e.shiftKey)
   else if(k==='f'&&id>=0)act('fit')
   else if(k==='1'||k==='2')choose(+k-1)
 }
 function help(){return tr([
   '一榻好梦','灵感来自湖北荆门包山楚墓出土的战国折叠木床。这里的双翼、转轴和试重是游戏改编，并非出土原件复原。',
   '拖动大图看正反面，长按看细节，双击复位。点青玉或朱砂切换两端。床足藏在床翼底下。',
   '木料从上方落入。挑战模式中，对照榫口宽窄、席边纹样和屏风穗子，选择床端并转动木料。',
   '两端各用锦枕试重。要重装或收纳，直接点底部已装的木料。点灯泡看线索，再点一次看具体做法。',
   '1 / 2 换端，R 横转，F 装入，U 撤回，H 提示。锦枕试重仅展示支撑关系，不代表实际承重能力。','回到折榻'
 ],[
   'A Bedtime Story','Inspired by a folding bed from the Warring States period excavated at Baoshan, Hubei. This game invents its hinged wings and test mechanism.',
   'Drag to orbit, hold to magnify, double-tap to reset. Select the jade or red end. Look underneath for folding legs.',
   'Loose pieces drop in from above. On Hard, match tab widths, mat borders and tassels. Turn each part before you fit it.',
   'Test both ends with the bolster. Tap a fitted piece in the tray to remove it. Tap the bulb twice for a specific hint.',
   '1 / 2 choose ends, R rotates, F fits, U undoes, H gives a hint. The load test illustrates support only.','Back to the daybed'
 ])}
 return {begin,update,draw,reset,key,poster,help,hasSave:h=>!!cached[+h]}
}
