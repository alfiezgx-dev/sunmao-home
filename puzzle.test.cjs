// Run with node puzzle.test.cjs. No browser, test framework or npm install required.
const assert=require('node:assert/strict')
const {kit,designs,overlap}=require('./joinery.js')
const chair=kit(designs[2])
const {groups,centers,identity:I,turn,shortest,check,offsets}=require('./puzzle.js')(chair)
const axisNames=['x','y','z']
const entry=id=>id<=5?4:0
const ids=id=>Array.from({length:id},(_,i)=>i)
assert.deepEqual(groups.flat().sort((a,b)=>a-b),ids(15))
assert.deepEqual(turn(I,'y'),[0,0,1,0,1,0,-1,0,0])
assert.deepEqual(turn(I,'x'),[1,0,0,0,0,-1,0,1,0])
assert.deepEqual(turn(I,'z'),[0,-1,0,1,0,0,0,0,1])

// Enumerate all proper signed permutations (exclude reflections).
const poses=[]
for (let i=0;i<3;i++) for (let j=0;j<3;j++) if (i!==j)
  for(const s of [-1,1]) for(const t of [-1,1]) {
    const m=Array(9).fill(0)
    m[i]=s
    m[j+3]=t
    m[6+(3-i-j)]=(j===(i+1)%3?1:-1)*s*t
    poses.push(m)
  }
assert.equal(poses.length,24)
for(const m of poses) for(const key of axisNames) {
  assert.deepEqual(turn(turn(m,key),key,-1),m)
  assert.deepEqual(Array(4).fill(key).reduce((r,k)=>turn(r,k),m),m)
}

// Independent check by rotating all eight corners, then testing two actual
// poses just before and just after the reported stop along each approach.
function moving(id,rot) {
  const c=centers[id]
  return groups[id].flatMap(k=>chair.parts[k].boxes).map(box=>{
    const corners=ids(8).map(bits=> {
      const v=c.map((x,j)=>box[j+((bits>>j)&1)*3]-x)
      return c.map((x,i)=>x+v.reduce((sum,y,j)=>sum+y*rot[i*3+j],0))
    })
    return [...c.map((_,i)=>Math.min(...corners.map(p=>p[i]))),
            ...c.map((_,i)=>Math.max(...corners.map(p=>p[i])))]
  })
}
function intersect(solid,installed,offset,d) {
  const fixed=installed.flatMap(group=>groups[group].flatMap(i=>chair.parts[i].boxes))
  return solid.some(a=>{
    const translated=a.map((v,k)=>v+offset[k%3]*d)
    return fixed.some(b=>overlap(translated,b))
  })
}
let cases=0,passed=0,contacts=0
for(let id=1;id<=8;id++){
  const allowed=poses.filter(r=>[3,4].includes(id)
    ? Math.abs(r[0]*r[4]*r[8])===1 : r.join()===I.join())
  assert.equal(allowed.length,[3,4].includes(id)?4:1)
  // Walk the inverse graph from every valid solution to measure shortest paths.
  const distances=new Map(allowed.map(m=>[m.join(),0]))
  const queue=allowed.slice()
  for (const r of queue)for(const axis of axisNames){
    const pre=turn(r,axis,-1)
    if(!distances.has(pre.join())){
      distances.set(pre.join(),distances.get(r.join())+1)
      queue.push(pre)
    }
  }
  assert.equal(distances.size,24)
  for(const r of poses){
    const path=shortest(id,r)
    assert.equal(path.length,distances.get(r.join()))
    const fixed=path.reduce((m,axis)=>turn(m,axis),r)
    assert.equal(check(ids(id),id,fixed,entry(id)).ok,true)
    const solid=moving(id,r)
    for(let d=0;d<6;d++){
      const a=check(ids(id),id,r,d)
      const expectOK=path.length===0 && d===entry(id)
      assert.equal(a.ok,expectOK)
      assert.equal(a.warning,null)
      assert.ok(a.from>a.stop && a.stop>=0 && a.point.every(Number.isFinite))
      if(expectOK){
        passed++
        assert.equal(a.reason,'ok')
        assert.equal(a.hit,null)
        assert.equal(a.stop,0)
        assert.ok(!intersect(solid,ids(id),offsets[d],0))
      } else {
        assert.ok(path.length ? ['orientation','face'].includes(a.reason) : a.reason==='direction')
        if(a.hit!==null){
          assert.ok(!intersect(solid,ids(id),offsets[d],a.stop+1e-4))
          assert.ok(intersect(solid,[a.hit],offsets[d],a.stop-1e-4))
          contacts++
        }
      }
      cases++
    }
  }
}
assert.equal(cases,1152)
assert.equal(passed,14)
assert.ok(contacts>0)

function permutations(left){
  if(!left.length)return [[]]
  return left.flatMap(k=>permutations(left.filter(v=>v!==k)).map(rest=>[k,...rest]))
}
let winningOrders=0
for(const order of permutations([1,2,3,4])){
  const on=[0]
  for(const id of [...order,5,6,7,8]){
    const a=check(on,id,I,entry(id))
    assert.ok(a.ok)
    assert.equal(a.warning,null)
    if(id===6) assert.ok(a.from>7.2)
    if(!on.includes(7)){
      const early=check(on,8,I,0)
      assert.ok(early.ok)
      assert.equal(early.warning,'cap')
      const blocked=check([...on,8],on.includes(6)?7:6,I,0)
      assert.equal(blocked.reason,'sealed')
      assert.equal(blocked.hit,8)
      assert.ok(blocked.stop>6)
    }
    if(id<=4&&on.length>1){
      const early=check(on,5,I,4)
      assert.ok(early.ok)
      assert.equal(early.warning,'frame')
      const blocked=check([...on,5],id,I,4)
      assert.equal(blocked.reason,'sealed')
      assert.equal(blocked.hit,5)
      assert.ok(blocked.stop>7)
    }
    on.push(id)
  }
  winningOrders++
}
assert.equal(winningOrders,24)
for(const id of [5,6,7])assert.equal(check([0],id,I,entry(id)).reason,'support')
assert.equal(check([0,2,5],6,I,0).reason,'support')
assert.equal(check([0,1,2,3,4,5],7,I,0).reason,'support')
const reverse=turn(turn(I,'y'),'y')
assert.equal(check(ids(6),6,reverse,0).hit,0)
assert.equal(check(ids(7),7,reverse,0).reason,'face')
console.log('Hard mode passed:',cases,'pose/side combinations,',passed,'valid fits,',
  contacts,'verified contacts,',winningOrders,'assembly orders, both early closures')
