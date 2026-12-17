/* Camera and articulation for a single stand-alone, dependency-free game page. */
function Workshop(canvas,model){
 const T=THREE, s=new T.Scene(), camera=new T.OrthographicCamera(-12,12,10,-10,.1,160)
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:'low-power'})
 renderer.setClearColor(0,0);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 const chair=makeChair(model),kitty=createKitten(T)
 const stage=new T.Group(),tilt=new T.Group(),furn=new T.Group(), groups=chair.all
 s.add(stage);stage.add(tilt);tilt.position.z=-4;tilt.add(furn);furn.position.z=4
 groups.forEach(g=>furn.add(g));furn.add(kitty.group);kitty.group.visible=false
 s.add(new T.HemisphereLight(0xfff0db,0xd9b7ac,1.53))
 function sun(x,y,z,c,l){
  let a=new T.DirectionalLight(c,l);a.position.set(x,y,z);a.target.position.set(0,6,0)
  s.add(a);s.add(a.target);return a
 }
 const key=sun(-13,25,11,0xffe6bc,2.1),rim=sun(6,19,-13,0xffde90,2.5),fill=sun(9,12,11,0xfff1e4,.93)
 key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.00022;key.shadow.normalBias=.026
 Object.assign(key.shadow.camera,{left:-14,right:14,top:15,bottom:-14,near:1,far:65});key.shadow.camera.updateProjectionMatrix()
 const glow=new T.MeshBasicMaterial({color:0xffdd85,opacity:.22,transparent:true,depthWrite:false})
 const ghost=groups.map(g=>{const h=g.clone();h.children.forEach(o=>{o.material=glow;o.castShadow=false});furn.add(h);return h})
 const ground=new T.Mesh(new T.PlaneGeometry(43,38),new T.ShadowMaterial({opacity:.25,transparent:true,depthWrite:false,color:0x33100a}))
 ground.rotation.x=-Math.PI/2;ground.position.y=-.035;ground.receiveShadow=true;stage.add(ground)
 let tex=document.createElement('canvas');tex.width=tex.height=128;
 let g=tex.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64)
 gr.addColorStop(0,'#fff');gr.addColorStop(.4,'#ffffffaa');gr.addColorStop(1,'#ffffff00')
 g.fillStyle=gr;g.fillRect(0,0,128,128)
 let blur=new T.CanvasTexture(tex)
 function contact(parent,x,y,z,w,d,a){
  let p=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({color:0x220907,map:blur,transparent:true,opacity:a,depthWrite:false}))
  p.position.set(x,y,z);p.rotation.x=-Math.PI/2;parent.add(p);return p
 }
 const shadow=contact(stage,0,-.013,0,17,14,.55),rear=[],front=[]
 for(let i of [-4,4]){rear.push(contact(stage,i,0,-3.5,3.8,3.1,.86));front.push(contact(stage,i,0,3.5,3.7,3.1,.86))}
 let catShadow=contact(furn,0,7.71,.15,5,3.7,.64)
 const cameraState={angle:-.46,up:.202,scale:1}
 let W,H,px,vis=false,dim=0
 function size(){
  W=innerWidth;H=innerHeight;px=Math.min(2,devicePixelRatio||1,Math.sqrt(2350000/(W*H)))
  renderer.setPixelRatio(px);renderer.setSize(W,H,false)
 }
 function view(cx,cy,h,center=[0,7.15,0],up=cameraState.up){
   let u=H/h, f=W/u, v=H/u
   camera.left=-cx*f;camera.right=(1-cx)*f;camera.top=cy*v;camera.bottom=-(1-cy)*v
   camera.position.set(center[0],center[1]+Math.sin(up)*46,center[2]+Math.cos(up)*46)
   camera.lookAt(...center);camera.updateProjectionMatrix()
 }
 function paint(a){
  if(W!==innerWidth||H!==innerHeight)size()
  if(a.dec!==dim){dim=a.dec;chair.design(dim)}
  let phone=W/H<1.035,playing=a.play,wide=W/H>1.8
  let cx=phone?.5:playing?.613:.662, cy=phone?playing?.505:.534:playing?.457:.506
  let length=phone?Math.min(W*.939,H*(playing?.451:.471)):Math.min(W*(playing?.456:.493),H*(playing?.621:.72))
  if(W/H>1.035&&H<541){cy=playing?.451:.471;length=H*(playing?.54:.64)}
  let units=16.95*H/(length*cameraState.scale)
  let raise=a.lift||0
  view(cx,cy,units*(1+raise*.155),[0,7.1+raise*1.05,0],cameraState.up+.164*raise)
  stage.rotation.y=cameraState.angle
  tilt.rotation.x=-a.lean||0
  let burst=a.burst||0
  const spread=[[0,0,-1.7],[0,0,.2],[0,0,2.4],[0,3.0,0],[0,4.55,-.03],[0,5.1,0]]
  for(let i=0;i<6;i++){
   let o=groups[i],on=a.on.includes(i),fly=a.selected===i
   o.visible=on||fly||burst>0;ghost[i].visible=false
   if(!o.visible)continue
   o.rotation.y=0;o.position.set(0,0,0)
   if(burst>0)o.position.set(...spread[i].map(u=>u*burst))
   if(fly){
    const t=a.dist
    if(i===1)o.position.z=2.0*t
    if(i===2)o.position.z=2.1*t
    if(i===3){o.position.y=7.6*t;o.rotation.y=a.turn||0}
    if(i===4){o.position.y=Math.min(1,t*3)*.95;o.position.z=Math.max(0,(t-.333)*3.9)}
    if(i===5)o.position.y=2*t
    ghost[i].visible=!!(a.showTarget&&t>.6)
    if(a.bump)o.position.x+=a.bump
   }
  }
  shadow.material.opacity=a.on.includes(2)?.52:.24
  front.forEach(p=>p.visible=a.on.includes(2)&&!a.lean&&!burst)
  catShadow.visible=kitty.group.visible=a.cat!=null
  if(a.cat!=null){
    let u=Math.min(a.cat/.71,1),k=kitty.group
    k.position.set(7*(1-u),.15+7.54*u+3.4*Math.sin(u*Math.PI),2.6*(1-u)+.18)
    k.rotation.y=.27-.65*(1-u)
    let squash=.09*Math.max(0,1-Math.abs(a.cat-.76)*9)
    k.scale.set(1+squash*.6,1-squash,1+squash*.6)
    catShadow.material.opacity=.6*u;kitty.tick(Math.max(0,a.cat-.71))
  }
  if(a.palace!==vis){
    vis=a.palace;key.color.set(vis?0xffd5b6:0xffe6bc);rim.color.set(vis?0xcbdfff:0xffde90)
  }
  renderer.render(s,camera)
 }
 function icons(){
  let list=[],can=document.createElement('canvas');can.width=240;can.height=142
  renderer.setPixelRatio(1);renderer.setSize(240,142,false);renderer.shadowMap.enabled=false
  W=240;H=142
  ground.visible=shadow.visible=catShadow.visible=false;[...ghost,...front,...rear].forEach(m=>m.visible=false)
  for(let i=1;i<=6;i++){
    let t=i===6?4:i; if(i===6)chair.design(1);stage.rotation.y=t===1?-.7:t===3?-.405:-.24
    groups.forEach((g,j)=>g.visible=j===t)
    let [h,y,z,p]=[[0],[10.5,4.7,0,.39],[9.1,3.5,3.5,.18],[10,7.32,0,.58],[7.1,10.48,-3.5,.1],[7.9,13.16,-3.5,.14]][t]
    view(.5,.5,h,[z*Math.sin(stage.rotation.y),y,z*Math.cos(stage.rotation.y)],p)
    renderer.render(s,camera)
    let ctx=can.getContext('2d');ctx.clearRect(0,0,240,142);ctx.drawImage(canvas,0,0)
    list[i]=can.toDataURL()
  }
  chair.design(dim);ground.visible=shadow.visible=true;rear.forEach(m=>m.visible=true);renderer.shadowMap.enabled=true;size()
  return list
 }
 size()
 return {cameraState,paint,icons,reset(){Object.assign(cameraState,{angle:-.46,up:.202,scale:1})},dispose(){renderer.dispose()}}
}
