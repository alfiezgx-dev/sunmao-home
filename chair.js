/* A homecoming chair. Render the same tenons and sockets as the collision model.
   Cosmetic carving, border moulding and woven surface sit outside that model. */
(function(){
const T=THREE;
function texture(w,h,fn,wrap=true){
 const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h)
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 if(wrap)t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
let seed=934;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function grain(g,w,h){
 let im=g.createImageData(w,h),p=im.data
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let a=x/w*Math.PI*2,b=y/h*Math.PI*2
  let d=b+.088*Math.sin(a+2.3*Math.sin(b))+.039*Math.cos(a*2+b*3)+.011*Math.sin(a*6+b*7)
  let q=Math.sin(d*28+2*Math.sin(5*d+a))*.035+Math.cos(d*7+Math.sin(d*15-a))*.065+.045*Math.sin(d*164)+.025*Math.sin(d*96-a)+.028*Math.sin(d*43+a)+Math.pow(Math.cos(d*18+Math.cos(a)),14)*-.1+(rand()-.5)*.11
  let i=4*(y*w+x);p[i]=151+q*196;p[i+1]=68+q*152;p[i+2]=33+q*96;p[i+3]=255
 }
 g.putImageData(im,0,0)
 for(let i=0;i<1900;i++){
  const x=rand()*w,y=rand()*h;g.strokeStyle=rand()<.66?'#27080133':'#ffb66430';g.lineWidth=.2+rand();g.beginPath();g.moveTo(x,y);g.lineTo(x+rand()*22,y+(rand()-.5)*2);g.stroke()
 }
}
function cane(g,w,h){
 g.fillStyle='#653517';g.fillRect(0,0,w,h)
 for(let i=0;i<w;i+=8)for(let j=0;j<h;j+=8){
   g.save();g.translate(i+4,j+4);if((i+j)%16)g.rotate(Math.PI/2);
   let v=g.createLinearGradient(-4,-3,3,3);v.addColorStop(0,'#8e532b');v.addColorStop(.4,'#e6b577');v.addColorStop(1,'#975626')
   g.fillStyle=v;g.fillRect(-6,-3.1,12,6.2);g.restore()
 }
}
function makeChair(model,split=false){
 const wood=texture(1024,512,grain)
 const mat=(color,rough=.39,metal=.01,map=null)=>new T.MeshStandardMaterial({color,map,roughness:rough,metalness:metal})
 const red=mat(0xffe6de,.40,.01,wood),edge=mat(0xd2a696,.40,.01,wood),
 dark=mat(0x996453,.46,.01,wood),light=mat(0xffebce,.35,.01,wood),
 gold=mat(0xe4aa51,.32,.48),brass=mat(0xb77636,.36,.33),
 straw=mat(0xffefcf,.74,.01,texture(256,256,cane)), black=mat(0x281309,.66),
 ribbon=mat(0xc22515,.63),jade=mat(0x068779,.25,.13)
 const paints=[0,1].map(n=>{let m=mat(0xfff9cd,.42,.15,texture(512,1024,g=>window.drawInlay&&drawInlay(g,n),false));m.transparent=true;m.depthWrite=false;m.alphaTest=.04;return m})
 let all=Array.from({length:split?9:6},()=>new T.Group()), group, bins
 function start(i){group=all[i];bins=new Map()}
 function add(geo,m,x=0,y=0,z=0,axis=0,rotY=0,uv=1){
  if(rotY)geo.rotateY(rotY);geo.translate(x,y,z);if(geo.index)geo=geo.toNonIndexed()
  let pos=geo.attributes.position,n=geo.attributes.normal,co=geo.attributes.uv
  if(!bins.has(m))bins.set(m,{p:[],n:[],uv:[]})
  let a=bins.get(m)
  for(let i=0;i<pos.count;i++){
   let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
   a.p.push(x,y,z);a.n.push(n.getX(i),n.getY(i),n.getZ(i))
   if(uv===0)a.uv.push(co.getX(i),co.getY(i))
   else if(uv===2)a.uv.push(x*.22,z*.22)
   else a.uv.push((axis===0?x:axis===1?y:z)/9,(axis===0?y+z:axis===1?x+z:y+x)/5.5)
  }geo.dispose()
 }
 function end(){
  for(let [m,a] of bins){
   let g=new T.BufferGeometry()
   for(let [key,k,v] of [['position',3,a.p],['normal',3,a.n],['uv',2,a.uv]])g.setAttribute(key,new T.Float32BufferAttribute(v,k))
   let mesh=new T.Mesh(g,m);mesh.receiveShadow=true;mesh.castShadow=m!==paints[0]
   mesh.userData.ink=m===paints[0];group.add(mesh)
  }
 }
 const block=(x,y,z,w,h,d,m,axis=0)=>add(new T.BoxGeometry(w,h,d),m,x,y,z,axis)
 const sphere=(x,y,z,r,m)=>add(new T.SphereGeometry(r,12,10),m,x,y,z)
 function line(p,r,m,axis=0){
  let path=new T.CatmullRomCurve3(p.map(v=>new T.Vector3(...v)))
  add(new T.TubeGeometry(path,Math.max(4,p.length*4),r,7,false),m,0,0,0,axis)
 }
 function relief(path,thick,bevel,m,x=0,y=0,z=0,a=0,angle=0){
  add(new T.ExtrudeGeometry(path,{depth:thick,bevelSegments:3,bevelThickness:bevel,bevelSize:bevel,curveSegments:12}),m,x,y,z,a,angle)
 }
 function apron(side,sgn){
  let l=side?2.97:3.47, P=new T.Shape()
  P.moveTo(-l,6.1);P.lineTo(-l,5.08);P.bezierCurveTo(-l+.14,4.91,-l+.4,5.1,-l+.42,5.27)
  P.bezierCurveTo(-l+.47,5.6,-l+1.25,5.57,-l+1.38,5.7)
  P.quadraticCurveTo(0,6.02,l-1.38,5.7)
  P.bezierCurveTo(l-1.25,5.57,l-.47,5.6,l-.42,5.27);P.bezierCurveTo(l-.4,5.1,l-.14,4.91,l,5.08)
  P.lineTo(l,6.1);P.closePath()
  relief(P,.44,.038,edge,side?sgn*4-.22:0,0,side?0:sgn*3.5-.22,side?2:0,side?Math.PI/2:0)
  let v=(a,h,d)=>side?[sgn*(4+d),h,a]:[a,h,sgn*(3.5+d)]
  for(let [h,r,m] of [[6.71,.045,light],[6.62,.014,gold],[6.05,.034,dark]]){
    line([v(-l,h,.3),v(l,h,.3)],r,m,side?2:0)
  }
  for(let s of [-1,1]){
    let k=l-.15;line([[k,6.5],[k-.25,6.5],[k-.25,6.33],[k-.1,6.33],[k-.1,6.17],[k-.57,6.17],[k-.57,6.42],[k-.46,6.42],[k-.46,6.28],[k-.78,6.28],[k-.92,6.32]].map(([x,y])=>v(s*x,y,.309)),.018,brass)
  }
  let pts=Array.from({length:17},(_,i)=>v(i*.115-.92,6.315+.14*Math.sin(Math.PI*i/8),.307))
  line(pts,.015,brass);sphere(...v(0,6.32,.322),.083,gold)
 }
 const parts=split?[[0,2,4,5],[9],[11],[8],[10],[1,3,6,7],[12],[13],[14]]:[[0,2,4,5],[8,9,10,11],[1,3,6,7],[12],[13],[14]]
 for(let n=0;n<parts.length;n++){
  let idx=split?[0,1,1,1,1,2,3,4,5][n]:n
  start(n)
  for(let j of parts[n]){
   const p=model.parts[j]
   for(let b of p.boxes){
    let [x,y,z,X,Y,Z]=b
    block((x+X)/2,(y+Y)/2,(z+Z)/2,X-x,Y-y,Z-z,j===13?edge:j===12||j===14?light:j<4?red:edge,p.axis)
   }
  }
  // Thin dark linings inside the real cavities preserve legibility when
  // ambient light reaches the whole model. They never cap the openings.
  if(split&&(n===0||n===5)){
   const sign=n===0?1:-1
   for(const x of [-4,4])for(const [y,w,h,d] of [[6.39,.26,.64,.30],[3.1,.24,.36,.65]]){
    const z=-sign*(3+d/2)
    for(const k of [-1,1]){
     block(x+k*w/2,y,z,.006,h,d,black)
     block(x,y+k*h/2,z,w,.006,d,black)
    }
    block(x,y,-sign*(3+d),w,h,.007,black)
   }
  }
  if(split&&(n===6||n===8)){
   const sign=n===6?1:-1
   const slots=n===6?[[0,7.62,1.5,.20,.30],[-4,7,.54,.54,.36],[4,7,.54,.54,.36]]:[[0,13.4,1.5,.20,.36],[-4,13.4,.44,.44,.36],[4,13.4,.44,.44,.36]]
   for(const [x,y,w,d,h] of slots){
    const k=x&&n===6?-1:sign,z=x&&n===6?3.5:-3.5
    for(const j of [-1,1]){
     block(x+j*w/2,y-k*h/2,z,.006,h,d,black)
     block(x,y-k*h/2,z+j*d/2,w,h,.006,black)
    }
    block(x,y-k*h,z,w,.007,d,black)
   }
  }
  if(idx===0||idx===2){
   let z=idx?3.5:-3.5
   apron(false,idx?1:-1)
   for(let x of [-4,4]){
    for(let [y,h,r,m] of [[.155,.31,1.012,dark],[.345,.065,1.02,brass],[.45,.028,1.016,gold],[6.78,.11,1.02,brass],[6.945,.11,1.015,dark]])block(x,y,z,r,h,r,m,1)
    for(let a of [-.39,.39])line([[x+a,.54,z+.5],[x+a,6.72,z+.5]],.024,light,1)
    if(!idx)for(let [h,t,m] of [[7.8,.22,dark],[7.94,.055,gold],[8.045,.04,brass],[13.31,.16,dark],[13.15,.095,gold],[13.035,.035,gold]]){
     block(x,h,z,.81,t,.81,m,1)
    }
   }
   if(idx){block(0,2.38,z,4.4,.048,.52,brass);block(0,2.41,z,4.22,.024,.48,gold)}
  }
  if(idx===1){
   if(!split)for(let i of [-1,1])apron(true,i)
   else if(n<3)apron(true,n===1?-1:1)
  }
  if(idx===3){
   // The two through mortises stay open at the back edge.
   for(let i of [-1,1])for(let [h,r,m] of [[7.05,.063,dark],[7.17,.028,gold],[7.565,.06,light]]){
    line([[-4.925,h,i*4.43],[4.925,h,i*4.43]],r,m)
    line([[i*4.93,h,-4.43],[i*4.93,h,4.43]],r,m,2)
   }
   for(let x of [-4,4]){
    for(let d of [-1,1]){
     block(x,7.632,-3.5+d*.424,.92,.022,.088,gold)
     block(x+d*.424,7.632,-3.5,.087,.022,.8,gold,2)
     block(x,7.31,-3.5+d*.38,.759,.612,.005,black)
     block(x+d*.38,7.31,-3.5,.005,.612,.759,black,2)
    }
   }
   block(0,7.636,.18,7.63,.045,6.51,dark)
   block(0,7.66,.18,7.46,.01,6.35,brass)
   add(new T.BoxGeometry(7.36,.018,6.25),straw,0,7.67,.18,0,0,2)
   for(let i of [-1,1]){
    block(0,7.635,i*3.26+.18,7.68,.04,.05,light)
    block(i*3.81,7.635,.18,.06,.04,6.53,edge,2)
    block(0,7.292,i*4.432,9.78,.234,.012,edge)
   }
  }
  if(idx===4){
   for(let i of [-1,1]){
    let outside=[[1.19,7.68],[1.46,7.65],[1.51,7.78],[1.34,8.17],[1.25,9.12],[1.26,10.43],[1.43,11.46],[1.73,12.42],[1.62,13.07],[1.75,13.33],[1.19,13.35]]
    let S=new T.Shape(outside.map(([x,y])=>new T.Vector2(i*x,y)));S.closePath()
    relief(S,.31,.033,red,0,0,-3.655,1)
    line(outside.slice(1,-1).map(([x,y])=>[i*(x-.05),y,-3.31]),.037,brass,1)
    line([[i*1.126,7.8,-3.291],[i*1.126,13.27,-3.291]],.022,gold,1)
   }
   add(new T.PlaneGeometry(2.58,5.35),paints[0],0,10.51,-3.301,1,0,0)
   if(!split)add(new T.PlaneGeometry(2.58,5.35),paints[0],0,10.51,-3.699,1,Math.PI,0)
   for(let j=0;j<3;j++)line([[1.18,8.52+j*.37,-3.707],[.81-j*.04,8.49+j*.37,-3.707]],.014,light)
  }
  if(idx===5){
   // An upswept yoke and cloud-shaped ends above the central straight joint.
   let crest=new T.Shape();crest.moveTo(-5.96,14.53)
   crest.bezierCurveTo(-4.45,13.81,-2.62,14.79,0,14.83)
   crest.bezierCurveTo(2.62,14.79,4.45,13.81,5.96,14.53)
   crest.quadraticCurveTo(6.39,14.32,6.12,13.98);crest.bezierCurveTo(5.69,13.66,5.67,13.44,4.85,13.45)
   crest.lineTo(-4.85,13.45);crest.bezierCurveTo(-5.67,13.44,-5.69,13.66,-6.12,13.98)
   crest.quadraticCurveTo(-6.39,14.32,-5.96,14.53);crest.closePath()
   // Top part is a curved outer cap. Thin front/back carved fascias cover the solid rail.
   for(let dir of [-1,1]){
    relief(crest,.035,.057,red,0,0,-3.5+dir*.432-.018)
    let yy=[[-5.94,14.33],[-4.55,14.2],[0,14.71],[4.55,14.2],[5.94,14.33]]
    line(yy.map(([x,y])=>[x,y,-3.5+dir*.514]),.027,gold)
    for(let i of [-1,1]){
     line([[i*4.74,13.58,-3.5+dir*.516],[i*5.31,13.69,-3.5+dir*.516],[i*5.61,14.04,-3.5+dir*.516],[i*5.41,14.08,-3.5+dir*.516],[i*5.34,13.91,-3.5+dir*.516]],.033,gold)
    }
   }
   let crown=new T.Shape();crown.moveTo(-5.99,14.51);crown.bezierCurveTo(-4.45,13.79,-2.62,14.77,0,14.81);crown.bezierCurveTo(2.62,14.77,4.45,13.79,5.99,14.51);crown.lineTo(6,14.05);crown.lineTo(-6,14.05);crown.closePath()
   relief(crown,.82,.055,red,0,0,-3.91)
   for(let s of [-1,1]){
    block(5.44*s,13.89,-3.5,1.01,.57,.86,red)
    for(let d of [4.76,4.87])block(s*d,13.897,-3.5,d===4.76?.049:.083,1.004,1.045,gold)
   }
   // A tiny silk knot and a jade bead.
   const x=-5.36
   line([[x,13.76,-3.02],[x,13.36,-3.36],[x,13.09,-3.49]],.056,ribbon)
   sphere(x,13.08,-3.49,.18,gold)
   line([[0,13.03],[-.26,12.69],[0,12.36],[.26,12.69],[0,13.03]].map(([d,y])=>[x+d,y,-3.49]),.085,ribbon)
   sphere(x,12.69,-3.45,.124,jade);sphere(x,12.29,-3.49,.126,gold)
   for(let j=0;j<17;j++)line([[x,12.23,-3.49],[x+.1*Math.cos(j),11.88,-3.49+.1*Math.sin(j)],[x+.164*Math.cos(j),11.16+.1*Math.sin(j*3),-3.49+.142*Math.sin(j)]],.039,ribbon)
  }
  end()
 }
 return {all,design(style){all[split?7:4].children.forEach(child=>{if(child.userData.ink)child.material=paints[style]})}}
}
window.makeChair=makeChair
})()
