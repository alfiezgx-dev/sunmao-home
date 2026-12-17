// Pre-rendered views of this same model for devices without a WebGL context.
function flatView(el){
 let im=new Image();im.alt='';el.append(im)
 let prev
 return {cameraState:{angle:0,up:0},reset(){},icons(){return Array.from({length:7},(_,i)=>flatAssets['b'+i])},paint(a){
   let n=a.on.length
   let key=['','r','s','f','a','t','v'][n]
   if(n===5&&a.on.includes(5))key='c'
   if(a.selected)key=['','s','f',Math.abs(Math.cos(a.turn)-1)>.75?'q':'o','t',n===4?'c':'v'][a.selected]
   if(a.cat!=null)key='w'
   if(a.burst)key='v'
   let k=key+('tvw'.includes(key)?a.dec:0)
   if(prev!==k){im.src=flatAssets[k];prev=k}
   im.style.transform='translate(-50%,-50%) rotate('+(-56*(a.lean||0))+'deg)'
 }}
}
