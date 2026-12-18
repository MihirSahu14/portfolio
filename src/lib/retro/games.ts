// @ts-nocheck
// ponytail: ported as-is from the approved mockup (.superpowers/.../site-v6.html); typing 150 lines of canvas code buys nothing.
// Canvas games for the site. Each game takes a canvas and returns {tick, ms, stop?}:
// ms=0 means run tick every animation frame, otherwise every `ms` milliseconds.

export const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
// keys currently held, filled by RetroCanvas
export const keys: Record<string, boolean> = {};
// key presses in order (RetroCanvas pushes one per keydown), so quick taps between ticks aren't lost
export const taps: string[] = [];
// set by the Konami code on the home page
export const cheats = { infinite: false };

// matrix rain drawn behind a game: dim falling glyph columns with a bright head
const GLYPHS='ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉ01<>{}=+*';
function rain(c,W,H,fs=12){
  const cols=Math.ceil(W/fs), d=Array.from({length:cols},()=>({y:Math.random()*H, v:.4+Math.random()*1.1, g:[]}));
  return ()=>{ c.font=fs+'px monospace'; const g=css('--mx'), g3=css('--mx3');
    d.forEach((col,i)=>{ col.y+=col.v; if(col.y-fs*10>H){ col.y=-Math.random()*H*.5; col.v=.4+Math.random()*1.1; }
      for(let k=0;k<10;k++){ const y=col.y-k*fs; if(y<0||y>H+fs) continue;
        c.globalAlpha=k?Math.max(0,.2-k*.02):.35; c.fillStyle=k?g3:g;
        c.fillText(GLYPHS[(i*7+k*13+((col.y/fs)|0))%GLYPHS.length],i*fs,y); } });
    c.globalAlpha=1; };
}

const S=8;
export const games={
  invaders(cv){
    const P=2, c=cv.getContext('2d'); const PROJ=['INTERN','GAMEGOLD','SHOPAHOLICS','PLAYBENCH','HAUNT','REEL TALK'];
    const SP={
      squid:[["00011000","00111100","01111110","11011011","11111111","00100100","01011010","10100101"],["00011000","00111100","01111110","11011011","11111111","01011010","10000001","01000010"]],
      crab:[["00100000100","00010001000","00111111100","01101110110","11111111111","10111111101","10100000101","00011011000"],["00100000100","10010001001","10111111101","11101110111","11111111111","01111111110","00100000100","01000000010"]],
      octo:[["000011110000","011111111110","111111111111","111001100111","111111111111","000110011000","001101101100","110000000011"],["000011110000","011111111110","111111111111","111001100111","111111111111","001110011100","011001100110","001100001100"]],
      ship:["0000001000000","0000011100000","0000011100000","0111111111110","1111111111111","1111111111111","1111111111111","1111111111111"],
      ufo:["0000011111100000","0001111111111000","0011111111111100","0110110110110110","1111111111111111","0011100110011100","0001000000001000"],
    };
    let W,H,st,hi=0,human=false,drawRain;
    const glow=()=>{ c.shadowBlur=0; };
    const spr=(rows,x,y,col)=>{ glow(col); c.fillStyle=col; rows.forEach((r,j)=>{for(let i=0;i<r.length;i++) if(r[i]==='1') c.fillRect(Math.round(x)+i*P,Math.round(y)+j*P,P,P);}); };
    function size(){ const r=cv.getBoundingClientRect(), dpr=window.devicePixelRatio||1; W=Math.round(r.width)||700; H=230; cv.width=W*dpr; cv.height=H*dpr; c.setTransform(dpr,0,0,dpr,0,0); }
    function newWave(wave,score,lives){
      const fleet=[]; const types=['squid','crab','crab','octo','octo'];
      for(let row=0;row<5;row++) for(let col=0;col<11;col++) fleet.push({row,col,type:types[row],alive:true});
      const bunkers=[]; const by=H-64;
      const ICONS=[["1100000011","1111111111","1101111011","1011111101","1011001101","0011111100","0001111000"],["0111111110","1101111111","1000110101","1101111111","1111111111","1110000111","1100000011"],["0110000110","1111001111","1111111111","1111111111","0111111110","0011111100","0001111000"],["0000110000","0111111110","1101111011","1111111111","1011111101","1111111111","0110000110"]];
      const put=(bx,rows)=>rows.forEach((row,y)=>[...row].forEach((v,x)=>{ if(v!=='1') return; for(let sy=0;sy<2;sy++) for(let sx=0;sx<2;sx++) bunkers.push({x:bx+x*4+sx*2,y:by+y*4+sy*2,alive:true}); }));
      const g=W/(ICONS.length+1); ICONS.forEach((ic,i)=>put(Math.round(g*(i+1)-20),ic)); // dog, gamepad, heart, robot
      return {wave,score,lives,fleet,fx:(W-11*28)/2,fy:30,dir:1,frame:0,stepT:0,bullets:[],bombs:[],parts:[],bunkers,ship:{x:W/2,dead:0},ufo:null,ufoT:300,flash:null,bombT:30};
    }
    function reset(){ size(); st=newWave(1,0,3); drawRain=rain(c,W,H); }
    const pos=a=>({x:st.fx+a.col*28+(a.type==='squid'?6:a.type==='crab'?3:2), y:st.fy+a.row*20});
    const boom=(x,y,col,n=18)=>{ for(let i=0;i<n;i++){ const ang=Math.random()*Math.PI*2, sp=Math.random()*2.6+.6; st.parts.push({x,y,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp,life:1,col}); } };
    const colOf=t=>t==='squid'?css('--mx'):t==='crab'?css('--mx2'):css('--fg');
    reset(); addEventListener('resize',reset);
    function tick(){
      const s=st, alive=s.fleet.filter(a=>a.alive);
      if(!alive.length) return;
      // fleet march, faster as it thins out
      s.stepT++; const every=Math.max(3, Math.round(alive.length/55*26)-s.wave);
      if(s.stepT>=every){ s.stepT=0; s.frame^=1; const xs=alive.map(a=>pos(a).x);
        if((s.dir>0&&Math.max(...xs)+28>W-8)||(s.dir<0&&Math.min(...xs)<8)){ s.dir*=-1; s.fy+=8; } else s.fx+=s.dir*5; }
      if(alive.some(a=>pos(a).y+30>=H-64)) { st=newWave(1,0,3); human=false; return; }
      // enemy fire from the lowest invader in a random column
      if(--s.bombT<=0){ s.bombT=Math.max(18,60-s.wave*6); const cols=[...new Set(alive.map(a=>a.col))]; const col=cols[Math.random()*cols.length|0];
        const low=alive.filter(a=>a.col===col).sort((a,b)=>b.row-a.row)[0]; if(low){ const p=pos(low); s.bombs.push({x:p.x+10,y:p.y+30,t:0}); } }
      // mothership
      if(!s.ufo && --s.ufoT<=0){ s.ufo=Math.random()<.5?{x:-40,dir:1}:{x:W+10,dir:-1}; s.ufoT=500+Math.random()*400; }
      if(s.ufo){ s.ufo.x+=1.6*s.ufo.dir; if(s.ufo.x<-50||s.ufo.x>W+50) s.ufo=null; }
      // ship: human or bot
      const sh=s.ship; const shipY=H-24;
      if(sh.dead>0){ if(--sh.dead===0) sh.x=W/2; }
      else {
        let move=0; let fire=false;
        // first arrow/space press hands the ship to the player until game over
        while(taps.length){ const k=taps.shift(); if(k==='ArrowLeft'||k==='ArrowRight'||k===' '){ human=true; if(k===' ') fire=true; } }
        if(human){ move=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0); }
        else {
          const threat=s.bombs.find(b=>b.y>shipY-70&&Math.abs(b.x-(sh.x+13))<16);
          if(threat) move=threat.x<sh.x+13?1:-1;
          else { let tx=sh.x; if(s.ufo&&s.ufo.x>20&&s.ufo.x<W-40) tx=s.ufo.x+16-13; else { const low=alive.reduce((a,b)=>Math.abs(pos(b).x-sh.x)<Math.abs(pos(a).x-sh.x)?b:a); tx=pos(low).x+10-13; } move=Math.abs(tx-sh.x)>2?Math.sign(tx-sh.x):0; }
        }
        sh.x=Math.max(4,Math.min(W-30,sh.x+move*2.6));
        const aligned=human?(fire||keys[' ']):(alive.some(a=>Math.abs(pos(a).x+10-(sh.x+13))<10)||(s.ufo&&Math.abs(s.ufo.x+16-(sh.x+13))<12));
        if(aligned&&s.bullets.length<2&&!(s.bullets[0]&&s.bullets[0].y>shipY-60)) s.bullets.push({x:sh.x+12,y:shipY-4});
      }
      // projectiles
      s.bullets.forEach(b=>b.y-=7); s.bombs.forEach(b=>{b.y+=2.6;b.t++;});
      const hitBunker=(p,r)=>{ let hit=false; s.bunkers.forEach(k=>{ if(k.alive&&Math.abs(k.x-p.x)<r&&Math.abs(k.y-p.y)<r){k.alive=false;hit=true;} }); return hit; };
      s.bullets=s.bullets.filter(b=>{
        if(b.y<0) return false;
        for(const a of alive){ if(!a.alive) continue; const p=pos(a); const py=p.y+14; if(b.x>=p.x-2&&b.x<=p.x+24&&b.y>=py&&b.y<=py+16){ a.alive=false; boom(p.x+11,py+8,colOf(a.type)); s.score+=a.type==='squid'?30:a.type==='crab'?20:10; return false; } }
        if(s.ufo&&b.x>=s.ufo.x&&b.x<=s.ufo.x+32&&b.y<=36&&b.y>=20){ boom(s.ufo.x+16,28,css('--accent'),40); s.flash={txt:'+'+PROJ[Math.random()*PROJ.length|0],x:Math.max(8,Math.min(W-120,s.ufo.x)),y:44,t:70}; s.score+=300; s.ufo=null; return false; }
        if(hitBunker(b,3)) return false;
        return true; });
      s.bombs=s.bombs.filter(b=>{
        if(b.y>H) return false;
        if(hitBunker(b,4)) return false;
        if(sh.dead===0&&b.x>=sh.x&&b.x<=sh.x+26&&b.y>=shipY&&b.y<=shipY+16){ boom(sh.x+13,shipY+8,css('--mx'),46); sh.dead=70; if(!cheats.infinite) s.lives--; if(s.lives<=0){ human=false; hi=Math.max(hi,s.score); s.flash={txt:'git revert HEAD...',x:W/2-70,y:H/2,t:60}; setTimeout(()=>{st=newWave(1,0,3)},1000);} return false; }
        return true; });
      if(!s.fleet.some(a=>a.alive)){ hi=Math.max(hi,s.score); const nw=newWave(s.wave+1,s.score,s.lives); nw.flash={txt:'SHIPPED v0.'+s.wave+' ✓',x:W/2-56,y:H/2,t:80}; st=nw; return; }
      s.parts.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.04;p.life-=.025;}); s.parts=s.parts.filter(p=>p.life>0);
      hi=Math.max(hi,s.score);
      // draw
      c.shadowBlur=0; c.fillStyle=css('--bg'); c.fillRect(0,0,W,H); drawRain();
      c.font='11px '+css('--body'); c.fillStyle=css('--muted');
      c.fillText((W<480?'BUGS ':'BUGS SQUASHED ')+String(s.score).padStart(5,'0'),10,14); c.fillText('HI '+String(hi).padStart(5,'0'),W/2-30,14); c.fillText('BUILD v0.'+s.wave,W-84,14); c.fillText(human?'PILOT: YOU':'PILOT: AUTO',10,H-10);
      if(s.ufo) spr(SP.ufo,s.ufo.x,22,css('--accent'));
      s.fleet.forEach(a=>{ if(!a.alive) return; const p=pos(a); spr(SP[a.type][s.frame],p.x,p.y+14,colOf(a.type)); });
      c.shadowBlur=0; c.fillStyle=css('--muted'); s.bunkers.forEach(k=>{ if(k.alive) c.fillRect(k.x,k.y,2,2); });
      s.bullets.forEach(b=>{ glow(css('--fg')); c.fillStyle=css('--fg'); c.fillRect(b.x,b.y,2,8); });
      s.bombs.forEach(b=>{ glow(css('--hot')); c.fillStyle=css('--hot'); const z=(b.t>>2)%2; c.fillRect(b.x+(z?0:2),b.y,2,3); c.fillRect(b.x+(z?2:0),b.y+3,2,3); c.fillRect(b.x+(z?0:2),b.y+6,2,3); });
      if(sh.dead===0) spr(SP.ship,sh.x,shipY,css('--mx'));
      c.shadowBlur=0; s.parts.forEach(p=>{ c.globalAlpha=Math.max(0,p.life); c.fillStyle=p.col; c.fillRect(p.x,p.y,P,P); }); c.globalAlpha=1;
      c.fillStyle=css('--line'); c.fillRect(0,H-6,W,1);
      if(cheats.infinite){ c.fillStyle=css('--mx'); c.font='12px '+css('--body'); c.fillText('∞ LIVES',W-64,H-10); }
      else for(let i=0;i<s.lives;i++){ c.fillStyle=css('--mx'); c.fillRect(W-14-i*12,H-4,8,3); c.fillRect(W-11-i*12,H-6,2,2); }
      if(s.flash){ c.shadowBlur=0; c.fillStyle=css('--mx'); c.font='13px '+css('--body'); c.fillText(s.flash.txt,s.flash.x,s.flash.y); if(--s.flash.t<=0) s.flash=null; }
    }
    return {tick, ms:0, stop:()=>removeEventListener('resize',reset)};
  },

  snake(cv){ const dpr=window.devicePixelRatio||1, r=cv.getBoundingClientRect(); const LW=Math.floor(r.width/S)*S, LH=120; cv.width=LW*dpr; cv.height=LH*dpr; const c=cv.getContext('2d'); c.setTransform(dpr,0,0,dpr,0,0);
    const W=LW/S, H=LH/S; let sn,dir,food,human=false;
    const safe=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&!sn.some(s=>s.x===x&&s.y===y);
    const place=()=>{do{food={x:Math.random()*W|0,y:Math.random()*H|0}}while(sn.some(s=>s.x===food.x&&s.y===food.y))};
    const reset=()=>{sn=[{x:5,y:5},{x:4,y:5},{x:3,y:5}];dir={x:1,y:0};place();human=false};
    reset();
    const drawRain=rain(c,LW,LH,10);
    return {ms:70, tick:()=>{ const m={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
      // one turn per step: applying two quick turns in the same step could reverse the snake into itself
      while(taps.length){ const k=taps.shift(); if(!m[k]) continue; human=true; const [x,y]=m[k]; if(x===-dir.x&&y===-dir.y || (x===dir.x&&y===dir.y)) continue; dir={x,y}; break; }
      const h=sn[0]; if(!human){ const o=[[1,0],[-1,0],[0,1],[0,-1]].map(([x,y])=>({x,y})).filter(d=>!(d.x===-dir.x&&d.y===-dir.y)&&safe(h.x+d.x,h.y+d.y)); if(o.length){o.sort((a,b)=>Math.abs(h.x+a.x-food.x)+Math.abs(h.y+a.y-food.y)-Math.abs(h.x+b.x-food.x)-Math.abs(h.y+b.y-food.y)); dir=o[0];} }
      const n={x:h.x+dir.x,y:h.y+dir.y}; if(!safe(n.x,n.y)) return reset(); sn.unshift(n); if(n.x===food.x&&n.y===food.y) place(); else sn.pop();
      c.fillStyle=css('--bg'); c.fillRect(0,0,LW,LH); drawRain(); c.fillStyle=css('--fg'); c.fillRect(food.x*S+1,food.y*S+1,S-2,S-2); sn.forEach((s,i)=>{ c.fillStyle=i?css('--mx2'):css('--mx'); c.fillRect(s.x*S+1,s.y*S+1,S-2,S-2); }); }}; },

  term(cv){ const r=cv.getBoundingClientRect(), dpr=window.devicePixelRatio||1, LW=r.width||640, LH=150; cv.width=LW*dpr; cv.height=LH*dpr; const c=cv.getContext('2d'); c.setTransform(dpr,0,0,dpr,0,0);
    const lines=['$ whoami','mihir sahu','$ cat role.txt','ai engineer @ reel talk · building agents and game worlds','$ ls ~/projects','intern  gamegold  shopaholics  playbench  haunt'];
    let li=0,ci=0,t=0,done=0;
    return {ms:70, tick:()=>{ t++; if(done){ if(++done>90){li=ci=done=0} } else if(t%2===0){ ci++; if(ci>lines[li].length){li++;ci=0; if(li>=lines.length){done=1;li=lines.length-1;ci=lines[li].length}} }
      c.fillStyle=css('--bg'); c.fillRect(0,0,LW,LH); c.font='13px '+css('--body');
      for(let i=0;i<=li&&i<lines.length;i++){ const txt=i<li?lines[i]:lines[i].slice(0,ci); c.fillStyle=lines[i].startsWith('$')?css('--mx'):css('--fg'); c.fillText(txt,14,24+i*20); if(i===li&&t%30<15){ const w=c.measureText(txt).width; c.fillStyle=css('--mx'); c.fillRect(16+w,13+i*20,7,14);} } }}; },
};
