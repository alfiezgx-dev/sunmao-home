/* Journey, an original two-wing folding daybed. Both sides are independent.
   Each removable piece has a keyed socket. A mat can cover an empty notch.
   Turns are quarter turns around the vertical axis of the loose object. */
function FoldRules(){
 'use strict'
 const bit=b=>b===0||b===1
 const slots=[0,1,2,3,4,5]
 const inSide=(i,side)=>i%2===side
 const belongs=(s,side)=>slots.filter(i=>inSide(i,side)&&s.fitted[i])
 const flat=()=>[false,false]
 const fresh=(hard=false)=>({
   wings:flat(),feet:flat(),tested:flat(),fitted:slots.map(()=>false),
   turns:slots.map(i=>!hard?0:i<2?(Math.random()<.5?1:3):1+Math.floor(Math.random()*3)),
   step:'build'
 })
 const braced=(s,b)=>s.wings[b]&&s.feet[b]&&s.fitted[b]&&s.fitted[b+2]
 const complete=s=>s.fitted.every(Boolean)&&s.tested.every(Boolean)
 const packed=s=>!s.wings.some(Boolean)
 const aligned=(i,t)=>t===0||(i<2&&t===2)
 const copy=s=>({wings:s.wings.slice(),feet:s.feet.slice(),tested:s.tested.slice(),fitted:s.fitted.slice(),turns:s.turns.slice(),step:s.step})
 function valid(s){
  if(!s||!['build','rest','pack','done'].includes(s.step))return false
  for(const k of ['wings','feet','tested','fitted']){
    if(!Array.isArray(s[k])||s[k].length!==(k==='fitted'?6:2)||!Array.from(s[k]).every(b=>typeof b==='boolean'))return false
  }
  if(!Array.isArray(s.turns)||s.turns.length!==6||!Array.from(s.turns).every((t,i)=>Number.isInteger(t)&&t>=0&&t<4&&(!s.fitted[i]||aligned(i,t))))return false
  for(const b of [0,1]){
    if(!s.wings[b]&&(s.feet[b]||belongs(s,b).length))return false
    if(s.tested[b]&&!braced(s,b))return false
    if(s.step==='pack'&&s.fitted[b+2]&&!s.fitted[b])return false
  }
  if(s.step==='rest')return complete(s)
  if(s.step==='build')return !complete(s)
  return !s.tested.some(Boolean)&&s.turns.every((t,i)=>aligned(i,t))&&(s.step==='done')===packed(s)
 }
 function attempt(prev,action){
  let s=copy(prev)
  const {kind,b,i}=action||{}
  const fail=(why,blocker=-1)=>({ok:false,why,blocker,s:prev})
  if(!bit(b))return fail('invalid')
  if(['fit','take','turn'].includes(kind)&&!slots.includes(i))return fail('invalid')
  const pack=s.step==='pack'
  let note=kind
  if(s.step==='done'||(s.step==='rest'&&kind!=='pack'))return fail('finished')
  switch(kind){
   case 'wing':{
    if(s.wings[b]){
     const parts=belongs(s,b)
     if(parts.length)return fail('occupied',s.fitted[b+2]?b+2:parts[0])
     if(s.feet[b])return fail('feetOut')
     note='close'
    }else note='open'
    s.wings[b]=!s.wings[b]
    break
   }
   case 'leg':
    if(!s.wings[b])return fail('closed')
    s.feet[b]=!s.feet[b];s.tested[b]=false
    note=s.feet[b]?'out':'in'
    break
   case 'turn':
    if(s.fitted[i]||pack)return fail('fixed')
    s.turns[i]=(s.turns[i]+(action.reverse?3:1))%4
    break
   case 'fit':
    if(s.fitted[i]||pack)return fail('fixed')
    if(!s.wings[b])return fail('closed')
    if(!inSide(i,b))return fail('wrongEnd')
    if(i<2&&s.fitted[b+2])return fail('covered',b+2)
    if(!aligned(i,s.turns[i]))return fail(s.turns[i]===2?'reverse':'angle')
    s.fitted[i]=true
    if((i===2||i===3)&&!s.fitted[b])note='premature'
    break
   case 'take':
    if(!s.fitted[i]||!inSide(i,b))return fail('empty')
    if(i<2&&s.fitted[b+2])return fail('covered',b+2)
    s.fitted[i]=false
    if(i<4)s.tested[b]=false
    break
   case 'load':
    if(pack)return fail('fixed')
    if(!s.wings[b])return fail('closed')
    if(!s.fitted[b+2])return fail('bare')
    if(!s.feet[b])return fail('tip')
    if(!s.fitted[b])return fail('sag',b+2)
    s.tested[b]=true
    break
   case 'pack':
    if(s.step!=='rest')return fail('invalid')
    s.step='pack';s.tested=flat()
    break
   default:return fail('invalid')
  }
  if(s.step==='build'&&complete(s))s.step='rest'
  if(pack&&packed(s))s.step='done'
  return {ok:true,s,note}
 }
 // No hidden order. Choose one helpful possibility in the current state.
 function suggest(s,side){
  if(s.step==='done'||s.step==='rest')return null
  for(let b of [side,1-side]){
    if(s.step==='pack'){
      for(const i of [4+b,2+b,b])if(s.fitted[i])return {kind:'take',b,i}
      if(s.feet[b])return {kind:'leg',b}
      if(s.wings[b])return {kind:'wing',b}
      continue
    }
    if(!s.wings[b])return {kind:'wing',b}
    if(!s.feet[b])return {kind:'leg',b}
    if(!s.fitted[b]&&s.fitted[b+2])return {kind:'take',b,i:b+2}
    for(const i of [b,2+b,4+b])if(!s.fitted[i])return {kind:aligned(i,s.turns[i])?'fit':'turn',i,b}
    if(!s.tested[b])return {kind:'load',b}
  }
 }
 return {fresh,attempt,suggest,valid,copy,aligned,braced}
}
if(typeof module!=='undefined')module.exports=FoldRules
