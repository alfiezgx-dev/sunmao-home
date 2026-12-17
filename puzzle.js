/* Hard mode uses chair-local axes. +Y is up and +Z points toward the seated
   person's knees. All distances are in leg widths, just as in joinery.js. */
function HardRules(model) {
  'use strict'
  const groups = [[0,2,4,5],[9],[11],[8],[10],[1,3,6,7],[12],[13],[14]]
  const centers = [
    [0,6.7,-3.5],[-4,6.39,0],[4,6.39,0],[-4,3.1,0],[4,3.1,0],
    [0,3.5,3.5],[0,7.31,0],[0,10.51,-3.5],[0,13.81,-3.5]
  ]
  const offsets = [[0,1,0],[0,-1,0],[-1,0,0],[1,0,0],[0,0,1],[0,0,-1]]
  const identity = [1,0,0,0,1,0,0,0,1]
  const solids = groups.map(ids => ids.flatMap(i => model.parts[i].boxes))
  const eps = 1e-7

  // Premultiplication rotates around the fixed axes of the chair, even when
  // a previous turn has already changed the local axes of the loose part.
  function turn(rot, axis, sign=1) {
    const k = 'xyz'.indexOf(axis)
    if (k < 0 || ![1,-1].includes(sign)) throw new RangeError('Invalid quarter turn')
    const r = rot.slice(), a = 3*((k+1)%3), b = 3*((k+2)%3)
    for (let j=0;j<3;j++) {
      r[a+j] = -sign*rot[b+j] || 0
      r[b+j] =  sign*rot[a+j] || 0
    }
    return r
  }

  function orientation(id, r) {
    if (r[0]===1 && r[4]===1 && r[8]===1) return 'ok'
    // The rectangular stretchers have identical ends and plain faces.
    if ((id===3 || id===4) && Math.abs(r[0]*r[4]*r[8])===1) return 'ok'
    // Some tenons will physically seat even with the carving turned inward.
    if ([1,2,7,8].includes(id) && r[4]===1 && r[8]===-1) return 'face'
    return 'orientation'
  }

  // At most 24 rigid poses. Return key presses, never mutate the player's pose.
  function shortest(id, rot) {
    const queue = [[rot,[]]], seen = new Set([rot.join()])
    for (const [r, path] of queue) {
      if (orientation(id, r)==='ok') return path
      for (const axis of 'xyz') {
        const next = turn(r, axis), key = next.join()
        if (!seen.has(key)) {
          seen.add(key)
          queue.push([next, path.concat(axis)])
        }
      }
    }
    throw new RangeError('Invalid orientation')
  }

  // Signed permutation rotations leave every box axis-aligned. Project both
  // endpoints of each interval about the fixed pivot, then sort them min-first.
  function rotatedBoxes(id, r) {
    const c = centers[id]
    const rows = [0,1,2].map(k => {
      const row = r.slice(3*k, 3*k+3), src = row.findIndex(v=>v!==0)
      return [src,row[src]]
    })
    return solids[id].map(box => {
      const out = []
      for (let k=0;k<3;k++) {
        const [src, sign] = rows[k]
        const a = c[k]+sign*(box[src]-c[src]), b = c[k]+sign*(box[src+3]-c[src])
        out[k] = Math.min(a,b)
        out[k+3] = Math.max(a,b)
      }
      return out
    })
  }

  // The candidate approaches from outside, its displacement decreasing to
  // zero. The *largest* entry distance is the first obstruction. Adjacent
  // sliding faces are allowed and a fully enclosed mortise stays hollow.
  function sweep(on, moving, dir) {
    const axis = offsets[dir].findIndex(x=>x!==0), sign = offsets[dir][axis]
    const u = (axis+1)%3, v = (axis+2)%3
    let stop = 0, hit = null, point = null
    for (const id of on) for (const a of moving) for (const b of solids[id]) {
      const distance = sign>0 ? b[axis+3]-a[axis] : a[axis+3]-b[axis]
      if (distance<=stop+eps) continue
      const ulo=Math.max(a[u],b[u]), uhi=Math.min(a[u+3],b[u+3])
      const vlo=Math.max(a[v],b[v]), vhi=Math.min(a[v+3],b[v+3])
      if (uhi-ulo<=eps || vhi-vlo<=eps) continue
      stop=distance
      hit=id
      point=[]
      point[axis]=sign>0 ? b[axis+3] : b[axis]
      point[u]=(ulo+uhi)/2
      point[v]=(vlo+vhi)/2
    }
    return {stop,hit,point}
  }

  function check(on, id, rot, dir) {
    if (!offsets[dir] || !groups[id] || id===0) throw new RangeError('Unknown piece or entry side')
    const has = i=>on.includes(i)
    const rails = [1,2,3,4].filter(has)
    const touch = sweep(on,rotatedBoxes(id,rot),dir)
    let hit = touch.hit, point = touch.point
    let reason = 'ok', warning = null
    // A closure can itself fit. Keep it on the chair so that the player
    // encounters a real blockage and can undo the offending move.
    if (has(id)) reason='support'
    else if (id<=4 && has(5)) {
      reason='sealed'
      hit=5
      if (touch.hit!==5) point=[centers[id][0],centers[id][1],3]
    } else if ((id===6 || id===7) && has(8)) {
      reason='sealed'
      hit=8
      if (touch.hit!==8) point=[id===6?4:0,13.4,-3.5]
    } else if ((id===5 && rails.length===0) ||
               (id===6 && (!has(5) || rails.length!==4)) ||
               (id===7 && !has(6))) {
      reason='support'
    } else {
      reason=orientation(id,rot)
      if (reason==='ok' && (dir!==(id<=5?4:0) || touch.hit!==null)) reason='direction'
    }
    const ok = reason==='ok'
    if (ok && id===5 && rails.length<4) warning='frame'
    if (ok && id===8 && !has(7)) warning='cap'

    // If the problem is a missing support, ornament or alignment, a solid
    // may never be hit. Indicate the relevant joint instead of a false clash.
    if (!point) {
      if (id<=4) point=[centers[id][0],centers[id][1],-3]
      if (id===5) point=rails.length ? [...centers[rails[0]].slice(0,2),3] : [-4,6.39,3]
      if (id===6) point=has(5)?[4,7,-3.5]:[4,7,3.5]
      if (id===7) point=[0,7.62,-3.5]
      if (id===8) point=[-4,13.4,-3.5]
    }
    const stop = ok ? 0 : touch.hit===null ? .82 : touch.stop
    const from = Math.max(stop+1.45, id===6 && dir===0 ? 7.55 : 2)
    return {ok,reason,hit,point,stop,from,warning}
  }
  return {groups,centers,identity,turn,shortest,check,offsets}
}
if (typeof module!=='undefined') {
  module.exports=HardRules
  module.exports.HardRules=HardRules
}
