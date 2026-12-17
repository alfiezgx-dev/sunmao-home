const {kit,designs,obstruct}=require('./joinery.js')
const assert=require('node:assert/strict')
const model=kit(designs[2]),groups=[[0,2,4,5],[8,9,10,11],[1,3,6,7],[12],[13],[14]]
assert.ok(model.pass)
assert.equal(model.parts.length,15)
for(let i=1;i<=5;i++){
 const assembly=groups.slice(0,i+1).flat().map(x=>model.parts[x])
 const names=groups[i].map(k=>model.parts[k].name)
 assert.deepEqual(obstruct(assembly,names,i<3?4:0).hits,[])
}
const inverted=groups.slice(0,4).flat().map(k=>model.parts[k]).map(p=>p.name==='椅面'?{...p,boxes:p.boxes.map(([x,y,z,X,Y,Z])=>[-X,y,-Z,-x,Y,-z])}:p)
assert.equal(obstruct(inverted,['椅面'],0).hits.filter(x=>x.startsWith('后')).length,2)
assert.deepEqual(obstruct(model.parts,['靠背板'],0).hits,['搭脑'])
assert.ok(model.edge/7.62>.32&&model.edge/model.height<.32)
console.log('Pass: five insertion paths, two blocked rear posts, top rail lock, balance thresholds')
