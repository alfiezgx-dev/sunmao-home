const assert = require('node:assert/strict')
const {solutions, valid, moment} = require('./balance.js')
for(const hard of [false,true])for(const round of [0,1,2]){
 const mass=(hard?[4,7,8]:[2,4,5])[round]
 const found=solutions(hard,round)
 assert.ok(found.length)
 assert.deepEqual(found.find(s=>s.weight===3),{weight:3,stop:mass})
 for(const weight of (hard?[2,3,4]:[3]))for(let stop=1;stop<=8;stop++){
  const m=moment(hard,round,stop,weight)
  assert.equal(m,stop*weight-mass*3)
  assert.equal(found.some(v=>v.stop===stop&&v.weight===weight),m===0)
  for(const mode of ['ready','tilted','read','passed']){
   const state={round,weight,stop,hints:0,errors:0,mode}
   assert.equal(valid(state,hard),mode==='ready'||(mode==='tilted'?m!==0:m===0&&(mode==='read'?hard:round<2)))
  }
 }
}
console.log('Balance passed all 96 trials and 384 save combinations')
