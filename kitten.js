/* A little red tabby for SUNMAO. Geometry, markings and motion drawn in code. */
(function(){
'use strict';
window.createKitten=function(T){
 const sin=Math.sin,cos=Math.cos,PI=Math.PI,group=new T.Group();
 const G=p=>{let g=new T.Group();p.add(g);return g};
 const body=G(group),head=G(body),eyes=G(head),lids=G(head),tail=G(group),ears=[];
 head.position.set(0,3.235,.255);eyes.position.set(0,-.045,0);
 const matte=new T.MeshStandardMaterial({vertexColors:true,roughness:.92});
 const shine=new T.MeshStandardMaterial({vertexColors:true,roughness:.26});
 const unlit=new T.MeshBasicMaterial({vertexColors:true});
 const orange=0xf49a40,ochre=0xc25a21,brown=0x5c261b,cream=0xffecd0,
       white=0xfff7df,dark=0x271417,pink=0xe78a6d;
 const colors=new Map(),C=k=>{if(typeof k!=='number')return k;if(!colors.has(k))colors.set(k,new T.Color(k));return colors.get(k)};
 const clamp=t=>Math.max(0,Math.min(1,t));
 const blend=(a,b,t)=>C(a).clone().lerp(C(b),clamp(t));
 const batches=[];
 function add(node,geo,tint,m=matte){
   let b=batches.find(d=>d.n===node&&d.m===m);
   if(!b){b={n:node,m,p:[],c:[],t:[],i:[]};batches.push(b)}
   const start=b.p.length/3, a=geo.attributes.position;
   for(let j=0;j<a.count;j++){
     let x=a.getX(j),y=a.getY(j),z=a.getZ(j);
     let c=C(typeof tint==='function'?tint(x,y,z,j,a):tint);
     b.p.push(x,y,z);b.c.push(c.r,c.g,c.b);
     b.t.push(geo.attributes.normal.getX(j),geo.attributes.normal.getY(j),geo.attributes.normal.getZ(j))
   }
   for(let i of geo.index.array)b.i.push(start+i);
   geo.dispose()
 }
 function oval(n,c,x,y,z,w,h,d,az=0,ay=0,m=matte,res=16){
   let geo=new T.SphereGeometry(1,res,Math.max(6,Math.round(res*.59)));
   geo.scale(w,h,d);if(az)geo.rotateZ(az);if(ay)geo.rotateY(ay);geo.translate(x,y,z);
   add(n,geo,c,m)
 }
 function curve(n,c,pts,r,segs=12,m=matte,width=6){
   let g=new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(s=>new T.Vector3(...s))),segs,r,width,false);
   add(n,g,c,m)
 }
 // Sit back on rounded haunches, with a pair of white socks.
 oval(body,(x,y,z)=>{
    let w=.54-.16*cos((y-.7)*3)+.09*sin(8*y);
    let coat=blend(ochre,orange,.42+.45*y/2.5+.2*z);
    return blend(coat,cream,(w-Math.abs(x)+.25*(z-.5))*9*clamp(4*z))
 },0,1.465,-.24,.947,1.255,.87,0,0,matte,34);
 for(let s of [-1,1]){
   oval(body,(x,y,z)=>blend(0xea8230,0xb94f1e,clamp((cos(y*15-1.6*z)-.22)*2)*(1.2-z)*clamp((y-.35)*1.5)),s*.69,.755,-.36,.548,.69,.76,-s*.16,0,matte,28);
   oval(body,cream,s*.852,.24,.055,.373,.225,.573,-s*.18);
   oval(body,(x,y,z)=>{
      let k=clamp((y-.49)/.5);
      let t=clamp((cos(y*14+z*2)-.22)*1.8);
      return blend(cream,blend(orange,ochre,.64*t),k)
   },s*.446,1.224,.386,.30,1.003,.379,s*.06,0,matte,28);
   oval(body,white,s*.456,.233,.645,.371,.232,.447,0,0,matte,24);
   for(let k of [-1,1])
     curve(body,0xe8c197,[[s*.456+k*.105,.177,1.06],[s*.456+k*.105,.27,1.074],[s*.456+k*.107,.309,1.055]],.014,5)
 }
 // Collar and bell
 let ring=new T.TorusGeometry(.704,.096,9,38);ring.rotateX(PI/2);ring.translate(0,2.284,-.055);
 add(body,ring,0xb01e1b);
 oval(body,0xfdc249,0,2.091,.741,.181,.191,.17,0,0,shine);
 oval(body,0x714026,0,2.041,.903,.041,.046,.021);
 curve(body,0xeb9c2a,[[0,2.3,.661],[0,2.235,.752],[0,2.19,.751]],.033,5);
 curve(body,0xffffd6,[[-.064,2.159,.901],[-.090,2.145,.891],[-.112,2.111,.883]],.017,5,unlit);
 // A long curling tail, pivoting from the base.
 tail.position.set(.56,.52,-.96);
 curve(tail,(x,y,z,i)=>{let t=Math.floor(i/11)/54;
    return blend(blend(orange,ochre,.9*clamp((cos(t*14*PI)-.16)*2)),cream,(t-.855)*11)
 },[[0,0,0],[.68,-.13,.14],[1.08,-.13,.61],[1.20,.04,1.107],[1.27,.63,1.325],[1.15,.84,1.587],[.935,.774,1.684]],.185,54,matte,10);
 oval(tail,cream,.935,.774,1.684,.185,.185,.185);
 // Tabby cap with a cream, flame-shaped blaze, cheek stripes and forehead bars.
 oval(head,(x,y,z)=>{
   let a=Math.abs(x), cap=blend(0xffbb60,0xe47b29,.34+.43*y+.08*x);
   let bar=cos((x+.05*sin(x*6)*y)*14.4);
   let forehead=clamp((y-.28-.15*a)*9)*clamp((bar-.43-.24*cos(y*5))*2.4);
   let side=clamp((a-.83)*5)*clamp((cos((y+.34*z+.06)*20)-.24)*2)*clamp((.55-y)*4);
   let back=clamp((-z-.05)*4)*clamp((cos(14*x+4*y)-.42)*2);
   let fur=blend(cap,ochre,Math.max(forehead,side,.8*back));
   const w=.155-.48*y+.68*Math.max(0,-y-.18)+.012*sin(13*x);
   return blend(fur,white,clamp((z+.23)*4)*clamp((w-a)*13))
 },0,0,0,1.241,1.024,1.00,0,0,matte,72);
 for(let s of [-1,1]){
   // Soft rounded triangular ears with a sloped front cupped around the pink inner ear.
   let ear=G(head);ears.push(ear);
   const p=[],col=[],indices=[],count=16,N=20;
   for(let j=0;j<=N;j++){
     let t=j/N;
     let radius=Math.pow(1-t,.84)*.506+.042;
     for(let i=0;i<count;i++){
       let theta=i*2*PI/count,dx=cos(theta),dz=sin(theta);
       let x=s*(.64+.46*t)+radius*dx;
       let y=.21+1.284*t-s*.108*dx*(1-t);
       let z=.012+.228*t+radius*.80*dz;
       p.push(x,y,z)
       let v=blend(orange,ochre,.34+.52*t);
       if(dz>.72&&t<.84&&t>.09)v=blend(0xc6614d,0xffbb95,.17+.5*t+.06*dz);
       col.push(v.r,v.g,v.b);
       if(j<N){
         let u=j*count+i,vv=j*count+(i+1)%count;
         indices.push(u,u+count,vv,vv,u+count,vv+count)
       }
     }
   }
   let geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(indices);
   geo.computeVertexNormals();
   add(ear,geo,(x,y,z,i)=>new T.Color(col[3*i],col[3*i+1],col[3*i+2]));
   oval(ear,ochre,s*1.1,1.492,.24,.043,.039,.037);
   oval(head,cream,s*.267,-.318,.868,.34,.258,.174,-s*.09,s*.158,matte,20);
   for(let j of [0,1,2]){
      let Y=-.28-.076*j;
      const X=.384+.049*(j%2);
      oval(head,0xb76538,s*X,Y,.999-j*.003,.018,.018,.018,0,0,matte,8)
      curve(head,0xffe6bc,[[s*.424,Y,.985],[s*.831,Y+.018-.009*j,.925],[s*(1.448-.07*j),Y-.003-.084*j,.817]],.0105,10,matte,4);
   }
   curve(head,brown,[[0,-.288,1.04],[s*.016,-.352,1.042],[s*.121,-.403,1.044],[s*.216,-.365,1.043]],.020,9)
   // Tilt eyes outward to follow the rounded face.
   oval(eyes,0x62311c,s*.476,.005,.883,.248,.291,.097,s*.04,s*.26,matte,20);
   oval(eyes,0xe7a545,s*.476,-.014,.91,.221,.245,.097,0,s*.26,shine,20);
   oval(eyes,dark,s*.462,.018,.946,.184,.217,.092,0,s*.26,shine,20);
   oval(eyes,0xfffeef,s*.462-.053,.107,1.039-s*.008,.062,.060,.026,0,0,unlit,14);
   oval(eyes,0xfff9d5,s*.462+.073,-.049,1.032-s*.006,.023,.023,.012,0,0,unlit,10);
   curve(lids,0x54271a,[[s*.258,-.068,.986],[s*.426,-.015,.960],[s*.572,-.021,.905],[s*.697,-.08,.847]],.025,10);
   curve(head,0xffdf9a,[[s*.332,.294,.922],[s*.452,.339,.873],[s*.591,.331,.814]],.034,10);
 }
 oval(head,0xa4493f,0,-.233,1.038,.111,.077,.068);
 oval(head,0xf7a38b,-.008,-.199,1.082,.071,.025,.021,0,0,shine,12);
 for(const b of batches){
   let g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));
   g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));
   g.setAttribute('normal',new T.Float32BufferAttribute(b.t,3));g.setIndex(b.i);
   let mesh=new T.Mesh(g,b.m);mesh.castShadow=true;mesh.receiveShadow=false;b.n.add(mesh)
 }
 function tick(t){
   t=Math.max(0,t||0);
   let blink=Math.min(Math.abs((t+1.71)%3.86-2.37),Math.abs((t+1.71)%7.72-2.75));
   eyes.scale.y=.012+.988*clamp((blink-.024)*10);
   lids.visible=eyes.scale.y<.14;eyes.visible=!lids.visible;
   head.rotation.set(-.053+.066*sin(t*1.12-.46),.188*sin(t*.92+.72),-.062+.068*sin(t*1.46-.02));
   head.position.y=3.245+.025*sin(2*t);body.scale.y=1+.009*sin(t*2);
   tail.rotation.y=.118*sin(1.7*t+.3);
   ears[0].rotation.z=.024*Math.pow((cos(2.46*t)+1)*.5,12)
 }
 tick(0);return {group,tick};
};
})();
