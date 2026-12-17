/* A travelling couch inspired by lacquer and silk. All coordinates here are
   the open pose. The two outer frames and their trestles pivot separately. */
function makeDaybed(T){
 'use strict'
 const pi=Math.PI,sides=[-1,1]
 const groups=n=>Array.from({length:n},()=>new T.Group())
 const [base,pillow]=groups(2),wings=groups(2),feet=groups(2),parts=groups(6)
 const mat=(color,r=.4,m=.08,map=null)=>new T.MeshStandardMaterial({color,map,roughness:r,metalness:m})
 const black=mat(0x291813,.31),lacquer=mat(0x4c2016,.3),cherry=mat(0x862819,.34),
   scarlet=mat(0xba391f,.35),gold=mat(0xebb456,.3,.44),bronze=mat(0xb3722c,.45,.28),
   ivory=mat(0xffdf8f,.39,.2),jade=mat(0x339487,.26),recess=mat(0x100b09,.95)
 const accents=[jade,scarlet],ornaments=[]
 function fabric(w,h,paint,metal=.01){
  const c=document.createElement('canvas');c.width=w;c.height=h
  paint(c.getContext('2d'),w,h)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return mat(0xfffcf6,.74,metal,map)
 }
 // Painted motifs have no collision surfaces.
 // Short grain strokes beneath the lacquer catch light along the rails.
 const grain=fabric(512,256,(c,w,h)=>{
   c.fillStyle='#eee2d5';c.fillRect(0,0,w,h)
   for(let j=0;j<h;j+=1.27){
    c.strokeStyle=j%4<1?'#5638233b':'#f9f1d59f';c.lineWidth=.85
    c.beginPath()
    for(let i=0;i<=w;i+=5){
     const y=j+2.6*Math.cos(.03*i+.04*j)+1.2*Math.sin(.51*j+.08*i)
     c.lineTo(i,y)
    }
    c.stroke()
   }
 }).map
 grain.wrapS=grain.wrapT=T.RepeatWrapping
 for(const m of [lacquer,cherry,black]){m.color.multiplyScalar(1.34);m.map=grain}
 function rosette(c,x,y,r,n,col){
  c.save();c.translate(x,y);c.scale(r,r);c.strokeStyle=col;c.lineWidth=.043
  for(let i=0;i<n;i++){
   c.beginPath();c.moveTo(0,.14);c.bezierCurveTo(-.26,.5,-.17,.77,0,.98)
   c.bezierCurveTo(.17,.77,.26,.5,0,.14);c.stroke();c.rotate(2*pi/n)
  }
  c.beginPath();c.arc(0,0,.2,0,2*pi);c.stroke();c.restore()
 }
 function field(center){
  return fabric(center?768:512,768,(c,w,h)=>{
   c.fillStyle='#be8749';c.fillRect(0,0,w,h)
   let r=65234
   for(let x=0;x<w;x+=8)for(let y=0;y<h;y+=8){
    r=r*16807%2147483647
    c.save();c.translate(x+4,y+4);if((x+y)%16)c.rotate(pi/2)
    c.fillStyle=['#e9b869','#e6b365','#e0a961','#ecbc70'][r%4];c.fillRect(-4,-3.6,8,7.2)
    c.fillStyle='#fad790';c.fillRect(-3,-2.8,6,1.3);c.restore()
   }
   for(const [d,t,col] of [[6,13,'#773c1e'],[18,10,'#9b5629'],[26,4,'#ffe899'],[32,3,'#9a5526']]){
    c.strokeStyle=col;c.lineWidth=t;c.strokeRect(d,d,w-2*d,h-2*d)
   }
   c.fillStyle='#ffcb6e'
   for(let i=36;i<w-26;i+=16)for(const y of [16,h-16])c.fillRect(i,y-4,9,8)
   for(let i=36;i<h-26;i+=16)for(const x of [16,w-16])c.fillRect(x-4,i,8,9)
   for(let s of sides)for(let t of sides){
    c.save();c.translate(s===1?38:w-38,t===1?38:h-38);c.scale(s,t)
    c.strokeStyle='#9c5829';c.lineWidth=5
    c.beginPath();c.moveTo(2,106);c.lineTo(2,7);c.lineTo(78,7);c.lineTo(78,30)
    c.lineTo(29,30);c.lineTo(29,76);c.lineTo(6,76);c.stroke()
    rosette(c,78,78,32,8,'#a35c2e');c.restore()
   }
   if(center){
    c.save();c.globalAlpha=.54
    for(const rad of [130,143,156]){
     c.strokeStyle=rad===143?'#ae6c32':'#c47a39';c.lineWidth=rad===143?6:3
     c.beginPath();c.arc(w/2,h/2,rad,0,2*pi);c.stroke()
    }
    rosette(c,w/2,h/2,131,12,'#b06933')
    rosette(c,w/2,h/2,72,8,'#b06933');c.restore()
   }
   const shade=c.createRadialGradient(w/2,h/2,80,w/2,h/2,h*.67)
   shade.addColorStop(0,'#ffecb233');shade.addColorStop(.73,'#87460c09');shade.addColorStop(1,'#481c0555')
   c.fillStyle=shade;c.fillRect(0,0,w,h)
  })
 }
 const cane=field(false),wideCane=field(true)
 const ribbons=[0,1].map(i=>fabric(96,1024,(c,w,h)=>{
   c.fillStyle=i?'#9b2518':'#14655c';c.fillRect(0,0,w,h)
   c.strokeStyle='#ffcb70';c.lineWidth=4
   for(const a of [3,11])c.strokeRect(a,-10,w-2*a,h+20)
   for(let j=0;j<8;j++){
    c.save();c.translate(48,64+j*128)
    c.beginPath();c.moveTo(0,-62);c.lineTo(34,0);c.lineTo(0,62);c.lineTo(-34,0);c.closePath()
    c.stroke();rosette(c,0,0,26,8,'#fff5b0')
    c.fillStyle='#ffdc8c';c.beginPath();c.arc(0,0,6,0,2*pi);c.fill();c.restore()
   }
 }))
 const silk=fabric(512,1024,(c,w,h)=>{
   c.fillStyle='#971f15';c.fillRect(0,0,w,h)
   for(let i=0;i<8;i++)for(let j=0;j<=16;j++){
    const x=i*64+32*(j%2),y=j*64
    rosette(c,x,y,27,6,'#ef8b45')
    c.fillStyle='#edb36b';c.fillRect(x-3,y-3,6,6)
   }
   for(const x of [13,29,483,499]){c.fillStyle='#efb666';c.fillRect(x,0,6,h)}
 })
 const art=[0,1].map(style=>fabric(512,1024,(c,w,h)=>{
   c.fillStyle='#692013';c.fillRect(0,0,w,h)
   if(window.drawInlay)window.drawInlay(c,style)
   else rosette(c,256,512,200,9,'#ffdb7a')
 },.15))
 let bins
 function start(){bins=new Map()}
 function end(group){
  for(const [m,b] of bins){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(b.u,2));g.setIndex(b.i)
   const mesh=new T.Mesh(g,m);mesh.castShadow=true;mesh.receiveShadow=true
   if(m===art[0])ornaments.push(mesh)
   group.add(mesh)
  }
 }
 function add(g,m,x,y,z,rx=0,ry=0,rz=0){
  if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);if(rz)g.rotateZ(rz)
  g.translate(x,y,z)
  if(!bins.has(m))bins.set(m,{p:[],n:[],u:[],i:[]})
  const b=bins.get(m),k=b.p.length/3,att=g.attributes
  b.p.push(...att.position.array);b.n.push(...att.normal.array)
  if(m.map===grain){
   const a=att.position,params=g.parameters
   let vertical=params.height&&params.height>Math.max(params.width,params.depth)
   for(let j=0;j<a.count;j++){
    const x=a.getX(j),y=a.getY(j),z=a.getZ(j)
    b.u.push((vertical?y:x+z)/4.52,(vertical?x+z:y+.175*x-.125*z)/2.28)
   }
  }else if(att.uv)b.u.push(...att.uv.array)
  else for(let i=0;i<att.position.count;i++)b.u.push(0,0)
  if(g.index){for(let i of g.index.array)b.i.push(i+k)}else for(let i=0;i<att.position.count;i++)b.i.push(k+i)
  g.dispose()
 }
 function box(x,y,z,w,h,d,m,rx=0){add(new T.BoxGeometry(w,h,d),m,x,y,z,rx)}
 function cap(x,y,z,r,d,m,ax=0){add(new T.CylinderGeometry(r,r,d,16),m,x,y,z,ax===1?0:pi/2,ax===0?pi/2:0)}
 function strip(points,r,m){
  const curve=new T.CatmullRomCurve3(points.map(q=>new T.Vector3(...q)))
  add(new T.TubeGeometry(curve,points.length*3,r,5,false),m,0,0,0)
 }
 function relief(path,m,x,y,z,depth,rot=0){
  const g=new T.ExtrudeGeometry(path,{depth,bevelSegments:1,bevelSize:.02,bevelThickness:.018,curveSegments:7})
  g.translate(0,0,-depth/2);add(g,m,x,y,z,0,rot)
 }
 function leg(x,z,fixed){
  const top=fixed?2.35:2.05
  box(x,(top+.24)/2,z,.49,top-.24,.49,lacquer)
  box(x,.13,z,.59,.26,.59,black)
  for(const [y,h,r,m] of [[.28,.05,.6,gold],[.38,.13,.54,cherry],[.48,.036,.56,bronze],[1.84,.045,.53,bronze],[1.97,.18,.55,cherry]])
   box(x,y,z,r,h,r,m)
  for(const side of sides)box(x+side*.164,1.15,z+Math.sign(z)*.248,.021,1.26,.012,bronze)
  if(!fixed){
   // Slim trunnions nest inside the end rails as the feet tuck away.
   const pin=Math.sign(x)*8.43
   box(x,2.189,z,.42,.31,.44,black)
   box((x+pin)/2,2.184,z,.45,.25,.32,cherry)
   cap(pin,2.35,z,.148,.61,bronze,2)
  }
 }
 function deck(x,w,m){
  box(x,2.883,0,w,.19,7.53,black)
  box(x,2.985,0,w-.12,.022,7.42,cherry)
  add(new T.PlaneGeometry(w-.23,7.32),m,x,3,0,-pi/2)
  for(const k of sides)box(x+k*(w/2-.078),2.994,0,.026,.014,7.42,gold)
 }
 function fillet(x,w,z){
  const s=Math.sign(z)
  for(const [y,d,h,m] of [[2.405,.04,.055,bronze],[2.53,.03,.044,cherry],[2.84,.04,.05,cherry],[2.929,.03,.032,gold]])
   box(x,y,z+s*.34,w,h,d,m)
  for(const k of sides){
   const t=x+k*(w/2-.22)
   cap(t,2.689,z+s*.351,.071,.034,gold,2)
  }
 }
 start()
 box(0,2.57,0,7.2,.43,7.54,lacquer)
 for(const s of sides){
  const z=s*4.11
  box(0,2.675,z,7.2,.65,.68,black);fillet(0,7.2,z)
  for(const t of sides)leg(t*3.165,s*4.02,true)
  const edge=new T.Shape()
  edge.moveTo(-2.95,2.36);edge.lineTo(2.95,2.36);edge.lineTo(2.95,1.23)
  edge.bezierCurveTo(2.57,1.23,2.77,1.76,2.32,1.78);edge.quadraticCurveTo(0,2.28,-2.32,1.78)
  edge.bezierCurveTo(-2.77,1.76,-2.57,1.23,-2.95,1.23);edge.closePath()
  relief(edge,lacquer,0,0,s*4.112,.3)
  strip([[-2.85,1.49,s*4.273],[-2.52,1.85,s*4.273],[0,2.15,s*4.273],[2.52,1.85,s*4.273],[2.85,1.49,s*4.273]],.025,gold)
  box(s*3.165,.86,0,.24,.24,7.57,lacquer)
  for(let t of sides){
   box(s*3.165,.86,t*3.37,.25,.255,.08,bronze)
   cap(s*3.6,3,t*4.15,.122,.65,bronze,2)
   cap(s*3.6,3,t*4.48,.103,.08,gold,2)
   cap(s*3.6,3,t*4.53,.051,.035,black,2)
  }
 }
 deck(0,7.19,wideCane)
 end(base)
 for(let i=0;i<2;i++){
  const s=sides[i],X=s*6.18,A=accents[i],B=s*8.6
  const tab=i?.53:.88,depth=.68
  const post=i?.29:.4
  start()
  box(s*3.82,2.675,0,.44,.65,7.54,lacquer)
  // Outer stile with two open rectangular mortises for the end screen.
  box(B,2.46,0,.8,.22,8.9,black)
  box(B,2.785,0,.8,.43,7.3,lacquer)
  for(const k of sides){
   const z=k*4.11,L=tab
   for(const t of sides){
    box(B+t*(.2+post/4),2.785,k*3.92,.4-post/2,.43,.54,lacquer)
    box(B,2.785,k*(3.92+t*(.27+post/2)/2),post,.43,.27-post/2,lacquer)
   }
   box(B,2.575,k*3.92,post,.01,post,recess)
   for(const t of sides){
    box(B,3.004,k*3.92+t*(post/2+.02),post+.08,.009,.04,bronze)
    box(B+t*(post/2+.02),3.004,k*3.92,.04,.009,post,bronze)
   }
   cap(B,3.005,k*3.24,.146,.025,gold,1)
   cap(B,3.023,k*3.24,.108,.022,A,1)
   box(B,2.785,k*4.32,.8,.43,.26,lacquer)
   box(B+s*.401,2.85,k*3.92,.025,.23,.54,bronze)
   // Open lap for the beam. The shoulders on the beam fill these steps.
   box(X,2.40,z,L,.10,depth,recess)
   for(const [x0,x1] of [[3.6,6.18-L/2],[6.18+L/2,8.2]]){
    const x=s*(x0+x1)/2,w=x1-x0
    box(x,2.675,z,w,.65,depth,black);fillet(x,w,z)
    // The mat can rest on the rebates without its central beam, but sags
    // under load. Leave the lap open so a beam can drop between them.
    const inset=Math.max(x0,4.04)
    box(s*(inset+x1)/2,2.728,k*3.684,x1-inset,.12,.17,lacquer)
   }
   cap(s*8.43,2.394,k*4.451,.16,.075,bronze,2)
   cap(s*8.43,2.394,k*4.497,.092,.032,gold,2)
   cap(s*8.43,2.394,k*4.518,.045,.031,black,2)
   box(X-s*(L/2+.24),2.999,z,.18,.025,.18,A)
   box(s*3.79,3.012,z,.34,.03,.32,bronze)
  }
  for(const [h,m] of [[2.505,bronze],[2.572,cherry],[2.878,gold]])
   box(B+s*.409,h,0,.025,.038,7.11,m)
  end(wings[i])
  start()
  for(let k of sides)leg(s*8.73,k*4.02,false)
  box(s*8.73,.88,0,.27,.25,7.6,lacquer)
  for(const k of sides)box(s*8.73,.88,k*3.42,.278,.26,.08,bronze)
  end(feet[i])
  start()
  box(X,2.619,0,.52,.338,7.54,cherry)
  for(let k of sides){
   const w=tab-.01
   box(X,2.725,k*4.11,w,.55,.68,lacquer)
   box(X,2.72,k*4.455,w-.08,.37,.025,bronze)
   cap(X,2.72,k*4.48,.129,.036,A,2)
   cap(X,3,k*4.11,.16,.026,gold,1);cap(X,3.02,k*4.11,.10,.018,A,1)
   box(X,2.609,k*3.31,.53,.35,.095,gold)
  }
  end(parts[i])
  start()
  deck(s*6.12,4.145,cane)
  for(const k of sides)box(s*6.18,2.996,k*3.7,.45,.021,.113,A)
  add(new T.PlaneGeometry(.61,7.263),ribbons[i],s*7.665,3.012,0,-pi/2)
  end(parts[2+i])
  start()
  const H=i?4.7:5.54,cy=(H+3.18)/2
  for(const k of sides){
   box(B,2.8,3.92*k,post-.01,.4,post-.01,cherry)
   box(B,(H+3)/2,k*3.92,.51,H-3,.51,black)
   for(const [y,m] of [[3.055,gold],[3.16,cherry],[H-.185,cherry],[H-.095,gold]])
    box(B,y,k*3.92,.533,.072,.533,m)
   // A coloured roundel near the foot of the outer face pairs with the
   // dot by the mortise. The inner face has no hanging ornaments.
   cap(B+s*.271,3.52,k*3.92,.201,.049,gold)
   cap(B+s*.304,3.52,k*3.92,.15,.036,A)
   cap(B+s*.323,3.52,k*3.92,.053,.024,ivory)
   for(const j of [1,2,3,4]){
    const z=k*(.34+j*.691)
    box(B,cy,z,.2,H-3.18,.142,lacquer)
    for(const y of [3.47,H-.26])box(B,y,z,.22,.07,.155,gold)
   }
   for(const y of [3.55,H-.31])box(B,y,k*2.186,.145,.116,3.08,cherry)
   for(const z of [1.38,2.76]){
    const u=i?.34:.53
    box(B,cy,k*z,.135,u,u,cherry,pi/4)
    for(const d of sides)cap(B+d*.082,cy,k*z,.112,.046,bronze)
   }
  }
  box(B,3.183,0,.335,.268,7.6,lacquer)
  box(B,3.264,0,.36,.027,7.5,gold)
  const ac=new T.Shape()
  ac.moveTo(-4.57,H+.46)
  ac.bezierCurveTo(-2.63,H-.33,-1.7,H+.55,0,H+.51)
  ac.bezierCurveTo(1.7,H+.55,2.63,H-.33,4.57,H+.46)
  ac.quadraticCurveTo(4.79,H+.45,4.35,H+.04)
  ac.quadraticCurveTo(4.19,H-.14,3.97,H-.096)
  ac.bezierCurveTo(1.36,H-.154,1.49,H+.04,0,H+.04)
  ac.bezierCurveTo(-1.49,H+.04,-1.36,H-.154,-3.97,H-.096)
  ac.quadraticCurveTo(-4.19,H-.14,-4.35,H+.04)
  ac.quadraticCurveTo(-4.79,H+.45,-4.57,H+.46);ac.closePath()
  relief(ac,black,B,0,0,.579,pi/2)
  for(const t of sides){
   const x=B+t*.304
   strip([[-4.47,.312],[-3.13,.14],[0,.433],[3.13,.14],[4.47,.312]].map(([z,y])=>[x,H+y,z]),.027,gold)
   for(const k of sides){
    strip([[3.91,.039],[4.21,.103],[4.22,.21],[4.08,.189],[4.06,.091],[3.68,.056]].map(([z,y])=>[x,H+y,k*z]),.026,scarlet)
    cap(x,H+.106,k*3.19,.079,.049,gold)
   }
  }
  box(B,cy+.09,0,.38,H-3.0,1.46,black)
  for(const t of sides){
   box(B,cy+.08,t*.7,.42,H-3,.054,gold)
   add(new T.PlaneGeometry(1.338,H-3.18),art[0],B+t*.197,cy+.063,0,0,t*pi/2)
  }
  // A pair of pendants identify the outward face even in silhouette.
  for(const k of sides){
   const z=k*2.39,x=B+s*.396
   cap(x,H+.195,z,.123,.195,gold)
   const yy=H-.41
   strip([[x,H+.18,z],[x+.035*s,H-.133,z],[x,yy,z]],.039,scarlet)
   box(x,yy,z,.162,.301,.301,gold,pi/4)
   cap(x+s*.11,yy,z,.124,.092,A)
   cap(x,yy-.24,z,.095,.152,bronze,1)
   add(new T.CylinderGeometry(.098,.135,.357,10),scarlet,x,yy-.492,z)
   cap(x,yy-.585,z,.127,.03,gold,1)
  }
  end(parts[4+i])
 }
 start()
 const px=-6.55
 add(new T.CylinderGeometry(.68,.68,4.66,32,1,true),silk,px,3.687,0,pi/2)
 for(let k of sides){
  cap(px,3.687,k*2.281,.691,.104,bronze,2)
  cap(px,3.687,k*2.363,.663,.095,cherry,2)
  cap(px,3.687,k*2.415,.486,.03,scarlet,2)
  cap(px,3.687,k*2.435,.235,.047,gold,2)
  cap(px,3.687,k*2.478,.138,.059,jade,2)
  cap(px,3.687,k*2.036,.685,.058,gold,2)
  cap(px,3.687,k*1.918,.685,.033,ivory,2)
 }
 end(pillow)
 return {base,wings,feet,parts,pillow,decorate(style){for(const mesh of ornaments)mesh.material=art[+!!style]}}
}
