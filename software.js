/* CPU fallback for the orthographic workshop. Call paintSoftware(canvas, scene,
   camera) with a 2D canvas sized in pixels. The caller owns framing and input.
   Uses the same vertices, normals, RGB colors, UVs and CanvasTextures as WebGL. */
(function(T){
'use strict'
const textures=new WeakMap(), targets=new WeakMap()
const view=new T.Matrix4(), clip=new T.Matrix4(), temp=new T.Matrix4(), normals=new T.Matrix3()
const base=new T.Color(), glow=new T.Color()
let vertices=new Float32Array(4096)
// RGB attributes are linear. Interpolate fur markings in linear space before
// converting to the canvas color space. Plain wood skips the lookup entirely.
function channel(color,axis,a,b,c,f,g){
 const x=color.getComponent(a,axis)
 return encode(x+f*(color.getComponent(b,axis)-x)+g*(color.getComponent(c,axis)-x))
}
let srgb
function encode(x){
 if(!srgb){
  srgb=new Float32Array(4097)
  for(let i=0;i<srgb.length;i++){
   const v=i/4096
   srgb[i]=v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055
  }
 }
 return srgb[Math.max(0,Math.min(4096,Math.round(x*4096)))]
}
// Downsample once per texture update. The grain and fine gold lines otherwise
// alias as the surface turns nearly edge-on.
function levels(map){
 const old=textures.get(map)
 if(old&&old.version===map.version)return old
 const src=map.image
 if(!src||!src.width||!src.height)return null
 const rows=[],c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true})
 for(let w=src.width,h=src.height;w>=1&&h>=1;w>>=1,h>>=1){
  c.width=w;c.height=h;g.drawImage(src,0,0,w,h)
  rows.push({w,h,data:g.getImageData(0,0,w,h).data})
 }
 const obj={version:map.version,rows,repx:map.wrapS===T.RepeatWrapping,repy:map.wrapT===T.RepeatWrapping,flip:map.flipY}
 textures.set(map,obj);return obj
}
function buffer(canvas){
 const old=targets.get(canvas)
 if(old&&old.width===canvas.width&&old.height===canvas.height)return old
 const width=canvas.width,height=canvas.height,ctx=canvas.getContext('2d')
 const scale=Math.max(1,Math.min(2,Math.sqrt(640000/(width*height))))
 const w=Math.round(width*scale),h=Math.round(height*scale)
 const c=document.createElement('canvas');c.width=w;c.height=h
 const g=c.getContext('2d')
 const t={ctx,c,g,width,height,w,h,image:g.createImageData(w,h),depth:new Float32Array(w*h)}
 targets.set(canvas,t);return t
}
function drawMesh(t,o){
 const geo=o.geometry,m=o.material,attr=geo.attributes
 if(!m||!m.visible||m.opacity<=0||m.isShadowMaterial||!attr.position)return
 const P=attr.position.array,N=attr.normal?.array,U=attr.uv?.array,I=geo.index?.array
 const color=m.vertexColors?attr.color:null
 const w=t.w,h=t.h,Z=t.depth,rgb=t.image.data,tex=m.map&&U?levels(m.map):null
 const need=attr.position.count*5
 if(vertices.length<need)vertices=new Float32Array(need+2048)
 const v=vertices,A=clip.multiplyMatrices(view,o.matrixWorld).elements
 const M=normals.getNormalMatrix(temp.multiplyMatrices(t.camera.matrixWorldInverse,o.matrixWorld)).elements
 const cull=m.side===T.DoubleSide?0:(m.side===T.BackSide?-1:1)*(o.matrixWorld.determinant()<0?-1:1)
 base.copy(m.color||{r:1,g:1,b:1}).convertLinearToSRGB()
 if(m.emissive)glow.copy(m.emissive).multiplyScalar(m.emissiveIntensity).convertLinearToSRGB()
 else glow.setRGB(0,0,0)
 const r=base.r,g=base.g,b=base.b,er=glow.r*106,eg=glow.g*106,eb=glow.b*106
 const lit=!m.isMeshBasicMaterial,polish=lit?Math.max(0,1-(m.roughness??.44))*(27+80*(m.metalness||0)):0
 const opacity=m.opacity,alphaTest=m.alphaTest||0
 // Three.js stores matrix elements column-major. With an orthographic camera
 // there is no varying perspective denominator over a projected triangle.
 for(let i=0,k=0;i<P.length;i+=3,k+=5){
  const x=P[i],y=P[i+1],z=P[i+2]
  v[k]=(A[0]*x+A[4]*y+A[8]*z+A[12]+1)*.5*w-.5
  v[k+1]=(1-A[1]*x-A[5]*y-A[9]*z-A[13])*.5*h-.5
  v[k+2]=A[2]*x+A[6]*y+A[10]*z+A[14]
  if(!N||!lit){v[k+3]=1;v[k+4]=0;continue}
  const a=N[i],b=N[i+1],d=N[i+2]
  let X=M[0]*a+M[3]*b+M[6]*d,Y=M[1]*a+M[4]*b+M[7]*d,Q=M[2]*a+M[5]*b+M[8]*d
  const inv=(Q<0&&m.side!==T.FrontSide?-1:1)/Math.sqrt(X*X+Y*Y+Q*Q||1)
  X*=inv;Y*=inv;Q*=inv
  let L=Math.max(0,-X*.57+Y*.68+Q*.46)
  let F=Math.max(0,X*.76+Y*.4+Q*.5)
  let S=Math.max(0,-X*.33+Y*.40+Q*.855)
  S*=S;S*=S;S*=S;S*=S
  v[k+3]=.625+.09*Y+.46*L+.205*F+.16*Math.max(0,Y*.81+X*.42-Q*.39)
  v[k+4]=S*S*polish+Math.max(0,1-Q*4)*polish*.38
 }
 const end=Math.min(I?I.length:attr.position.count,geo.drawRange.start+geo.drawRange.count)
 for(let p=geo.drawRange.start;p<end;p+=3){
  const ia=I?I[p]:p,ib=I?I[p+1]:p+1,ic=I?I[p+2]:p+2
  const a=ia*5,d=ib*5,e=ic*5,x=v[a],y=v[a+1]
  const x1=v[d],y1=v[d+1],x2=v[e],y2=v[e+1]
  const u=x1-x,q=y1-y,j=x2-x,k=y2-y,det=u*k-q*j
  if(cull?det*cull>-.00001:Math.abs(det)<.00001)continue
  const l=Math.max(0,Math.ceil(Math.min(x,x1,x2))),right=Math.min(w-1,Math.floor(Math.max(x,x1,x2)))
  if(l>right)continue
  const top=Math.max(0,Math.ceil(Math.min(y,y1,y2))),bot=Math.min(h-1,Math.floor(Math.max(y,y1,y2)))
  if(top>bot)continue
  const da=k/det,db=-q/det,dc=-j/det,dd=u/det
  const z=v[a+2],z1=v[d+2]-z,z2=v[e+2]-z
  const h0=v[a+3],h1=v[d+3]-h0,h2=v[e+3]-h0
  const s=v[a+4],s1=v[d+4]-s,s2=v[e+4]-s
  let row,tu,tv,du,dv,eu,ev
  if(tex){
    tu=U[ia*2];tv=U[ia*2+1];du=U[ib*2]-tu;dv=U[ib*2+1]-tv;eu=U[ic*2]-tu;ev=U[ic*2+1]-tv
    const a=tex.rows[0]
    const rho=Math.max(1,Math.abs((du*da+eu*db)*a.w),Math.abs((du*dc+eu*dd)*a.w),Math.abs((dv*da+ev*db)*a.h),Math.abs((dv*dc+ev*dd)*a.h))
    row=tex.rows[Math.min(tex.rows.length-1,Math.max(0,Math.floor(Math.log2(rho)+.1)))]
  }
  for(let py=top;py<=bot;py++){
   let f=(l-x)*da+(py-y)*dc,g0=(l-x)*db+(py-y)*dd,idx=py*w+l
   for(let px=l;px<=right;px++,idx++,f+=da,g0+=db){
    if(f<-.00001||g0<-.00001||f+g0>1.00001)continue
    let depth=z+z1*f+z2*g0
    if(depth>Z[idx]||depth< -1||depth>1)continue
    let R=255,G=255,B=255,alpha=opacity
    if(tex){
      let xx=tu+du*f+eu*g0,yy=tv+dv*f+ev*g0
      if(tex.flip)yy=1-yy
      xx=tex.repx?xx-Math.floor(xx):Math.max(0,Math.min(.9999999,xx))
      yy=tex.repy?yy-Math.floor(yy):Math.max(0,Math.min(.9999999,yy))
      const uv=(((yy*row.h)|0)*row.w+((xx*row.w)|0))*4
      alpha*=row.data[uv+3]/255
      if(alpha<=alphaTest)continue
      R=row.data[uv];G=row.data[uv+1];B=row.data[uv+2]
    }else if(color){
      R*=channel(color,0,ia,ib,ic,f,g0)
      G*=channel(color,1,ia,ib,ic,f,g0)
      B*=channel(color,2,ia,ib,ic,f,g0)
    }
    const light=h0+f*h1+g0*h2,spec=s+f*s1+g0*s2
    R=R*r*light+spec+er;G=G*g*light+spec*.86+eg;B=B*b*light+spec*.65+eb
    const j=idx*4
    if(alpha<1){
      const behind=rgb[j+3]*(1-alpha)/255
      const total=alpha+behind
      R=(R*alpha+rgb[j]*behind)/total
      G=(G*alpha+rgb[j+1]*behind)/total
      B=(B*alpha+rgb[j+2]*behind)/total
      alpha=total
    }
    rgb[j]=R;rgb[j+1]=G;rgb[j+2]=B;rgb[j+3]=alpha*255
    if(m.depthWrite)Z[idx]=depth
   }
  }
 }
}
window.paintSoftware=function(canvas,scene,camera){
 if(!canvas.width||!canvas.height)return
 const t=buffer(canvas)
 t.camera=camera;t.depth.fill(2);t.image.data.fill(0)
 scene.updateMatrixWorld(true);camera.updateWorldMatrix(true,false)
 view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 const over=[]
 scene.traverseVisible(o=>{
  if(!o.isMesh||!o.layers.test(camera.layers))return
  if(o.material?.transparent||o.material?.opacity<1)over.push(o)
  else drawMesh(t,o)
 })
 for(const o of over)drawMesh(t,o)
 if(t.w===t.width&&t.h===t.height)t.ctx.putImageData(t.image,0,0)
 else {
  t.g.putImageData(t.image,0,0)
  t.ctx.clearRect(0,0,t.width,t.height)
  t.ctx.drawImage(t.c,0,0,t.width,t.height)
 }
}
})(THREE)
