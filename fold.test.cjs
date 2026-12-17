// Run with node fold.test.cjs. Pure rules only; no browser, npm or network.
'use strict'
const assert = require('node:assert/strict')
const {fresh, valid, copy, attempt, suggest, aligned, braced} = require('./fold.js')()
const ends = [0,1], parts = [0,1,2,3,4,5]
const key = s => JSON.stringify([s.step,s.wings,s.feet,s.tested,s.fitted,s.turns])
const actions = ends.flatMap(b => [
  ...['wing','leg','load','pack'].map(kind => ({kind,b})),
  ...parts.flatMap(i => ['fit','take'].map(kind => ({kind,b,i})))
])
const turns = parts.flatMap(i => [true,false].map(reverse => ({kind:'turn',i,b:i%2,reverse})))

function play(s, a) {
  const x = attempt(s,a)
  assert.ok(x.ok, 'Expected legal action '+JSON.stringify(a)+' at '+key(s)+' but got '+x.why)
  assert.equal(valid(x.s),true)
  return x.s
}
function reject(s, a, why, blocker=-1) {
  const old = key(s), x = attempt(s,a)
  assert.equal(x.ok,false)
  assert.equal(x.why,why)
  assert.equal(x.blocker,blocker)
  assert.equal(key(x.s),old)
  assert.equal(key(s),old)
}

// Construct the entire directed Easy graph and record incoming edges. Invalid
// moves must leave every field unchanged, including completed load tests.
assert.deepEqual(fresh().turns,[0,0,0,0,0,0])
const start=fresh(), nodes=new Map([[key(start),start]]), parents=new Map()
const phases={build:0,rest:0,pack:0,done:0}
let edges=0
for(const [id,s] of nodes) {
  assert.ok(valid(s) && valid(JSON.parse(JSON.stringify(s))))
  phases[s.step]++
  for(const field of ['wings','feet','tested','fitted','turns']) Object.freeze(s[field])
  Object.freeze(s)
  for(const a of actions){
    const x=attempt(s,a), dest=key(x.s)
    if(!x.ok){assert.equal(dest,id); continue}
    edges++
    if(!nodes.has(dest)) nodes.set(dest,x.s)
    if(!parents.has(dest)) parents.set(dest,new Set())
    parents.get(dest).add(id)
  }
}
// Per end there are 1 closed + 2 leg positions × 8 subsets of parts + 2
// supported and tested arrangements. Packing clears the tests and requires mat off before brace.
// Thus only 1 closed + 2 leg positions × 6 subsets per open end can occur.
assert.deepEqual(phases,{build:19**2-1,rest:1,pack:13**2-1,done:1})
const states=[...nodes.values()], rest=states.find(s=>s.step==='rest'), done=states.find(s=>s.step==='done')
const reachesDone=new Set([key(done)])
for(const id of reachesDone) for(const prev of parents.get(id)||[]) reachesDone.add(prev)
assert.equal(reachesDone.size,nodes.size,'A reachable state has no route to completion')

// Match the loader against reachability, including stale data that mixes
// steps. All twelve boolean fields are independent on an untrusted save.
let saves=0
for(const step of Object.keys(phases)) for(let mask=0;mask<4096;mask++){
  const s=fresh()
  s.step=step
  let bit=0
  for(const field of ['wings','feet','tested','fitted'])
    s[field]=s[field].map(()=>Boolean(mask & (1<<bit++)))
  assert.equal(valid(s),nodes.has(key(s)), 'Unexpected saved state '+key(s))
  saves++
}
for(const bad of [null,undefined,{},false,'build',{...start,step:'complete'}])assert.equal(valid(bad),false)
for(const field of ['wings','feet','tested','fitted','turns']){
  const a=start[field]
  for(const bad of [null,undefined,'',{},a.slice(1),[...a,false],Array(a.length),[null,...a.slice(1)]]){
    assert.equal(valid({...start,[field]:bad}),false)
  }
}
for(const t of [-1,4,0.5,NaN,Infinity,'0',true]){
  const s=fresh(); s.turns[3]=t
  assert.equal(valid(s),false)
}
for(const step of ['pack','done']){
  const stale=copy(step==='done'?done:play(rest,{kind:'pack',b:0}))
  stale.fitted[5]=false
  stale.turns[5]=2
  assert.equal(valid(stale),false)
  stale.turns[5]=0
  stale.turns[0]=2
  assert.equal(valid(stale),true,'A reversed, symmetric brace must load')
  stale.tested[0]=true
  assert.equal(valid(stale),false)
}

// At rest the player explicitly chooses to pack. At every other live stage
// a hint must give a legal action, even when the preferred end is finished.
function follow(s, preference){
  const seen=new Set()
  while(s.step!=='done'){
    const id=key(s)
    assert.ok(!seen.has(id)&&seen.size<64,'Hint cycle at '+id)
    seen.add(id)
    const b=typeof preference==='function'?preference():preference
    let a=suggest(s,b)
    if(s.step==='rest'){
      assert.equal(a,null)
      a={kind:'pack',b}
    }
    assert.ok(a)
    s=play(s,a)
  }
  assert.equal(suggest(s,0),null)
  assert.equal(suggest(s,1),null)
  assert.deepEqual(s.wings,[false,false])
}
for(const s of states)for(const b of ends)follow(s,b)

// Check feedback and local recovery in both directions. A cushion may go on
// early, the mat may cover an empty brace notch, and the other end must keep
// its successful load test when work continues on this one.
for(const b of ends){
  const other=1-b
  let s=fresh()
  const step=(kind,i)=>{s=play(s,{kind,b,i})}
  const bad=(kind,i,why,blocker)=>reject(s,{kind,b,i},why,blocker)
  bad('fit',b,'closed')
  bad('load',null,'closed')
  step('wing')
  bad('fit',other,'wrongEnd')
  bad('load',null,'bare')
  step('fit',b+4)
  const early=attempt(s,{kind:'fit',b,i:b+2})
  assert.equal(early.note,'premature')
  s=early.s
  bad('load',null,'tip')
  step('leg')
  bad('load',null,'sag',b+2)
  bad('fit',b,'covered',b+2)
  bad('wing',null,'occupied',b+2)
  step('take',b+2)
  step('fit',b)
  step('fit',b+2)
  assert.equal(braced(s,b),true)
  bad('take',b,'covered',b+2)
  step('load')
  step('take',b+4)
  assert.ok(s.tested[b])
  for(const action of [{kind:'wing'},{kind:'fit',i:other},{kind:'leg'},
    {kind:'fit',i:other+2},{kind:'load'},{kind:'fit',i:other+4}]){
    s=play(s,{...action,b:other})
  }
  assert.deepEqual(s.tested,[true,true])
  step('take',b+2)
  assert.ok(!s.tested[b]&&s.tested[other])
  step('fit',b+2);step('load');step('leg')
  assert.ok(!s.tested[b]&&s.tested[other])
  step('leg');step('load');step('fit',b+4)
  assert.equal(s.step,'rest')
  step('pack')
  bad('take',b,'covered',b+2)
  bad('load',null,'fixed')
  step('take',b+2);step('take',b);step('take',b+4)
  bad('wing',null,'feetOut')
  step('leg');step('wing')
  follow(s,b)
}
for(const bad of [null,undefined,{}, {kind:'other',b:0},{kind:'pack',b:1},
  ...[-1,2,NaN,null,'0',false].map(b=>({kind:'wing',b})),
  ...['turn','take','fit'].flatMap(kind=>[-1,6,1.3,'0',undefined].map(i=>({kind,b:0,i})))])
  reject(start,bad,'invalid')
reject(rest,{kind:'wing',b:0},'finished')
reject(done,{kind:'wing',b:1},'finished')
for(const i of parts)for(let t=0;t<4;t++){
  const b=i%2, ok=t===0||(i<2&&t===2)
  assert.equal(aligned(i,t),ok)
  let s=play(fresh(),{kind:'wing',b})
  s.turns[i]=t
  const forward=play(s,{kind:'turn',i,b})
  assert.equal(forward.turns[i],(t+1)%4)
  assert.deepEqual(play(forward,{kind:'turn',i,b,reverse:true}),s)
  if(ok){
    const fixed=play(s,{kind:'fit',i,b})
    reject(fixed,{kind:'turn',i,b},'fixed')
    const stale=copy(fixed);stale.turns[i]=1
    assert.equal(valid(stale),false)
    follow(fixed,b)
  }else reject(s,{kind:'fit',i,b},t===2?'reverse':'angle')
}

// All 2² × 3⁴ legal Hard starts, plus seeded walks with wrong turns, sealed
// notches, undo-like removals and a changing preference for the hint engine.
let starts=0
function enumerate(i,angles){
  if(i===6){
    const s=fresh();s.turns=angles
    assert.equal(valid(s),true)
    for(const b of ends)follow(s,b)
    starts++
    return
  }
  for(const t of i<2?[1,3]:[1,2,3]) enumerate(i+1,angles.concat(t))
}
enumerate(0,[])
assert.equal(starts,324)
let seed=0x5ea7
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const walks=160, all=actions.concat(turns), side=()=>Math.floor(random()*2)
for(let n=0;n<walks;n++){
  let s
  const oldRandom=Math.random
  try {Math.random=random;s=fresh(true)}finally{Math.random=oldRandom}
  assert.ok(valid(s)&&s.turns.every((t,i)=>!aligned(i,t)))
  for(let j=0;j<52 && s.step!=='done';j++){
    const a= s.step==='rest'?{kind:'pack',b:side()}
      : random()<.47?suggest(s,side()):all[Math.floor(random()*all.length)]
    const x=attempt(s,a)
    if(!x.ok) assert.deepEqual(x.s,s)
    s=JSON.parse(JSON.stringify(x.s))
    assert.ok(valid(s))
  }
  follow(s,side)
}
console.log('Fold rules passed:',nodes.size,'Easy states,',edges,'accepted transitions,',
  saves,'save candidates,',starts,'Hard starts and',walks,'seeded walks.')
