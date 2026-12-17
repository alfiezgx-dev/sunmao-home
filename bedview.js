/* A rigid transform at each hinge. All meshes are authored in the open pose.
   The folding foot rotates in wing space, then follows its parent wing. */
function BedView(){
 'use strict'
 const T=THREE,bed=makeDaybed(T),scene=new T.Scene(),camera=new T.OrthographicCamera(-12,12,10,-10,.1,140)
 const cat=createKitten(T),pi=Math.PI,group=new T.Group()
 const all=[bed.base,...bed.wings,...bed.feet,...bed.parts,bed.pillow]
 const cam={az:.56,el:.43,scale:1}
 function reset(){Object.assign(cam,{az:.56,el:.43,scale:1})}
 let gl=null
 if(!document.body.classList.contains('flat')){
  try{gl=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:'low-power'})
   gl.setClearColor(0,0)
  }catch(e){gl=null}
 }
 scene.add(group)
 for(const m of all){group.add(m);m.matrixAutoUpdate=false}
 group.add(cat.group)
 scene.add(new T.HemisphereLight(0xfff1de,0xd7bda0,1.42))
 for(let [x,y,z,c,l] of [[-13,19,11,0xffe6bc,1.86],[6,13,-13,0xffde90,2.1],[9,6,11,0xfff1e4,.96]]){
    const a=new T.DirectionalLight(c,l);a.position.set(x,y,z);scene.add(a)
 }
 // Soft shadows mark the fixed base and the two pairs of moving feet.
 const c=document.createElement('canvas');c.width=c.height=128
 let ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#ffffff');g.addColorStop(.54,'#ffffff80');g.addColorStop(1,'#ffffff00')
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 const blur=new T.CanvasTexture(c),shadows=[]
 function shade(x,y,z,w,h,opacity){
   const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:0x160602,map:blur,transparent:true,opacity,depthWrite:false}))
   o.position.set(x,y,z);o.rotation.x=-pi/2;scene.add(o);shadows.push(o);return o
 }
 const ground=shade(0,0,0,19,12,.64),softCat=shade(0,3.056,0,4.7,3.5,.57)
 const pads=[[],[]]
 for(let j=0;j<2;j++)for(let z of [-4,4]){
   const sign=j*2-1
   shade(sign*3.165,.02,z,2.6,1.65,.79)
   pads[j].push(shade(sign*8.43,.02,z,2.9,1.66,.77))
 }
 const vec=(x,y,z)=>new T.Vector3(x,y,z)
 const move=(x,y,z)=>new T.Matrix4().makeTranslation(x,y,z)
 const pivot=(x,y,z,r)=>move(x,y,z).multiply(r).multiply(move(-x,-y,-z))
 const rz=a=>new T.Matrix4().makeRotationZ(a),ry=a=>new T.Matrix4().makeRotationY(a)
 function render(canvas,fast=false,icon=false){
  const w=canvas.clientWidth||canvas.width,h=canvas.clientHeight||canvas.height
  const factor=icon?1:Math.min(fast?.95:Math.min(2,Math.max(1.45,devicePixelRatio||1)),Math.sqrt((gl?1400000:720000)/(w*h)))
  const x=Math.max(2,Math.round(w*factor)),y=Math.max(2,Math.round(h*factor))
  if(canvas.width!==x||canvas.height!==y){canvas.width=x;canvas.height=y}
  if(gl&&!gl.getContext().isContextLost()){
    if(gl.domElement.width!==x||gl.domElement.height!==y)gl.setSize(x,y,false)
    gl.render(scene,camera)
    const ctx=canvas.getContext('2d');ctx.clearRect(0,0,x,y);ctx.drawImage(gl.domElement,0,0)
  }else window.paintSoftware(canvas,scene,camera)
 }
 function orbit(az,el){
   let r=55*Math.cos(el)
   camera.position.set(r*Math.sin(az),55*Math.sin(el),r*Math.cos(az));camera.lookAt(0,0,0);camera.updateMatrixWorld()
 }
 function frame(cx,cy,h,ratio){
   camera.left=cx-h*ratio/2;camera.right=cx+h*ratio/2
   camera.top=cy+h/2;camera.bottom=cy-h/2;camera.updateProjectionMatrix()
 }
 function icon(i,style){
   bed.decorate(style)
   let o=bed.parts[i]
   for(let p of [...all,...shadows,cat.group])p.visible=p===o
   o.matrix.identity()
   const c=document.createElement('canvas');c.width=208;c.height=114
   orbit(i===4?-1.12:i===5?1.12:1.28,i===2||i===3?.88:.38)
   const b=new T.Box3().setFromObject(o).applyMatrix4(camera.matrixWorldInverse)
   const cen=b.getCenter(vec()),sz=b.getSize(vec()),ar=c.width/c.height
   frame(cen.x,cen.y,Math.max(sz.y,sz.x/ar)*1.13,ar)
   render(c,false,true)
   return c.toDataURL('image/webp',.94)
 }
 const hover=.0
 function paint(canvas,s,opt){
   if(!canvas.clientWidth||!canvas.clientHeight)return
   const {b=0,id=-1,hero=false,style=0,spin=0,wing,leg,drop=0,tilt=0,sag=0,load=0,hop=1,fast=false,showPoint=false}=opt
   const won=hero||s.step==='rest'
   bed.decorate(style)
   for(let o of [...all,...shadows]){o.visible=true;if(!o.matrixAutoUpdate)o.matrix.identity()}
   const ratio=canvas.clientWidth/canvas.clientHeight
   orbit(cam.az,cam.el)
   const sides=[],ext=[],height=[]
   for(let j=0;j<2;j++){
    const sign=j*2-1
    const down=b===j&&wing!=null?wing:+s.wings[j],out=b===j&&leg!=null?leg:+s.feet[j]
    const mw=pivot(sign*3.6,3,0,rz(sign*((1-down)*pi/2-(b===j?tilt:0))))
    const mf=pivot(sign*8.43,2.35,0,rz(-sign*(1-out)*pi/2))
    sides.push(mw)
    bed.wings[j].matrix.copy(mw)
    bed.feet[j].matrix.copy(mw).multiply(mf)
    for(let o of pads[j])o.visible=down>.96&&out>.97
    ext.push(4.5+4.5*Math.sin(down*pi/2))
    height.push(3+5.4*Math.cos(down*pi/2))
   }
   ground.scale.x=.7+.5*(ext[0]+ext[1])/18
   let marker
   for(let i=0;i<6;i++){
    const p=bed.parts[i],loose=i===id
    p.visible=s.fitted[i]||loose
    if(!p.visible)continue
    const j=i%2,x=(2*j-1)*[6.18,6.12,8.6][Math.floor(i/2)]
    if(loose){
      const offset=(b*2-1)*Math.abs(x)-x,top=s.wings[b]?2.5:6.7
      const lift=top*(1-drop)
      p.matrix.copy(move(offset,lift,0)).multiply(pivot(x,0,0,ry((s.turns[i]+spin)*pi/2)))
      marker=vec(x+offset,3.07,i<2?4.1:i<4?.27:3.92).applyMatrix4(sides[b])
    }else{
      p.matrix.copy(sides[j])
      if(i===2+b&&sag)p.matrix.multiply(move(0,-sag,0))
    }
   }
   bed.pillow.visible=won||load>0
   if(!won&&load>0)bed.pillow.matrix.copy(sides[b]).multiply(move(6.55+(b*2-1)*6.24,2.8*(1-load)-sag,0))
   cat.group.visible=softCat.visible=won&&!hero
   if(cat.group.visible){
    const u=hop,fall=Math.sin(u*pi)
    cat.group.position.set(1.9+(1-u)*2,3.05*u+fall*2.9,5.75*(1-u)+.28)
    cat.group.rotation.y=cam.az*.3+.08
    cat.group.scale.setScalar(.87)
    softCat.position.x=cat.group.position.x;softCat.material.opacity=.55*u
    cat.tick(performance.now()/1000)
   }
   const a=Math.abs(Math.cos(cam.az)),z=Math.abs(Math.sin(cam.az)),e=Math.abs(Math.sin(cam.el)),k=Math.cos(cam.el)
   const span=ext[0]+ext[1],tall=Math.max(...height,s.fitted[4]?6.1:s.fitted[5]?5.3:3.35,won?7:0)
   let top=Math.max(tall,id>=0?(s.wings[b]?5.55:9.75)+(id>=4?3.2:0):0)
   let width=(a*span+z*9.38)*1.07
   let h=k*top+e*(a*9.35+z*span)
   if(id>=0){width=Math.max(width,21.5);h+=.8}
   const cen=vec(id>=0?0:(ext[1]-ext[0])/2,top*.49,0).applyMatrix4(camera.matrixWorldInverse)
   frame(cen.x,cen.y,Math.max(h*1.10,width/ratio,hero?10.6:11.2)/cam.scale,ratio)
   render(canvas,fast)
   if(hero)return
   function place(el,p){
     const u=p.project(camera)
     // Keep anchors off neighbouring controls when the camera is zoomed in.
     el.style.visibility=Math.abs(u.x)>.98||Math.abs(u.y)>.98?'hidden':''
     el.style.left=50+u.x*50+'%';el.style.top=50-u.y*50+'%'
   }
   for(let j=0;j<2;j++){
    const location=vec((2*j-1)*7.58,2.8,4.56).applyMatrix4(sides[j])
    place(document.getElementById('bTag'+j),location)
   }
   const ring=document.getElementById('bedRing')
   ring.hidden=!showPoint
   if(showPoint)place(ring,marker||vec((b*2-1)*(s.feet[b]?6.18:8.43),s.feet[b]?2.99:2.34,4.12).applyMatrix4(sides[b]))
 }
 return {cam,reset,paint,icon}
}
