/* Each hard-mode member lives in chair coordinates. Its pose is changed about
   the same pivot as the swept solids. Orbiting never changes a joint angle. */
function BenchView(model,rules){
 const T=THREE, main=document.getElementById('whole'), detail=document.getElementById('focusWood')
 const touch=document.getElementById('pin'), field=main.parentNode
 let preview=new T.Scene(), scene=new T.Scene(), chair=makeChair(model,true)
 const group=chair.all, loose=group.map(g=>g.clone()),camera=new T.OrthographicCamera(-1,1,1,-1,.1,140)
 const anchor=new T.Group(),spare=new T.Group()
 scene.add(anchor);preview.add(spare)
 
 const axes=[new T.Vector3(1,0,0),new T.Vector3(0,1,0),new T.Vector3(0,0,1)]
 scenes()
 function scenes(){
  for(let stage of [scene,preview]){
    stage.add(new T.HemisphereLight(0xfff1de,0xd9b7ac,1.52))
    for(let [x,y,z,c,l] of [[-13,19,11,0xffe6bc,2.1],[6,13,-13,0xffde90,2.5],[9,6,11,0xfff1e4,.95]]){
      let a=new T.DirectionalLight(c,l);a.position.set(x,y,z);stage.add(a)
    }
  }
  for(let i=0;i<group.length;i++){
    let p=group[i]
    anchor.add(p);spare.add(loose[i])
    // The preview shares geometry but is independently positioned.
    p.traverse(o=>{if(o.isMesh){o.userData.base=o.material}})
    loose[i].traverse(o=>{if(o.isMesh){o.userData.base=o.material}})
  }
 }
 let amber=new Map(),red=new Map()
 function tint(mesh,kind){
   if(!kind){mesh.material=mesh.userData.base;return}
   let cache=kind==='red'?red:amber,base=mesh.userData.base
   if(!cache.has(base)){
    const m=base.clone();m.emissive.set(kind==='red'?0xcb2612:0xc57114);m.emissiveIntensity=kind==='red'?.46:.28
    cache.set(base,m)
   }
   mesh.material=cache.get(base)
 }
 let previous=-1
 function decorate(dec){
  if(previous===dec)return
  previous=dec;chair.design(dec)
  for(let [i,p] of group[7].children.entries())if(p.userData.ink){
    p.userData.base=p.material;loose[7].children[i].userData.base=loose[7].children[i].material=p.material
  }
 }
 let gl=null
 if(!document.body.classList.contains('flat')){
  try{
   gl=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:'low-power'})
   gl.setClearColor(0,0)
  }catch(e){gl=null}
 }
 function render(out,stage,coarse=false){
   let dpr=coarse?(gl?1:.95):Math.min(gl?2:1.55,Math.max(1.35,devicePixelRatio||1))
   let w=out.clientWidth||out.width,h=out.clientHeight||out.height
   dpr=Math.min(dpr,Math.sqrt((gl?1300000:590000)/(w*h)))
   if(!out.isConnected)dpr=1
   let x=Math.max(2,Math.round(w*dpr)),y=Math.max(2,Math.round(h*dpr))
   if(out.width!==x||out.height!==y){out.width=x;out.height=y}
   if(gl&&!gl.getContext().isContextLost()){
    if(gl.domElement.width!==x||gl.domElement.height!==y)gl.setSize(x,y,false)
    gl.render(stage,camera)
    const ctx=out.getContext('2d');ctx.clearRect(0,0,x,y);ctx.drawImage(gl.domElement,0,0)
   }else paintSoftware(out,stage,camera)
 }
 function setPose(p,id,rot,offset,spin){
   const c=new T.Vector3(...rules.centers[id]),m=new T.Matrix4()
   m.set(rot[0],rot[1],rot[2],0,rot[3],rot[4],rot[5],0,rot[6],rot[7],rot[8],0,0,0,0,1)
   if(spin)m.premultiply(new T.Matrix4().makeRotationAxis(axes['xyz'.indexOf(spin.axis)],spin.angle))
   p.quaternion.setFromRotationMatrix(m)
   p.position.copy(c).sub(c.applyMatrix4(m))
   if(offset)p.position.add(offset)
   p.updateMatrix()
 }
 function orbit(az,el){
   const e=Math.cos(el)
   camera.position.set(55*e*Math.sin(az),55*Math.sin(el),55*e*Math.cos(az))
   camera.lookAt(0,0,0);camera.updateMatrixWorld()
 }
 function frame(cx,cy,h,ratio){
   camera.left=cx-h*ratio/2;camera.right=cx+h*ratio/2
   camera.top=cy+h/2;camera.bottom=cy-h/2;camera.updateProjectionMatrix()
 }
 const bounds=group.map(g=>new T.Box3().setFromObject(g))
 function screenBounds(i,p,rotation){
   const m=camera.matrixWorldInverse.clone().multiply(p.matrix)
   if(rotation){
     let c=new T.Vector3(...rules.centers[i]).applyMatrix4(m)
     let r=bounds[i].getSize(new T.Vector3()).length()*.48
     return new T.Box3().setFromCenterAndSize(c,new T.Vector3(2*r,2*r,1))
   }
   return bounds[i].clone().applyMatrix4(m)
 }
 const view={az:.56,el:.273,zoom:1}
 function reset(){view.az=.56;view.el=.273;view.zoom=1}
 function icon(i){
   const c=document.createElement('canvas');c.width=184;c.height=100
   study(i,rules.identity,null,c,true);return c.toDataURL('image/webp',.94)
 }
 function study(i,rot,spin,out=detail,iconMode=false,fast=false){
   for(let j=0;j<loose.length;j++)loose[j].visible=i===j
   const p=loose[i]
   setPose(p,i,rot,null,spin)
   orbit(iconMode?(i<=4?1.13:.37):view.az,iconMode?(i===6?.63:.29):view.el)
   const b=screenBounds(i,p,false), c=b.getCenter(new T.Vector3()),d=b.getSize(new T.Vector3())
   const ratio=(out.clientWidth||out.width)/(out.clientHeight||out.height)
   frame(c.x,c.y,Math.max(d.y,d.x/ratio,.46)*(iconMode?1.12:1.20),ratio)
   render(out,preview,!!spin||fast)
 }
 const front=document.getElementById('facing')
 function pin(node,xyz){
   let p=new T.Vector3(...xyz).project(camera)
   node.style.left=(50+50*p.x)+'%';node.style.top=(50-50*p.y)+'%'
 }
 const arrow=document.getElementById('approach'),floor=document.getElementById('baseShade')
 function draw(a){
   const {on,id,dir,rotation,mark,hit,spin,dec,fast}=a
   decorate(dec)
   const fly=id>0&&dir>=0
   if(id&&detail.clientWidth>0)study(id,rotation,spin,detail,false,fast)
   orbit(view.az,view.el)
   let b=new T.Box3(),ratio=main.clientWidth/main.clientHeight
   // Keep the entire stroke in frame while the chosen part moves into the chair.
   const delta=fly?new T.Vector3(...rules.offsets[dir]):null
   for(let j=0;j<group.length;j++){
    const p=group[j],moving=fly&&j===id
    p.visible=on.includes(j)||moving
    if(!p.visible)continue
    for(let mesh of p.children)tint(mesh,moving?(a.bad?'red':'amber'):hit===j?'red':null)
    if(moving){
      setPose(p,j,rotation,delta.clone().multiplyScalar(a.from),spin)
      b.union(screenBounds(j,p,false))
      setPose(p,j,rotation,delta.clone().multiplyScalar(a.distance),spin)
    }else{
      setPose(p,j,rules.identity,null,null)
    }
    b.union(screenBounds(j,p,false))
   }
   let center=b.getCenter(new T.Vector3()),d=b.getSize(new T.Vector3())
   frame(center.x,center.y,Math.max(d.y*1.14,d.x*1.17/ratio,15.2)/view.zoom,ratio)
   render(main,scene,!!fast||!!spin)
   touch.hidden=!mark
   if(mark){pin(touch,mark);touch.classList.toggle('good',!!a.good)}
   arrow.hidden=!fly||!!mark||!!spin||!!a.moving
   if(!arrow.hidden){
     const t=new T.Vector3(...rules.centers[id]).addScaledVector(delta,a.distance)
     const vec=delta.clone().transformDirection(camera.matrixWorldInverse)
     let an=Math.atan2(vec.y,-vec.x)
     pin(arrow,t.toArray());arrow.style.setProperty('--angle',an+'rad')
   }
   let hasFront=on.includes(5),v=new T.Vector3(0,0,hasFront?0:-3.5).project(camera)
   floor.style.left=(50+50*v.x)+'%';floor.style.top=(50-50*v.y)+'%'
   floor.style.width=(100*14/(camera.right-camera.left))+'%';floor.style.height=(hasFront?15:7)+'%'
   let f=new T.Vector3(0,0,1).transformDirection(camera.matrixWorldInverse)
   front.style.setProperty('--az',Math.atan2(-f.y,f.x)+'rad')
 }
 return {draw,view,reset,icon,decorate,software:!gl}
}
