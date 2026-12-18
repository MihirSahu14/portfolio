// @ts-nocheck
// ponytail: ported as-is from the approved mockup (.superpowers/.../eggs-global2.js); it's DOM/canvas glue, types add nothing.
// Home-page easter eggs: pet the cat 8 times (OIIA finale), the Konami code, and the visitor prompt.
import { cheats, css } from "./games";
const CAT_BODY=["..o.........o...",".ofo.......ofo..",".offo.....offo..",".offfooooofffo..","offffffffffffo..","offeffffffeffo..","offeffffffeffo..","offfffppfffffo..",".offfffffffffo..",".offffffffffo...",".offfoffffoffo..",".offfoffffoffo..","..oo..oo..oo.oo."];
// Finale media: put files next to the page and set these. Empty = pixel cat + synthesized sound.
const CAT_IMG = '/oiia-sheet.webp'; // sprite sheet cut from the gif (green screen removed)
const CAT_SHEET = {fw:206, fh:220, cols:11, n:103, fps:33};
const OKCAT = '/ok-cat.gif', OKCAT_PET = '/ok-cat-pet.gif';
// public/oiia.mp3 is the song trimmed to 15s-41s (scripts/trim-mp3.py); OIIA_T times below are positions in the full song
const CAT_AUDIO = '/oiia.mp3', AUDIO_OFFSET = 15;
const CAT_CREDIT = '';     // e.g. 'oiia cat: original by @creator' (bottom right during the finale)
function toast(msg){ const d=document.createElement('div'); d.className='toast'; d.textContent=msg; document.body.appendChild(d); setTimeout(()=>d.remove(),3300); }
function heart(wrap, n){ const h=document.createElement('span'); h.className='heart'; h.textContent = n>=6 ? 'purrrr...' : n>=4 ? '♥ ♥' : '♥'; wrap.appendChild(h); setTimeout(()=>h.remove(),950); }

// pet too many times: the finale, driven by the song.
// Times are seconds into oiia.mp3: drift in during the intro, build with the music, hold through the quiet dip, explode on the drop.
const OIIA_T = {start:16, main:22, dip:28, drop:33.5, end:39.5};
// every sung "oiia" hit in oiia.mp3 (vocal-band onsets, found offline), plus the one long sung note in the build
const OIIA_HITS = [16.2,16.7,17.11,17.4,17.6,17.8,17.93,18.05,18.23,18.54,18.71,18.84,19.9,20.8,21,21.13,21.25,21.43,21.69,21.81,22,22.23,22.6,22.81,23.02,23.4,30.41,30.61,30.81,31.02,31.41,31.61,32.01,32.2,32.33,32.45,32.63,33.01,33.21,33.34,33.51,33.7,33.83,34.01,34.23,34.41,34.54,34.71,34.91,35.04,35.21,35.4,35.53,35.83,36.01,36.14,36.31,36.61,36.74,36.9,37.03,37.21,37.41,37.54,37.74,37.91,38.11,38.24,38.41,38.61,38.74,39.01,39.14,39.34,39.51,39.91];
const OIIA_SUSTAIN = [[23.4,27.8]];

// the song is decoded into memory (starts on the first pet) so it can start exactly at OIIA_T.start and act as the clock
let _oiiaSound=null;
function oiiaSound(){
  if(_oiiaSound) return _oiiaSound;
  const ctx=new (window.AudioContext||window.webkitAudioContext)();
  const s={ctx, buffer:null};
  s.ready=fetch(CAT_AUDIO).then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>ctx.decodeAudioData(b,ok,no))).then(buf=>{ s.buffer=buf; return buf; });
  return _oiiaSound=s;
}

function oiia(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){ loseLife(); return; }
  if(document.querySelector('.stage')) return;
  const small=document.getElementById('cat'); if(!small) return;
  const T=OIIA_T, from=small.getBoundingClientRect();
  const stage=document.createElement('canvas'); stage.className='stage'; const dpr=window.devicePixelRatio||1;
  const W=innerWidth, H=innerHeight; stage.width=W*dpr; stage.height=H*dpr; stage.style.width=W+'px'; stage.style.height=H+'px';
  document.body.appendChild(stage); const c=stage.getContext('2d'); c.setTransform(dpr,0,0,dpr,0,0); c.imageSmoothingEnabled=!CAT_IMG;
  small.style.visibility='hidden';
  const wrap=document.querySelector('.wrap');
  const skip=document.createElement('div'); skip.className='oiia-skip'; skip.textContent='esc to stop'; document.body.appendChild(skip);
  let credit=null; if(CAT_CREDIT){ credit=document.createElement('div'); credit.className='oiia-credit'; credit.textContent=CAT_CREDIT; document.body.appendChild(credit); }
  // sprite: the real cat sheet if set, else the pixel cat
  let spr; if(CAT_IMG){ spr=new Image(); spr.src=CAT_IMG; } else {
    spr=document.createElement('canvas'); spr.width=16*8; spr.height=13*8; const sc=spr.getContext('2d');
    const col={o:css('--fg'),f:css('--muted'),e:css('--bg'),p:css('--hot')};
    CAT_BODY.forEach((row,y)=>[...row].forEach((ch,x)=>{ if(col[ch]){ sc.fillStyle=col[ch]; sc.fillRect(x*8,y*8,8,8);} })); }
  const S=CAT_IMG?CAT_SHEET:null, ratio=S?S.fh/S.fw:13/16;
  // rgb: 0..1 how strongly the cat itself is tinted with a hue (its glow takes the same hue)
  const tint=document.createElement('canvas'); tint.width=S?S.fw:128; tint.height=S?S.fh:104; const tc=tint.getContext('2d');
  function drawCat(x,y,w,rot,glow,fr,alpha=1,rgb=0,hue=0){
    if(S&&!spr.complete) return;
    tc.globalCompositeOperation='source-over'; tc.clearRect(0,0,tint.width,tint.height);
    if(!S) tc.drawImage(spr,0,0,tint.width,tint.height); else { const i=Math.floor(fr)%S.n; tc.drawImage(spr,(i%S.cols)*S.fw,Math.floor(i/S.cols)*S.fh,S.fw,S.fh,0,0,S.fw,S.fh); }
    const hc=`hsl(${hue%360},100%,60%)`;
    if(rgb>0){ tc.globalCompositeOperation='source-atop'; tc.globalAlpha=rgb*.75; tc.fillStyle=hc; tc.fillRect(0,0,tint.width,tint.height); tc.globalAlpha=1; }
    c.save(); c.globalAlpha=alpha; c.translate(x,y); c.rotate(rot);
    if(glow){ c.shadowBlur=glow; c.shadowColor=rgb>0?hc:css('--accent'); } const h=w*ratio;
    c.drawImage(tint,-w/2,-h/2,w,h); c.restore(); }
  // the footer cat, so the hand-off from it to the spinning cat is a crossfade, not a swap
  const ok=new Image(); ok.src=small.src;

  // audio: decoded song through an analyser; else a synth loop
  let snd=null, actx=null, an=null, buf=null, srcNode=null, gainN=null, startAt=0, ac=null, nextT=0, si=0, peak=.05, audioFailed=false;
  if(CAT_AUDIO){
    try{
      snd=oiiaSound(); actx=snd.ctx; actx.resume();
      an=actx.createAnalyser(); an.fftSize=1024; buf=new Uint8Array(an.fftSize); gainN=actx.createGain(); an.connect(gainN).connect(actx.destination);
      snd.ready.then(b=>{ if(done) return; srcNode=actx.createBufferSource(); srcNode.buffer=b; srcNode.connect(an); startAt=actx.currentTime+.05; srcNode.start(startAt,T.start-AUDIO_OFFSET); }).catch(()=>{ audioFailed=true; });
    }catch(e){ audioFailed=true; }
  } else { try{ ac=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} }
  const SYL=[[260,230],[520,760],[520,760],[440,300]];
  function sing(q){ if(!ac) return; const dur=.34-.24*q, up=1+q*.6;
    while(nextT<ac.currentTime+.12){ if(nextT<ac.currentTime) nextT=ac.currentTime; const [f0,f1]=SYL[si++%4];
      const o=ac.createOscillator(), g=ac.createGain(); o.type='square'; o.frequency.setValueAtTime(f0*up,nextT); o.frequency.exponentialRampToValueAtTime(f1*up,nextT+dur*.8);
      g.gain.setValueAtTime(0,nextT); g.gain.linearRampToValueAtTime(.05+q*.04,nextT+.02); g.gain.exponentialRampToValueAtTime(.001,nextT+dur*.95);
      o.connect(g).connect(ac.destination); o.start(nextT); o.stop(nextT+dur); nextT+=dur; } }
  // loudness 0..1, normalised against the loudest moment heard so far
  function level(t){
    if(!an||!srcNode) return .5+.5*Math.sin(t*Math.PI*4)*(t>T.main?1:.4);
    an.getByteTimeDomainData(buf); let s=0; for(let i=0;i<buf.length;i++){ const v=(buf[i]-128)/128; s+=v*v; }
    const rms=Math.sqrt(s/buf.length); peak=Math.max(peak*.9995,rms); return Math.min(1,rms/peak);
  }
  // spin state: idle = frame 0 (facing front); singing = loop the gif's spin frames 24..69
  // SPIN_FPS = the original clip's speed (the gif plays at 33 fps): about 4 turns a second, like the video
  const SPIN0=24, SPINN=46, SPIN_FPS=S?S.fps:12; let spin=0, singing=false, spinVel=0, hitI=0, beat=0;
  const catFrame=o=>!S?0:(singing?SPIN0+Math.floor(spin+o)%SPINN:0);
  // song position: from the audio clock once playing; waits (up to 4s) while it decodes; never goes backwards
  const t0=performance.now(); let wallT=T.start, lastT=T.start;
  function clock(now){
    if(snd && !audioFailed){
      if(srcNode) lastT=Math.max(lastT, T.start+Math.max(0,actx.currentTime-startAt));
      else if(now-t0>4000){ audioFailed=true; wallT=lastT; }
    } else lastT=Math.max(lastT,wallT);
    return lastT;
  }
  const sx=from.left+from.width/2, sy=from.top+from.height/2, ex=W/2, ey=H/2;
  let last=t0, stop=false, done=false, boomed=false, parts=[], rings=[], extras=[], lvlS=0, glowS=0;
  const onKey=e=>{ if(e.key==='Escape') stop=true; }; addEventListener('keydown',onKey);
  function cleanup(){
    if(done) return; done=true; stage.remove(); skip.remove(); if(credit) credit.remove(); removeEventListener('keydown',onKey); if(wrap) wrap.style.transform='';
    if(gainN){ gainN.gain.setTargetAtTime(0,actx.currentTime,.2); const n=srcNode; setTimeout(()=>{ try{ n&&n.stop(); }catch(e){} },1200); }
    if(ac) ac.close();
    setTimeout(()=>{ small.style.visibility='visible'; },1500); loseLife();
  }
  const shakeBy=a=>{ if(wrap) wrap.style.transform=`translate(${(Math.random()-.5)*a}px,${(Math.random()-.5)*a}px)`; };
  // soft coloured light from the centre (no full-screen flashing)
  function light(hue,alpha,r,white=false){ if(alpha<=0) return; const g=c.createRadialGradient(ex,ey,0,ex,ey,r);
    g.addColorStop(0,white?`rgba(255,255,255,${alpha})`:`hsla(${hue%360},100%,65%,${alpha})`); g.addColorStop(1,white?'rgba(255,255,255,0)':`hsla(${hue%360},100%,65%,0)`); c.fillStyle=g; c.fillRect(0,0,W,H); }
  const words=['oiia','OIIA','OIIA OIIA','O I I A','OIIAOIIA!'];
  (function frame(now){
    if(done) return;
    const dt=Math.min(.05,(now-last)/1000); last=now; wallT+=dt;
    const t=clock(now), raw=level(t); lvlS+=(raw-lvlS)*.35; const lvl=lvlS; glowS+=(lvl-glowS)*Math.min(1,dt*3);
    const hue=now/20;
    // each oiia kicks the spin (and a pulse of light); it slows to a stop between them, so the cat spins exactly when it's sung
    const qq=Math.max(0,Math.min(1,(t-T.main)/(T.drop-T.main))); let hit=false;
    while(hitI<OIIA_HITS.length && OIIA_HITS[hitI]<=t){ if(t-OIIA_HITS[hitI]<.25){ spinVel=Math.max(spinVel,SPIN_FPS*(1+qq*.35+(t>=T.drop?.5:0))); hit=true; } hitI++; }
    if(OIIA_SUSTAIN.some(([a,b])=>t>=a&&t<b)) spinVel=Math.max(spinVel,SPIN_FPS*(1+qq*.35));
    if(hit) beat=1; beat*=Math.exp(-dt*6);
    spinVel*=Math.exp(-dt*3.5); spin+=spinVel*dt*(S?1:.4); singing=spinVel>4;
    if(stop||t>=T.end){ cleanup(); return; }
    c.clearRect(0,0,W,H);
    if(t<T.main){ // act 1: the footer cat crossfades into the oiia cat, which drifts to the centre
      const p=Math.max(0,(t-T.start)/(T.main-T.start)), e=p*p*(3-2*p), x=sx+(ex-sx)*e, y=sy+(ey-sy)*e, w=from.width+e*(228-from.width);
      const fade=Math.min(1,p*5);
      if(fade<1 && ok.complete){ c.save(); c.globalAlpha=1-fade; const ow=w, oh=ow*(ok.naturalHeight/ok.naturalWidth||1); c.drawImage(ok,x-ow/2,y-oh/2,ow,oh); c.restore(); }
      light(hue,.12*e*beat,200+e*200);
      drawCat(x,y,w,S?0:t*2,e*20,catFrame(0),fade,Math.max(0,p-.6)*.5,hue);
    } else if(t<T.drop){ // act 2: build with the music, then hold and charge through the quiet dip
      const q=(t-T.main)/(T.drop-T.main), dip=t>=T.dip, k=dip?(t-T.dip)/(T.drop-T.dip):0;
      sing(q);
      shakeBy(dip ? 1+k*k*22 : beat*14*q);
      if(dip){ c.fillStyle='#000'; c.globalAlpha=.6*Math.min(1,k*2); c.fillRect(0,0,W,H); c.globalAlpha=1; }
      else light(hue,(.08+.3*beat)*(.4+q),Math.max(W,H)*.8);
      if(hit && !dip) rings.push({r:60,a:.7,h:hue});
      const want=dip?extras.length:Math.floor(q*q*60+glowS*q*20);
      while(extras.length<want){ const a=Math.random()*Math.PI*2, v=50+Math.random()*140; extras.push({x:60+Math.random()*(W-120),y:60+Math.random()*(H-120),vx:Math.cos(a)*v,vy:Math.sin(a)*v,w:26+Math.random()*64,r:Math.random()*6,vr:(Math.random()-.5)*6,o:Math.random()*103}); }
      extras.forEach(m=>{
        if(dip){ m.x+=(ex-m.x)*dt*(1+k*4); m.y+=(ey-m.y)*dt*(1+k*4); m.w*=1-dt*k*1.5; }
        else { const sp=.6+glowS*1.4; m.x+=m.vx*dt*sp; m.y+=m.vy*dt*sp; if(m.x<m.w/2&&m.vx<0||m.x>W-m.w/2&&m.vx>0) m.vx*=-1; if(m.y<m.w/2&&m.vy<0||m.y>H-m.w/2&&m.vy>0) m.vy*=-1; }
        m.r+=m.vr*dt*(1+beat*2); drawCat(m.x,m.y,m.w,m.r,8+glowS*24,catFrame(m.o),dip?1-k*.6:1,.25+q*.6,hue*(1+q*2)+m.o*3.5); });
      rings=rings.filter(g=>{ g.r+=dt*900; g.a-=dt*1.4; if(g.a<=0) return false; c.strokeStyle=`hsl(${g.h%360},100%,65%)`; c.globalAlpha=g.a; c.lineWidth=4; c.beginPath(); c.arc(ex,ey,g.r,0,Math.PI*2); c.stroke(); c.globalAlpha=1; return true; });
      // halo: coloured and smooth while building; turns white and swells through the dip
      if(dip) light(hue*(1+k*6),.15+.45*k,140+k*Math.max(W,H)*.55); else light(hue+40,.15+.3*glowS+.15*beat*q,140+q*360);
      const size=228*(1+q*.35+(dip?k*.5:beat*.06)) + (dip?Math.sin(now/30)*k*10:0);
      drawCat(ex,ey,size,0,dip?40+k*120:20+glowS*40+beat*20,catFrame(0),1,dip?.6+k*.4:.2+q*.6,dip?hue*(1+k*6):hue*(1+q*2));
      c.font=`${Math.round(18+q*30+(dip?k*20:beat*8))}px ${css('--font-pixel')}, monospace`; c.textAlign='center'; c.fillStyle=dip?'#fff':`hsl(${(hue+180)%360},100%,65%)`;
      c.fillText(dip ? (k<.5?'. . .':'O I I A . . .') : words[Math.min(4,Math.floor(q*3+beat))], ex+(Math.random()-.5)*(dip?k*14:beat*8), ey+size*.62+30);
    } else { // act 3: the drop. the cat explodes and the cats scatter with the beat
      const k=(t-T.drop)/(T.end-T.drop);
      if(!boomed){ boomed=true; if(wrap) wrap.style.transform='';
        const f=document.createElement('div'); f.className='flashw'; document.body.appendChild(f); setTimeout(()=>f.remove(),600);
        const cols=[css('--fg'),css('--hot'),css('--accent'),css('--cool'),'#ffffff'];
        for(let i=0;i<700;i++){ const a=Math.random()*Math.PI*2, v=Math.random()*14+2; parts.push({x:ex,y:ey,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1,c:cols[Math.random()*5|0],z:2+Math.random()*5|0}); }
        extras=Array.from({length:70},()=>{ const a=Math.random()*Math.PI*2, v=200+Math.random()*700; return {x:ex,y:ey,vx:Math.cos(a)*v,vy:Math.sin(a)*v,w:30+Math.random()*80,r:0,vr:(Math.random()-.5)*20,o:Math.random()*103}; });
        rings=[{r:20,a:1,h:hue},{r:-120,a:1,h:hue+120},{r:-260,a:1,h:hue+240}];
      }
      shakeBy(beat*16*(1-k));
      light(hue,.35*beat*(1-k),Math.max(W,H)*.8);
      if(hit){ rings.push({r:40,a:.9,h:hue}); for(let i=0;i<3;i++){ const a=Math.random()*Math.PI*2, v=300+Math.random()*500; extras.push({x:ex,y:ey,vx:Math.cos(a)*v,vy:Math.sin(a)*v,w:30+Math.random()*70,r:0,vr:(Math.random()-.5)*20,o:Math.random()*103}); } }
      rings=rings.filter(g=>{ g.r+=dt*1100; g.a-=dt*.9; if(g.a<=0) return false; if(g.r>0){ c.strokeStyle=`hsl(${g.h%360},100%,65%)`; c.globalAlpha=g.a; c.lineWidth=6; c.beginPath(); c.arc(ex,ey,g.r,0,Math.PI*2); c.stroke(); c.globalAlpha=1; } return true; });
      extras=extras.filter(m=>{ m.x+=m.vx*dt; m.y+=m.vy*dt; m.vx*=.985; m.vy=m.vy*.985+40*dt; m.r+=m.vr*dt; drawCat(m.x,m.y,m.w,m.r,14+glowS*30,catFrame(m.o),Math.max(0,1-k*k),.85,hue*3+m.o*3.5); return m.y<H+120; });
      parts.forEach(p=>{ p.x+=p.vx; p.y+=p.vy; p.vx*=.97; p.vy=p.vy*.97+.15; p.life-=.01; c.globalAlpha=Math.max(0,p.life); c.fillStyle=p.c; c.fillRect(p.x,p.y,p.z,p.z); }); c.globalAlpha=1;
      c.font=`${Math.round(30+beat*20)}px ${css('--font-pixel')}, monospace`; c.textAlign='center'; c.fillStyle=`hsl(${(hue+180)%360},100%,65%)`; c.globalAlpha=1-k;
      c.fillText('!!! OIIA !!!', ex+(Math.random()-.5)*beat*16, ey+(Math.random()-.5)*beat*16); c.globalAlpha=1;
    }
    requestAnimationFrame(frame);
  })(t0);
}

// footer cat: thumbs-up cat, swaps to the petting gif on each click
let pets=0, lastPet=0, petT=0;
function onPet(e){
  const cat=e.target.closest && e.target.closest('#cat'); if(!cat || cat.tagName!=='IMG') return;
  const now=Date.now(); pets=now-lastPet<1500?pets+1:1; lastPet=now;
  if(CAT_AUDIO){ try{ oiiaSound().ctx.resume(); }catch(err){} }
  heart(cat.parentElement,pets); cat.src=OKCAT_PET; clearTimeout(petT); petT=setTimeout(()=>{ cat.src=OKCAT; },1200);
  if(pets>=8){ pets=0; clearTimeout(petT); cat.src=OKCAT; oiia(); }
}

// konami: visible keycaps light up as you type the code
const KONAMI=['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
let kpos=0;
function paintKeys(){ document.querySelectorAll('.keys .key').forEach((k,i)=>k.classList.toggle('hit',i<kpos)); }
function onKey(e){
  if(e.target?.closest?.('input, textarea, [contenteditable]')) return;
  const k=e.key.length===1?e.key.toLowerCase():e.key;
  kpos = (k===KONAMI[kpos]) ? kpos+1 : (k===KONAMI[0]?1:0);
  if(kpos===KONAMI.length){ kpos=0; cheats.infinite=true; invaderRain(); toast('cheat code accepted: +∞ lives'); }
  paintKeys();
  promptKey(e);
}
function invaderRain(){
  const cv=document.createElement('canvas'); cv.className='rain'; const dpr=window.devicePixelRatio||1;
  cv.width=innerWidth*dpr; cv.height=innerHeight*dpr; cv.style.width=innerWidth+'px'; cv.style.height=innerHeight+'px'; document.body.appendChild(cv);
  const c=cv.getContext('2d'); c.setTransform(dpr,0,0,dpr,0,0);
  const SH=["00100000100","00010001000","00111111100","01101110110","11111111111","10111111101","10100000101","00011011000"];
  const cols=[css('--accent'),css('--pix'),css('--cool'),css('--hot')];
  const drops=Array.from({length:46},()=>({x:Math.random()*innerWidth,y:-Math.random()*innerHeight,v:2+Math.random()*4,s:2+Math.random()*3|0,c:cols[Math.random()*4|0]}));
  const t0=performance.now();
  (function f(now){ c.clearRect(0,0,innerWidth,innerHeight);
    drops.forEach(d=>{ d.y+=d.v; c.fillStyle=d.c; SH.forEach((r,j)=>[...r].forEach((v,i)=>{ if(v==='1') c.fillRect(d.x+i*d.s,d.y+j*d.s,d.s,d.s); })); });
    if(now-t0<4200) requestAnimationFrame(f); else cv.remove(); })(t0);
}

// visible prompt that echoes what you type; a few commands answer back
let buf='';
const CMDS={
  help:'try: hi, whoami, hire, cat, sudo, clear',
  hi:'hi! 👋 glad you found the prompt.',
  hello:'hello! type "help" for more.',
  whoami:'a visitor. i\'m mihir: ai engineer, game maker.',
  hire:'mihirs1410@gmail.com → let\'s build something.',
  cat:'meow. (pet the cat a few times. a lot.)',
  sudo:'nice try.',
  ls:'about  work  projects  games  resume',
};
function promptKey(e){
  const out=document.querySelector('.prompt .out'), ty=document.querySelector('.prompt .typed2'); if(!ty) return;
  if(e.key==='Backspace'){ buf=buf.slice(0,-1); }
  else if(e.key==='Enter'){ const cmd=buf.trim().toLowerCase(); out.textContent = cmd==='clear' ? '' : (CMDS[cmd] || (cmd?`command not found: ${cmd}. try "help"`:'')); buf=''; }
  else if(e.key.length===1 && /[a-z0-9 ]/i.test(e.key) && !e.ctrlKey && !e.metaKey){ buf=(buf+e.key).slice(-24); const w=buf.toLowerCase(); const m=['whoami','help','hire','hi'].find(c=>w.endsWith(c)); if(m){ out.textContent=CMDS[m]; buf=m; } }
  ty.textContent=buf;
}

// lives: the cat starts with 9, each finale costs one (saved across visits); at 0 it crashes and respawns
const LIVES_KEY='cat-lives', MAX_LIVES=9;
function getLives(){ try{ const n=parseInt(localStorage.getItem(LIVES_KEY),10); return n>=0&&n<=MAX_LIVES?n:MAX_LIVES; }catch(e){ return MAX_LIVES; } }
function setLives(n){ try{ localStorage.setItem(LIVES_KEY,String(n)); }catch(e){} paintLives(n); }
function paintLives(n=getLives()){ const el=document.querySelector('.lives'); if(el){ el.textContent='♥ '+n; el.classList.toggle('low',n<=2); } }
function loseLife(){
  const n=getLives()-1;
  if(n>0){ setLives(n); toast(n===1?'the cat has 1 life left. choose wisely.':`the cat has ${n} lives left.`); }
  else { setLives(0); catPanic(); }
}
// out of lives: a fake kernel panic, then the cat respawns
function catPanic(){
  if(document.querySelector('.panic')) return;
  const lines=[
    '[  0.000] cat: lives remaining: 0',
    '[  0.001] cat: fatal: too much oiia',
    '[  0.002] kernel panic - not syncing: CAT_OUT_OF_LIVES',
    '[  0.420] dumping fur to /dev/null ............ done',
    '[  0.690] searching for a replacement cat ..... found 1',
    '[  1.337] respawning cat (new game+) .......... ok',
    '',
    'cat 2.0 is online with 9 fresh lives. please pet responsibly.',
  ];
  const el=document.createElement('div'); el.className='panic'; el.setAttribute('role','alert');
  const pre=document.createElement('pre'); const hint=document.createElement('p'); hint.className='panic-hint'; hint.textContent='press any key';
  el.append(pre,hint); document.body.appendChild(el);
  let i=0, ready=false;
  const iv=setInterval(()=>{ pre.textContent+=(i?'\n':'')+lines[i]; if(++i>=lines.length){ clearInterval(iv); ready=true; setLives(MAX_LIVES); hint.style.visibility='visible'; } },520);
  const close=()=>{ if(!ready) return; el.remove(); removeEventListener('keydown',close,true); toast('meow. (cat 2.0, 9 lives)'); };
  el.addEventListener('click',close); addEventListener('keydown',close,true);
}

// call once on the home page; returns the cleanup
export function installEggs() {
  paintLives();
  document.addEventListener("click", onPet);
  addEventListener("keydown", onKey);
  kpos = 0; buf = "";
  return () => { document.removeEventListener("click", onPet); removeEventListener("keydown", onKey); };
}
