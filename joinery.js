/* SUNMAO | Spatial sketchbook. Units in leg widths. Flat faces + ideal fit. */
const designs=[
 {title:'方凳',eng:'Stool',w:7,d:7,h:7,style:0,back:false,shelf:false},
 {title:'窗下长案',eng:'Console',w:15,d:5,h:10,style:1,back:false,shelf:false},
 {title:'靠背椅',eng:'Chair',w:8,d:7,h:7,style:0,back:true,shelf:false},
 {title:'双层花架',eng:'Plant stand',w:6,d:6,h:11,style:0,back:false,shelf:true}
]
const axes=['X','Y','Z'],eps=1e-7
const box=(x,y,z,w,h,d)=>[x-w/2,y-h/2,z-d/2,x+w/2,y+h/2,z+d/2]
function overlap(a,b){let r=a.map((v,i)=>i<3?Math.max(v,b[i]):Math.min(v,b[i]));return [0,1,2].every(i=>r[i+3]-r[i]>eps)?r:null}
const volume=a=>(a[3]-a[0])*(a[4]-a[1])*(a[5]-a[2])
function minus(a,b){
 let c=overlap(a,b);if(!c)return [a]
 let t=a.slice(),rs=[]
 for(let i=0;i<3;i++){
  if(c[i]>t[i]+eps){let z=t.slice();z[i+3]=c[i];rs.push(z);t[i]=c[i]}
  if(c[i+3]<t[i+3]-eps){let z=t.slice();z[i]=c[i+3];rs.push(z);t[i+3]=c[i+3]}
 }return rs
}
function kit(dsg){
 const {w,d,h,style,back,shelf}=dsg, y=.30*h, yh=y+(style==0?1:0),bt=h+6.4, seat=h+.62
 const pts=[],legs={},sides=[],joints=[]
 function part(name,axis,tone,b,move){let obj={name,axis,tone,boxes:[b],move};pts.push(obj);return obj}
 function fit(obj,target,hole){obj.boxes.push(hole);target.boxes=target.boxes.flatMap(a=>minus(a,hole));joints.push([obj.name,target.name])}
 for(let i of [-1,1])for(let j of [-1,1]){
  let x=i*w/2,z=j*d/2,long=back&&j<0
  let leg=part((j<0?'后':'前')+(i<0?'左':'右')+'足',1,0,box(x,h/2,z,1,h,1),[i*1.6,0,j*1.6,0])
  if(long)leg.boxes.push(box(x,(h+bt)/2,z,.76,bt-h,.76))
  legs[[i,j]]=leg
 }
 for(let a of [0,2])for(let side of [-1,1])for(let top of [false,true]){
  let tx=a===0, span=tx?w:d, H=top?h-.61:tx?y:yh, cross=!top&&style===1
  let R=(t,dh,l,B,T)=>tx?box(t,dh,side*d/2,l,B,T):box(side*w/2,dh,t,T,B,l)
  let bar=part((tx?side<0?'后':'前':side<0?'左':'右')+(top?'牙条':'横枨'),a,top?1:2,R(0,H,span-1,top?1:.56,top?.60:.5),tx?[0,0,side*1.6,0]:[0,0,0,0])
  if(!tx&&!top)sides.push({bar,side})
  for(let i of [-1,1]){
   let target=legs[tx?[i,side]:[side,i]], depth=top?.30:cross?.38:.65, edge=(span-1)/2
   fit(bar,target,R(i*(edge+depth/2),H,depth,top?.64:.36,top?.26:.24))
   if(cross)fit(bar,target,R(i*(edge+.69),H+(tx?-.09:.09),.62,.18,.20))
  }
 }
 if(shelf){
  let plate=part('下层搁板',0,3,box(0,yh+.28+.21,0,w+.54,.42,d-1.2),[0,1.1,0,0])
  for(let {side,bar} of sides)fit(bar,plate,box(side*w/2,yh+.38,0,.24,.2,.68))
 }
 let cap=part(back?'椅面':'面板',0,3,box(0,h+.31,0,w+1.86,.62,d+1.86),[0,back?7.2:1.75,0,0])
 for(let i of [-1,1])for(let j of [-1,1]){
  let x=i*w/2,z=j*d/2
  if(j<0&&back)cap.boxes=cap.boxes.flatMap(b=>minus(b,box(x,h+.31,z,.76,.62,.76)))
  else fit(legs[[i,j]],cap,box(x,h+.18,z,.54,.36,.54))
 }
 if(back){
  let panel=part('靠背板',1,1,box(0,(seat+bt)/2,-d/2,2.4,bt-seat,.38),[0,8.35,0,0])
  let crest=part('搭脑',0,0,box(0,bt+.41,-d/2,w+2,.82,.86),[0,9.45,0,0])
  fit(panel,cap,box(0,seat-.15,-d/2,1.5,.3,.2))
  fit(panel,crest,box(0,bt+.18,-d/2,1.5,.36,.2))
  for(let i of [-1,1])fit(legs[[i,-1]],crest,box(i*w/2,bt+.18,-d/2,.44,.36,.44))
 }
 let mass=0,zsum=0,clash=[]
 for(let a of pts)for(let b of a.boxes){mass+=volume(b);zsum+=volume(b)*(b[2]+b[5])/2}
 function check(i,j,dim=0,step=0){
  let p=pts[i],q=pts[j],val=0
  for(let a of p.boxes)for(let b of q.boxes){
   let u=a.slice()
   if(step)u[dim+(step>0?3:0)]+=step
   let c=overlap(u,b)
   if(c){val+=volume(c);if(!step)clash.push({a:p.name,b:q.name,box:c})}
  }
  return val
 }
 for(let i=0;i<pts.length;i++)for(let j=0;j<i;j++)check(i,j)
 // Reverse assembly. Each move is a whole group translated along ONE axis.
 // For an axis-aligned box, the swept volume is exactly its interval extension.
 const groups=[],rem=new Set(pts.map((o,i)=>i))
 function take(names,axis,step,label){
  let ids=[...rem].filter(i=>names.includes(pts[i].name)),blocks=[]
  for(let i of ids)rem.delete(i)
  for(let i of ids)for(let j of rem)if(check(i,j,axis,step)>eps)blocks.push([pts[i].name,pts[j].name])
  groups.push({parts:names,axis:axes[axis],distance:step,label,blocks})
 }
 if(back){take(['搭脑'],1,1.1,'扣上搭脑');take(['靠背板'],1,1.1,'插入靠背板')}
 take([cap.name],1,back?7.2:1.75,back?'沿后足套下椅面':'落下面板')
 // Take off each end frame as a whole; later disassemble frames separately.
 for(let s of [1,-1]){
  let tag=s===1?'前':'后'
  take([tag+'左足',tag+'右足',tag+'横枨',tag+'牙条'],2,1.6*s,'合入'+tag+'框')
 }
 if(shelf){
  // Free the space above the shelf before lifting it past the side rails.
  take(['左牙条','右牙条'],1,1.6,'安放左右牙条')
  take(['下层搁板'],1,1.1,'将搁板套入侧枨')
 }
 for(let j of [1,-1])for(let i of [1,-1]){
  let name=(j===1?'前':'后')+(i===1?'右':'左')+'足'
  let id=pts.findIndex(o=>o.name===name),blocks=[]
  for(let jj=0;jj<pts.length;jj++)if(['横枨','牙条'].some(e=>pts[jj].name===name[0]+e)&&check(id,jj,0,1.6*i)>eps)blocks.push([name,pts[jj].name])
  groups.push({parts:[name],axis:'X',distance:1.6*i,label:'组装'+name,blocks})
 }
 let zc=zsum/mass, height=back?bt+.82:seat, edge=d/2+.5+zc
 return {parts:pts,clash,groups,joints,mass,zc,edge,height,ratio:edge/height,pass:clash.length===0&&groups.every(g=>!g.blocks.length)}
}
function displacement(p,e){
 const t=(a,b)=>Math.max(0,Math.min(1,(e-a)/(b-a)))
 let [x,y,z]=p.move
 let factor=p.name==='搭脑'?t(0,.35):p.name==='靠背板'?t(.06,.42):p.name==='下层搁板'?t(.70,1):t(.12,.49)
 return [x*t(.72,1),y*factor,z*t(.47,.72)]
}
if(typeof module!=='undefined')module.exports={kit,designs,volume,overlap}
// Compute first obstruction to linear removal, excluding parts already taken away.
const pulls=[[1,1],[1,-1],[0,-1],[0,1],[2,1],[2,-1]]
function obstruct(parts,names,choice){
 const [axis,sign]=pulls[choice],oc=[0,1,2].filter(k=>k!==axis)
 let limit=Infinity,hits=new Set()
 for (const p of parts.filter(p=>names.includes(p.name)))
 for (const q of parts.filter(p=>!names.includes(p.name)))
 for (const a of p.boxes)for(const b of q.boxes){
   if(!oc.every(k=>Math.min(a[k+3],b[k+3])-Math.max(a[k],b[k])>eps))continue
   if((sign===1?b[axis+3]-a[axis]:a[axis+3]-b[axis])<=eps)continue
   const gap=Math.max(0,sign===1?b[axis]-a[axis+3]:a[axis]-b[axis+3])
   if(gap+eps<limit){limit=gap;hits.clear()}
   if(Math.abs(gap-limit)<=eps)hits.add(q.name)
 }
 return {limit,hits:[...hits]}
}
if(typeof module!=='undefined')module.exports.obstruct=obstruct
