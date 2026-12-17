/* Hand-drawn ornaments for SUNMAO. Paint into a 512 × 1024 canvas. */
(function(){
'use strict'
window.drawInlay = function(c,style){
  c.save()
  const tau=Math.PI*2, ochre='#b86b27',shadow='#57200f',red='#bc3c23',pale='#fff2b0',amber='#ebac52',topaz='#f9cc6f',jade='#398776'
  c.lineCap=c.lineJoin='round'
  function grad(x,y,u,v,...cols){
    let g=c.createLinearGradient(x,y,u,v)
    cols.forEach((a,i)=>g.addColorStop(i/(cols.length-1),a))
    return g
  }
  const golds=['#be6c29','#ffe5a0','#ecae50','#fff4ba','#edb651','#c78132','#ffd47a']
  const g=grad(70,0,290,1000,...golds,...golds)
  function path(d,f,s,w=2){
    let p=typeof d==='string'?new Path2D(d):d
    if(f){c.fillStyle=f;c.fill(p,'evenodd')}
    if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
  }
  function line(d,w=3,s=topaz){path(d,null,s,w)}
  function cast(d,f=g,edge=2){path(d,f,shadow,edge)}
  function circ(x,y,r,f,s,w=2){let p=new Path2D();p.arc(x,y,r,0,tau);path(p,f,s,w)}
  function at(x,y,sx,sy,r,fn){
    c.save();c.translate(x,y);c.rotate(r);c.scale(sx,sy);fn();c.restore()
  }
  function pair(fn){for(let h of [1,-1])at(h===1?0:512,0,h,1,0,fn)}
  function gem(x,y,r,isRed){
    const t=c.createRadialGradient(x-.35*r,y-.5*r,.1*r,x,y,r)
    ;(isRed?['#ffb56a',red,'#751d17']:['#bdebd0',jade,'#154b46']).forEach((v,i)=>t.addColorStop(i*.5,v))
    circ(x,y,r+3,ochre,shadow,2)
    circ(x,y,r,t,pale,2.4)
    circ(x-.32*r,y-.35*r,.17*r,'#fff1c9')
  }
  // Curled cloud, drawn from the lingzhi crown into a tapered ribbon.
  function cloud(x,y,s,a=0,reflect=false){
    at(x,y,reflect?-s:s,s,a,()=>{
      const body=grad(0,-54,0,60,'#c8822e',pale,topaz,'#c77d33',pale)
      cast('M-51 -6C-66 -5 -72 5 -67 14C-57 33 -30 20 -10 28C16 39 15 62 56 58C26 54 28 40 14 29C74 53 89 6 127 17C92 -6 73 30 47 21C85 14 83 -28 46 -23C30 -64 -24 -54 -29 -19C-56 -38 -85 -14 -77 8Q-76 -12 -51 -6Z',body,2.8)
      line('M-53 6C-60 11 -52 17 -44 11C-35 3 -44 -12 -59 -6M-27 11Q-26 -4 -38 -10',3.3,shadow)
      line('M60 -11C78 0 57 19 40 11C30 5 38 -10 49 -6C54 -4 54 -1 51 3M5 -12C13 -23 27 -9 16 1C-5 19 -31 -13 -10 -32C12 -52 44 -26 31 -6M27 21C5 23 0 11 -19 13',4.4,shadow)
      line('M-23 -17C-19 -47 17 -53 36 -29M39 32C75 39 80 13 109 13M-24 23C0 21 9 40 16 44',2,pale)
    })
  }
  function rim(){
    for(let d of [1,-1])at(0,d===1?0:1024,1,d,0,()=>pair(()=>{
      line('M52 242V89H92V44H225',4.2,g)
      line('M65 192V104H106V57H193M106 87H132V70H119V104H94V133H81V116H110V145H95',2.8,amber)
      path('M53 75L68 49L84 44L69 69Z M52 267L58 244L52 224L47 244Z',g)
      path('M123 44L145 36L161 44L145 52Z',amber)
      line('M52 296V405M52 619V729',1.8,ochre)
    }))
    for(let v of [45,979]){
      path('M227 '+v+'l29 -11l29 11l-29 10Z',amber)
      gem(256,v,6.5,true)
    }
  }
  function clouds(){
    // The foiled upper pendant and crown.
    pair(()=>{
      cast('M256 84C208 134 196 89 173 98C183 85 213 87 221 94C215 82 199 76 189 76Q226 64 256 84Z')
      line('M248 114C199 141 167 97 141 140C120 179 82 162 89 149C95 138 106 151 95 153',3,g)
      cast('M228 121C178 146 205 152 140 162C168 141 170 111 210 128Q187 129 184 144Z')
      line('M101 228Q98 171 182 163M79 213Q77 189 115 176',3,g)
      circ(147,179,4.7,topaz)
    })
    path('M256 71Q208 107 256 147Q304 107 256 71Z',g,ochre,2)
    gem(256,108,14.7)
    // A rim of four rubies alternating with auspicious lozenges.
    const center=322
    circ(256,center,175,null,ochre,2)
    circ(256,center,167,null,g,8)
    circ(256,center,156,null,amber,2)
    circ(256,center,131,null,g,4)
    let band=grad(-105,-105,100,95,...golds)
    for(let i=0;i<4;i++)at(256,center,1,1,i*tau/4,()=>{
      for(let dir of [-1,1])at(0,-144,dir,1,0,()=>{
        cast('M0 0C18 -17 40 6 58 11Q27 12 0 0Z',topaz)
        line('M15 7Q56 28 76 20',3,amber)
      })
      gem(0,-144,7.5,true)
      at(0,0,1,1,.7854,()=>{
        path('M0 -155L26 -144L0 -133L-26 -144Z',band,ochre,1)
        circ(0,-144,5,shadow,topaz,2)
      })
    })
    // A jade and gilt lotus with a second layer of smaller petals.
    for(let i=0;i<8;i++){
      at(256,center,1,1,(i+.5)*tau/8,()=>{
        let v=grad(-15,-116,19,-68,ochre,topaz,pale,amber)
        cast('M0 -119C-18 -95 -36 -73 0 -43C36 -73 18 -95 0 -119Z',v,2)
        path('M0 -102Q-20 -71 0 -64Q20 -71 0 -102Z',shadow)
        path('M0 -92Q-10 -74 0 -69Q10 -74 0 -92Z',amber)
      })
    }
    for(let i=0;i<8;i++)at(256,center,1,1,i*tau/8,()=>{
      let v=grad(-29,-115,22,-25,ochre,pale,topaz,ochre,pale)
      cast('M0 -121C-4 -99 -53 -82 -10 -37L0 -29L10 -37C53 -82 4 -99 0 -121Z',v,4)
      path('M0 -98C-9 -83 -33 -70 0 -43C33 -70 9 -83 0 -98Z',shadow)
      path('M0 -88C-8 -73 -20 -71 0 -51C20 -71 8 -73 0 -88Z',v)
      line('M-11 -91Q-32 -69 -14 -49',2,pale)
      path('M0 -66Q-7 -74 0 -78Q7 -74 0 -66Z',red)
      at(0,0,1,1,tau/16,()=>{circ(0,-39,8,amber,shadow,2);circ(0,-39,3,pale)})
    })
    circ(256,center,31,null,pale,3)
    gem(256,center,22)
    pair(()=>{
      line('M70 336Q75 405 101 429M68 387Q88 480 178 511',4,g)
      cast('M93 407Q81 472 144 509C105 478 115 462 93 407')
      line('M255 742C178 682 101 685 101 615C102 556 199 563 180 616C168 648 124 622 147 606',5,amber)
      cast('M256 744C173 652 62 688 80 595C47 681 155 674 188 739Q157 718 119 714C166 736 198 782 221 767L197 743Q233 753 256 779Z')
      line('M249 717C179 657 144 685 122 639M207 791C170 809 123 765 119 753',3,g)
      cast('M239 802Q213 783 167 779Q181 764 161 750C196 773 230 767 239 802')
    })
    cloud(142,527,.97,.18)
    cloud(370,527,.97,-.18,true)
    at(0,8,1,1,0,()=>{
      path('M256 515Q227 547 238 602Q229 581 218 578Q195 624 256 675Q317 624 294 578Q283 581 274 602Q285 547 256 515Z',g,shadow,3)
      line('M256 566V659M237 611L256 647L275 611',4,shadow)
      gem(256,606,14)
    })
    pair(()=>{
      line('M256 691C186 672 178 625 210 625',4,g)
      cast('M256 737C249 712 210 696 202 711Q186 736 224 735C197 717 224 710 233 730Q241 741 256 752Z')
      line('M251 832C246 792 187 779 198 837C205 862 237 855 224 829',5,g)
      cast('M241 841C211 877 152 873 139 921C190 890 219 924 241 841Z')
      line('M236 852Q205 887 171 889',3,shadow)
      line('M119 838Q145 861 177 849M85 790C59 832 125 886 141 870',3,amber)
      circ(128,876,6,topaz)
    })
    path('M256 735L290 785L256 856L222 785Z',shadow,amber,5)
    path('M256 746L279 784L256 836L233 784Z',g)
    gem(256,785,14,true)
    path('M256 829C276 881 293 912 256 948C219 912 236 881 256 829Z',g,shadow,3)
    line('M256 863V938M248 879L245 914M264 879L267 914',3,shadow)
    pair(()=>{line('M154 942Q209 947 230 920',3,amber);circ(213,947,5,topaz)})
  }
  rim()
  if(style===1)phoenix()
  else clouds()
  c.restore()
  function phoenix(){
    const ember=grad(144,170,187,344,'#9b2518','#cc4424','#ed7737','#78221c')
    const plume=grad(80,138,434,565,'#a85e24','#eda94a','#fff2ab','#d08030','#ffd46f','#ad4617')
    // Setting sun and rings.
    circ(183,283,103,null,amber,2)
    circ(183,283,92,ember,topaz,5)
    circ(183,283,82,null,'#eda55d',2)
    line('M115 168Q153 130 188 130',2,ochre)
    cloud(201,114,.67,-.17)
    cloud(124,402,.72,.07)
    cloud(376,513,.79,-.08,true)
    line('M243 611C116 521 27 625 111 733C161 793 73 820 79 750',3,amber)
    line('M313 700C431 623 446 562 412 553C371 542 390 595 415 569',3,topaz)
    line('M151 924Q230 913 261 860Q274 944 326 937',4,g)
    // The train fans out into several windblown, eye-tipped plumes.
    function eye(x,y,r,scale,j){
      at(x,y,scale,scale,r,()=>{
        let q=grad(-36,40,48,-34,ochre,pale,topaz,ochre)
        cast('M0 -64C-10 -25 -42 -19 -42 12C-42 45 -16 53 0 59C20 52 42 39 42 12C42 -18 13 -25 0 -64Z',q,3)
        path('M0 -33C-10 -11 -28 -10 -28 13C-28 33 -11 43 0 47C12 41 28 31 28 13C28 -10 10 -11 0 -33Z',shadow,amber,3)
        gem(0,14,16,j)
        line('M-32 31Q-43 5 -19 -11M32 13Q37 4 16 -17',2,pale)
      })
    }
    cast('M313 460C418 535 339 683 231 700C305 659 391 581 313 460Z')
    cast('M319 465C452 576 359 646 413 737C431 771 438 816 388 836Q411 799 380 759C332 674 435 600 319 465Z')
    line('M390 749Q426 797 399 828',3,shadow)
    line('M370 615C440 608 465 695 412 664C393 653 416 620 427 647',3,amber)
    cast('M298 459C359 492 308 592 235 587C140 580 101 651 155 717C196 773 157 814 112 837C147 779 86 725 97 670C112 535 309 613 298 459Z')
    line('M276 552C251 606 44 543 125 752Q141 790 127 813',4,shadow)
    eye(143,787,.5,.75,true)
    cast('M320 470C408 638 141 603 184 714C214 792 188 844 124 886C246 746 49 665 218 611C303 583 333 551 320 470Z')
    line('M321 536C292 635 136 579 166 704Q183 745 179 762',4,shadow)
    cast('M278 464C369 553 199 538 126 503C85 484 70 539 112 560C70 518 129 510 155 536C199 565 370 615 320 489Z')
    line('M144 515C205 556 297 568 309 534',3,shadow)
    at(118,527,.42,.42,1.81,()=>eye(0,0,0,1.2,false))
    cast('M324 487C417 611 265 647 207 698C183 717 193 783 236 780C205 766 221 722 254 717C389 686 411 560 324 487Z')
    line('M359 560C371 672 200 681 216 730',4,shadow)
    line('M215 704C279 656 332 660 361 568',2,pale)
    cast('M357 600C385 674 261 694 281 781C294 845 217 875 241 952C247 899 312 862 311 809C315 742 289 763 334 709C368 666 376 625 357 600Z')
    line('M289 762C290 807 323 825 255 906',4,shadow)
    line('M235 680Q268 652 338 609M164 652Q179 621 229 605M118 651Q130 606 192 594M272 554Q192 544 158 526M231 713Q296 697 332 662M342 728Q319 773 344 811M293 760Q329 819 274 865M255 776Q274 799 249 831',2.6,pale)
    line('M171 747Q166 692 186 659M202 795Q219 765 196 742M211 735Q220 717 238 712M291 845Q317 809 307 778M387 734Q401 775 415 776M232 814Q228 832 204 842',2.3,ochre)
    eye(267,880,.53,.85,false)
    cast('M364 593C342 689 259 732 202 721C228 761 315 726 337 679C361 749 292 788 328 844C353 883 303 891 297 920C439 871 322 818 359 748C387 684 378 643 364 593Z')
    line('M359 648C338 788 321 759 346 831',4,shadow)
    eye(349,846,.24,.68,true)
    line('M170 847C234 824 241 745 206 726M221 854C294 816 214 753 262 742',4,ochre)
    line('M361 840Q357 822 374 798C401 756 432 852 393 848Q376 845 388 830',3.4,amber)
    cast('M243 841C250 799 213 765 254 742Q242 752 273 785C293 808 260 832 243 841Z')
    line('M257 809Q267 806 248 766',3,shadow)
    cloud(379,901,.59,.19,true)
    cloud(167,896,.56,-.11)
    // Far wing, falling away to the left.
    cast('M224 361Q172 431 67 428Q103 460 169 435Q122 471 76 471Q134 500 196 450C174 490 142 481 129 494C182 512 236 480 242 423Z',plume)
    line('M188 408Q146 438 99 434M129 473Q156 466 179 447M197 454Q189 477 166 491',3,shadow)
    // Neck, head and keel.
    cast('M136 305C165 243 225 270 243 315C254 343 189 386 260 388C320 380 335 427 336 498Q284 466 237 462C175 457 168 396 195 343C215 299 178 282 136 305Z',plume,4)
    path('M212 339C194 377 197 459 282 438C238 438 200 421 212 339Z',shadow)
    path('M219 354Q203 407 245 411Q219 398 219 354Z',red)
    line('M190 368C169 419 224 462 253 455M207 317Q221 321 212 345',3,pale)
    cast('M141 297Q114 297 104 333Q120 307 158 320Z',topaz)
    line('M119 313Q132 310 150 316',3,shadow)
    cast('M145 298Q201 223 249 278Q225 265 213 275Q247 276 264 304Q246 295 220 296C256 309 236 344 281 335Q236 367 215 322Q201 292 178 304L149 319Z',plume,3)
    path('M147 297Q178 291 198 281Q187 301 161 310Z',shadow)
    circ(170,296,7,pale)
    circ(169,296,4.7,shadow)
    circ(167,294,1.9,'white')
    line('M153 286Q182 256 216 274M213 293Q221 286 237 289',4,pale)
    path('M175 278C204 248 184 226 153 240C110 260 128 284 100 284C151 289 141 231 174 253Z',g,shadow,2)
    cast('M183 275C216 204 281 254 315 171Q301 232 249 236C206 239 218 258 183 275Z',g)
    line('M192 263C223 180 272 248 298 168',4,pale)
    cast('M165 269C145 212 225 171 223 228C220 259 183 240 203 226Q193 248 213 232C225 194 171 212 165 269Z',g)
    gem(298,168,9)
    // Near wing. Each primary feather follows a separate arc.
    cast('M248 405C232 339 311 330 312 234C313 177 357 136 352 72C387 118 360 199 345 239Q392 186 417 152Q427 212 356 278C395 266 422 221 443 207Q441 286 367 322Q427 302 449 277Q449 343 360 355Q409 362 441 342Q418 393 352 391Q415 396 423 409Q400 431 350 421Q387 445 407 476L326 458Z',plume,4)
    line('M289 339C323 300 325 267 346 227M291 357Q317 332 367 270M302 366Q341 336 375 318M313 382Q356 354 384 351M328 397Q366 385 396 389M344 417L370 424',5,shadow)
    line('M339 237Q361 183 359 147M354 272Q399 219 407 197M359 314Q420 270 428 248M383 344Q416 330 437 302M379 380L420 365M367 411L402 412',3,pale)
    line('M310 302C349 210 337 212 352 153M325 308Q358 271 382 229M351 308Q392 275 405 263M370 341Q399 326 404 320',2.4,'#b77123')
    line('M301 302Q335 227 332 204M321 291L324 272M403 195L389 209M413 253L426 234M413 321L429 305M382 377L403 371M301 490L310 504',2.4,pale)
    // Overlapping coverts.
    cast('M242 407C235 360 282 346 307 299Q312 325 293 346Q330 324 344 311Q339 343 316 353Q339 347 359 344Q346 367 323 373L371 372Q352 395 331 396L367 404Q361 419 330 414Q344 435 347 461C297 425 245 454 242 407Z',g,3)
    path('M251 394Q257 370 294 349Q275 390 251 394ZM268 401Q288 364 323 350Q305 391 268 401ZM285 407Q305 382 341 378Q313 404 285 407ZM297 414Q326 402 341 413L326 418Z',shadow)
    line('M280 352Q242 387 256 414Q265 432 301 419',4,pale)
    gem(272,412,11)
    line('M280 440Q321 426 336 463',4,shadow)
    cast('M274 460Q329 435 353 497Q331 474 303 481Q327 485 329 515Q301 489 269 480Z')
    line('M291 467Q313 461 334 475',4,shadow)
  }

}
})()
