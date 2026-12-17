/* The chair by the window. Original pentatonic score and synthesized foley. */
(() => {
  'use strict';
  let ctx, bus, master, air, noise, timer, sleep, on=false, running=false;
  let next, phrase=0, step=0, lock=0, lastFx=-1;
  const voices=new Set();
  function track(source){
    voices.add(source);
    source.onended=()=>voices.delete(source);
  }
  const rand=(n=1)=>(Math.random()*2-1)*n;
  const pitch=n=>146.83238*2**(n/12); // D3
  const gain=(v,to)=>{
    const g=ctx.createGain();
    g.gain.value=v; g.connect(to);
    return g;
  };
  function buffer(length,channels=1){
    return ctx.createBuffer(channels,Math.ceil(ctx.sampleRate*length),ctx.sampleRate);
  }
  function init(){
    const Audio=window.AudioContext||window.webkitAudioContext;
    ctx=new Audio();
    const limiter=ctx.createDynamicsCompressor();
    limiter.threshold.value=-10; limiter.ratio.value=5;
    limiter.knee.value=6; limiter.attack.value=.003; limiter.release.value=.15;
    limiter.connect(ctx.destination);
    master=gain(0,limiter); bus=gain(1,master);
    // Diffuse stereo reflections under a timber roof.
    const reverb=ctx.createConvolver(), ir=buffer(1.55,2);
    for(let i=0;i<2;i++){
      const data=ir.getChannelData(i);
      for(let j=0;j<data.length;j++){
        const s=j/ctx.sampleRate-.021;
        if(s>0)data[j]=rand()*(1-Math.exp(-90*s))*Math.exp(-4.3*s);
      }
    }
    reverb.buffer=ir;
    const shade=ctx.createBiquadFilter();
    shade.frequency.value=3500;
    bus.connect(shade); shade.connect(reverb); reverb.connect(gain(.56,master));
    noise=buffer(4.7);
    const data=noise.getChannelData(0);
    for(let j=0;j<data.length;j++)data[j]=rand();
    // Two bands of leaves moving at different rates.
    air=ctx.createBufferSource(); air.buffer=noise; air.loop=true;
    for(const [hz,speed,volume] of [[400,.091,.032],[1600,.14,.006]]){
      const f=ctx.createBiquadFilter(), g=gain(volume,master), lfo=ctx.createOscillator();
      f.type='bandpass'; f.frequency.value=hz; f.Q.value=.85;
      air.connect(f); f.connect(g);
      lfo.frequency.value=speed;
      lfo.connect(gain(volume*.43,g.gain)); lfo.start();
    }
    air.start();
  }

  // One decaying mode. Strings relax after the pick, then the left hand bends.
  function mode(t,hz,v,len,bend=0,attack=.003,pluck=0){
    const src=ctx.createOscillator(), f=src.frequency, g=gain(0,bus);
    f.setValueAtTime(hz*(1+pluck),t);
    f.exponentialRampToValueAtTime(hz,t+Math.min(.056,len*.15));
    if(bend && len>1.1){
      const target=hz*2**(bend/12);
      f.setValueAtTime(hz,t+.25);
      f.exponentialRampToValueAtTime(target,t+.49);
      f.linearRampToValueAtTime(target*1.004,t+.65);
      f.linearRampToValueAtTime(target*.998,t+.83);
    }
    g.gain.setValueAtTime(0,t);
    g.gain.linearRampToValueAtTime(v,t+attack);
    g.gain.exponentialRampToValueAtTime(v*.001,t+len);
    track(src); src.connect(g); src.start(t); src.stop(t+len);
  }
  function brush(t,hz,end,v,len,attack=.003,q=1){
    const src=ctx.createBufferSource(), f=ctx.createBiquadFilter(), g=gain(0,bus);
    src.buffer=noise; f.type='bandpass'; f.Q.value=q;
    f.frequency.setValueAtTime(hz,t);
    f.frequency.exponentialRampToValueAtTime(end,t+len);
    g.gain.setValueAtTime(0,t);
    g.gain.linearRampToValueAtTime(v,t+attack);
    g.gain.exponentialRampToValueAtTime(v*.001,t+len);
    track(src); src.connect(f); f.connect(g); src.start(t,Math.random()*3,len);
  }
  function pluck(t,n,v,bend=0,length=1){
    const freq=pitch(n)*(1+rand(.001)), span=length*(n<0?4.6:n<12?3.7:3.1);
    const point=.187+rand(.039);
    brush(t,2600,740,.19*v,.086);
    for(let k=1;k<=8;k++){
      const hz=k*freq*Math.sqrt(1+.000052*k*k);
      const body=1+.38*Math.exp(-(((hz-440)/205)**2));
      const amp=v*body*Math.abs(Math.sin(k*point*Math.PI))/k**1.29;
      // All partials bend together, upper ones dissipate faster.
      mode(t,hz,amp,span/(1+.24*(k-1)**1.5),bend,.003,.006);
    }
  }
  function wood(t,hz,v){
    hz*=1+rand(.04);
    brush(t,2600,860,v*.8,.055,.001);
    mode(t,hz,v,.155,0,.001,.12);
    mode(t,hz*2.35,v*.55,.094,0,.001,.06);
    mode(t,hz*4.14,v*.2,.04,0,.001);
  }
  // [pitch offset, time until next note, accent, bend], one breath per line.
  const lines=[
    [[0,1.5,1],[7,1,.8],[12,2.5,1],[14,.45,.53],[16,1.58,.85],[14,2,.8,-2],[9,.94,.71],[7,3.8,.85]],
    [[-5,1.9,.95],[4,1,.63],[7,.64,.65],[9,2.3,.83],[12,.83,.65],[9,1.3,.82],[4,1.9,.6,3],[2,3.9,.67]],
    [[0,2.2,.9],[12,1,.68],[16,.5,.75],[19,2.4,.74],[16,1,.6],[14,1.3,.74],[12,3,.8],[7,2.8,.5]],
    [[-5,1.25,1],[2,1.75,.65],[4,1,.62],[7,2.5,.87,2],[4,1.6,.65],[2,1,.53],[0,4.8,1]],
    [[-3,1,.79],[4,1,.63],[9,1.75,.7],[12,.78,.62],[14,2.6,.87],[19,1.14,.6],[16,1,.72],[14,3,.71]],
    [[-5,2,.88],[7,1,.6],[12,2.7,.74],[9,.6,.51],[7,1,.66],[4,.84,.59],[2,1.65,.62],[0,5,.9]]
  ];
  function tick(){
    if(!running)return;
    const t=ctx.currentTime;
    if(next<t)next=t+.015;
    if(next>t+.19)return;
    const line=lines[phrase], [n,space,v,bend]=line[step];
    pluck(next,n,.107*v,bend);
    if(step===0&&phrase%2===0)pluck(next+.166,n+12,.036);
    next+=space*1.16+rand(.025);
    if(++step===line.length){step=0;phrase=(phrase+1)%lines.length}
  }
  function resume(){
    if(ctx.state!=='running')ctx.resume()?.catch(()=>{});
  }
  function sync(){
    if(!ctx)return;
    const active=on&&!document.hidden;
    if(active)resume();
    if(running===active)return;
    running=active;
    clearTimeout(sleep); clearInterval(timer);
    const t=ctx.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setTargetAtTime(active ? .88 : 0,t,active ? .075 : .013);
    if(active){
      next=t+.15; tick(); timer=setInterval(tick,105);
    }else{
      for(const src of voices)src.stop(t+.098);
      sleep=setTimeout(()=>{if(!running)ctx.suspend()?.catch(()=>{})},110);
    }
  }
  function set(value){
    on=!!value;
    try{
      if(on&&!ctx)init();
      sync();
    }catch{on=false}
    return on;
  }
  function fx(kind){
    if(!running||!ctx)return;
    resume();
    const t=ctx.currentTime+.008;
    if(t-lastFx<.04&&['tap','slide','pick'].includes(kind))return;
    lastFx=t;
    switch(kind){
      case 'tap': wood(t,600,.064); break;
      case 'pick': wood(t,390,.128); brush(t,950,370,.12,.19,.012); break;
      case 'slide':
        brush(t,450,1270,.28,.4,.1,1.5);
        brush(t+.078,720,260,.21,.33,.06,2); break;
      case 'lock':
        wood(t,357,.12); wood(t+.048,193,.27);
        pluck(t+.105,[7,9,12,14,16,19,21,24][lock++%8],.172,0,.57); break;
      case 'mistake': wood(t,207,.141); wood(t+.135,158,.118); break;
      case 'open':
        lock=0; wood(t,318,.126); wood(t+.085,680,.1);
        brush(t+.118,310,1010,.34,.62,.185,4);
        for(let i=0;i<5;i++)wood(t+.14+i*.039,210+16*i,.033);
        wood(t+.53,124,.19); break;
      case 'win':
        next=t+5.4; phrase=0; step=0;
        for(const [n,dt,v] of [[0,0,1],[7,.09,.75],[12,.24,.8],[16,.39,.7],[19,.61,.8],[21,.93,.6],[19,1.12,.68],[0,1.45,.9],[12,1.54,.9],[24,1.63,.65]])
          pluck(t+dt,n,v*.15);
        break;
    }
  }
  document.addEventListener('visibilitychange',sync);
  window.SunSound={set,fx};
})();
