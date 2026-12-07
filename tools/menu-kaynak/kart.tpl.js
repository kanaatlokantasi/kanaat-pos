/* Kanaat · Beğendiklerim kartpostal story (Sepya). Menüden yüklenir: window.kartOpen() */
(function(){
const K=__STR__, ORD=__ORD__;
const SVG_BACK=__BACK__, SVG_WAVE=__WAVE__, SVG_TOWER=__TOWER__;
const SCR=new Set("tr en es fr de lv fi pt it ca nl ro pl sq id fil hu cs sk hr lt sv da uz tk bs".split(" "));
const BG="#efe4cf",INK="#3b2a17",NAVY="#1b2a52",BROWN="#5b4630",RED="#8a3324";
const W=1080,H=1920,RW=720,RH=1280,DUR=10.3;
const S=i=>{const a=K[lang]||K.en;return a[i]};
const $$=id=>document.getElementById(id);
const cl=x=>Math.max(0,Math.min(1,x)),seg=(t,a,b)=>cl((t-a)/(b-a)),eo=x=>1-Math.pow(1-x,3),sm=x=>x*x*(3-2*x);
const load=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
const svgImg=s=>load(URL.createObjectURL(new Blob([s],{type:"image/svg+xml"})));
const off=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c};
let fontsP=null;
function fonts(){if(fontsP)return fontsP;
  const l=document.createElement("link");l.rel="stylesheet";l.href="https://fonts.googleapis.com/css2?family=Great+Vibes&family=Cardo:ital,wght@0,400;0,700;1,400&display=swap";document.head.appendChild(l);
  fontsP=Promise.race([Promise.all([document.fonts.load('60px "Great Vibes"',"Üsküdarı"),document.fonts.load('30px Cardo',"Üş"),document.fonts.load('italic 30px Cardo',"Üş"),document.fonts.load('bold 30px Cardo',"Üş")]),new Promise(r=>setTimeout(r,3000))]);return fontsP}
const serif=(st,px)=>`${st} ${px}px Cardo, "Noto Serif", Georgia, serif`;
const titleFont=px=>SCR.has(lang)?`${px}px "Great Vibes", cursive`:serif("italic 700",Math.round(px*0.72));
function wrap(ctx,txt,maxW){const words=txt.split(/\s+/),lines=[];let cur="";
  const cjk=/[　-鿿가-힯฀-๿]/.test(txt);
  if(cjk){let c="";for(const ch of txt){if(ctx.measureText(c+ch).width>maxW&&c){lines.push(c);c=ch}else c+=ch}if(c)lines.push(c);return lines}
  for(const w of words){const t=cur?cur+" "+w:w;if(ctx.measureText(t).width>maxW&&cur){lines.push(cur);cur=w}else cur=t}if(cur)lines.push(cur);return lines}
function clampLines(ctx,lines,n,maxW){if(lines.length<=n)return lines;const o=lines.slice(0,n);let l=o[n-1];while(l&&ctx.measureText(l+"…").width>maxW)l=l.slice(0,-1);o[n-1]=l+"…";return o}
function layout(N){
  const ROWS={1:[1],2:[2],3:[1,2],4:[2,2],5:[2,3],6:[3,3],7:[2,3,2],8:[3,2,3]}[N];
  const X0=110,X1=970,Y0=1070,Y1=1765,GAP=26,nr=ROWS.length,rh=(Y1-Y0-GAP*(nr-1))/nr;let rs=5;const rnd=()=>{rs=(rs*9301+49297)%233280;return rs/233280};
  const pos=[];ROWS.forEach((c,ri)=>{const w=Math.min((X1-X0-GAP*(c-1))/c,rh*1.2,N===1?560:440),h=Math.min(rh,w*1.12),rowW=w*c+GAP*(c-1),x=(X0+X1-rowW)/2;
    const y=nr>1?Y0+(Y1-Y0-(nr*rh+GAP*(nr-1)))/2+ri*(rh+GAP)+(rh-h)/2:Y0+(Y1-Y0-h)/2;
    for(let j=0;j<c;j++)pos.push({x:x+j*(w+GAP),y,w,h,r:[-4,-3,-2,2,3,4][Math.floor(rnd()*6)]})});
  let p=pos[Math.min(pos.length-1,ROWS[0]-1)],pm={x:Math.min(p.x+p.w-150,830),y:p.y+10};
  if(nr===3&&ROWS[1]<Math.max(...ROWS)){p=pos[ROWS[0]+ROWS[1]-1];pm={x:Math.min(p.x+p.w+10,830),y:p.y+p.h/2-115}}
  return {pos,pm}}
async function stampCanvas(it,w,h){
  const k=2,c=off(Math.round(w*k),Math.round(h*k)),x=c.getContext("2d");x.scale(k,k);
  x.fillStyle="#fbf8f0";x.fillRect(0,0,w,h);
  x.globalCompositeOperation="destination-out";for(let i=-12;i<w+12;i+=24){x.beginPath();x.arc(i+12,0,8,0,7);x.arc(i+12,h,8,0,7);x.fill()}
  for(let i=-12;i<h+12;i+=24){x.beginPath();x.arc(0,i+12,8,0,7);x.arc(w,i+12,8,0,7);x.fill()}x.globalCompositeOperation="source-over";
  const top=it.top,bot=it.bot,big=w>=300,mid=w>=230;
  const f1=big?25:mid?18:16.5,f2=big?20:mid?15:14;
  x.font=serif("700",f1);const L1=clampLines(x,wrap(x,top,w-30),big?2:3,w-30);
  const capH=12+L1.length*f1*1.15+(bot?f2*1.3:0)+6;const ph=h-16-16-capH;
  const img=it.img;
  if(img){const iw=w-32,ih=ph,s=Math.max(iw/img.width,ih/img.height)*1.15,dw=img.width*s,dh=img.height*s;
    const t=off(Math.round(iw*k),Math.round(ih*k)),tx=t.getContext("2d");tx.drawImage(img,(iw-dw)/2*k,(ih-dh)/2*k,dw*k,dh*k);
    try{const d=tx.getImageData(0,0,t.width,t.height),a=d.data;for(let i=0;i<a.length;i+=4){a[i+1]*=.98;a[i+2]*=.93}tx.putImageData(d,0,0)}catch(e){}
    x.drawImage(t,16,16,iw,ih);x.strokeStyle="#d9ccb0";x.lineWidth=1;x.strokeRect(16.5,16.5,iw-1,ih-1)}
  else{x.fillStyle="#ece3cf";x.fillRect(16,16,w-32,ph);x.fillStyle="#b9a27a";x.font=serif("",Math.min(80,ph*.5));x.textAlign="center";x.textBaseline="middle";x.fillText("🍽",w/2,16+ph/2)}
  x.textAlign="center";x.textBaseline="top";x.fillStyle=INK;let yy=16+ph+10;x.font=serif("700",f1);
  x.direction=RTLL()?"rtl":"ltr";for(const l of L1){x.fillText(l,w/2,yy);yy+=f1*1.15}
  if(bot){x.direction="ltr";x.font=serif("italic",f2);x.fillStyle="#8a6a40";x.fillText(bot,w/2,yy+2)}
  return c}
const RTLL=()=>["ar","fa","prs","he"].includes(lang);
function postmark(date){const c=off(560,460),x=c.getContext("2d");x.scale(2,2);x.translate(115,115);
  x.strokeStyle=RED;x.fillStyle=RED;x.lineWidth=4;x.beginPath();x.arc(0,0,108,0,7);x.stroke();x.lineWidth=1.6;x.beginPath();x.arc(0,0,99,0,7);x.stroke();
  x.textAlign="center";x.textBaseline="middle";x.font='600 14px Montserrat, "Helvetica Neue", Arial, sans-serif';
  const arc=(t,r,bottom)=>{const n=t.length,sp=0.16;let a=bottom?(n-1)*sp/2:-(n-1)*sp/2;for(const ch of t){x.save();x.rotate(a);x.translate(0,bottom?r+5:-r);x.fillText(ch,0,0);x.restore();a+=bottom?-sp:sp}};
  arc("KANAAT LOKANTASI",80,false);arc("İSTANBUL",80,true);
  x.font='700 28px Montserrat, "Helvetica Neue", Arial, sans-serif';x.fillText("ÜSKÜDAR",0,-10);x.font='600 20px Montserrat, "Helvetica Neue", Arial, sans-serif';x.fillText(date,0,22);
  return c}
async function build(items){
  await fonts();
  const [back,wave,tower,logo]=await Promise.all([svgImg(SVG_BACK),svgImg(SVG_WAVE),svgImg(SVG_TOWER),load("img/logo-lacivert.png")]);
  const N=items.length,{pos,pm}=layout(N);
  const st=await Promise.all(items.map((it,i)=>stampCanvas(it,pos[i].w,pos[i].h)));
  const now=new Date();let date;try{date=new Intl.DateTimeFormat("tr-TR",{timeZone:"Europe/Istanbul",day:"2-digit",month:"2-digit",year:"numeric"}).format(now)}catch(e){date=now.toLocaleDateString()}
  const pmC=postmark(date);
  const paper=off(RW,RH),px=paper.getContext("2d");px.fillStyle=BG;px.fillRect(0,0,RW,RH);
  const nz=px.getImageData(0,0,RW,RH),a=nz.data;for(let i=0;i<a.length;i+=4){const v=(Math.random()-.5)*14;a[i]+=v;a[i+1]+=v*.9;a[i+2]+=v*.7}px.putImageData(nz,0,0);
  const vg=off(RW,RH),vx=vg.getContext("2d"),g=vx.createRadialGradient(RW/2,RH*.45,RW*.45,RW/2,RH*.45,RH*.75);g.addColorStop(0,"rgba(110,80,40,0)");g.addColorStop(1,"rgba(110,80,40,.25)");vx.fillStyle=g;vx.fillRect(0,0,RW,RH);
  const GL=[{x:560,y:640,dx:-640,dy:-520,s:.4,d:4.8},{x:600,y:650,dx:620,dy:-380,s:1.7,d:4.6},{x:540,y:660,dx:-560,dy:-120,s:3.1,d:4.6},{x:620,y:640,dx:600,dy:-560,s:4.6,d:4.6},{x:580,y:650,dx:-420,dy:-600,s:6,d:4}];
  const one=N===1,title=S(one?2:3),tag=S(1),btn=S(4)+"  →";
  return function draw(ctx,t){
    ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(paper,0,0);
    const k=RW/W,z=1+.02*Math.min(t,10)/10;ctx.setTransform(k*z,0,0,k*z,W/2*k*(1-z),H*.4*k*(1-z));
    // illustration
    const LY=270;const wipe=(img,p,y,alpha)=>{if(!img||p<=0)return;ctx.save();ctx.globalAlpha=alpha;ctx.beginPath();ctx.rect(0,y,W*p,900);ctx.clip();ctx.drawImage(img,0,y,W,900);ctx.restore()};
    wipe(back,eo(seg(t,.2,2.4)),LY,1);
    if(wave){ctx.save();ctx.globalAlpha=seg(t,.8,2);ctx.drawImage(wave,Math.sin(t*2*Math.PI/4.5)*22,LY,W,900);ctx.restore()}
    wipe(tower,eo(seg(t,1,3)),LY,1);
    // logo
    let p=eo(seg(t,.1,1));if(logo){ctx.save();ctx.globalAlpha=p;const lw=520,lh=lw*logo.height/logo.width;ctx.drawImage(logo,(W-lw)/2,92+(1-p)*24,lw,lh);ctx.restore()}
    ctx.textAlign="center";ctx.textBaseline="alphabetic";ctx.direction=RTLL()?"rtl":"ltr";
    // heading wipe
    p=seg(t,.7,2);if(p>0){ctx.save();ctx.beginPath();RTLL()?ctx.rect(W*(1-p),250,W*p,140):ctx.rect(0,250,W*p,140);ctx.clip();ctx.fillStyle=INK;ctx.font=titleFont(74);ctx.fillText(S(0),W/2,360);ctx.restore()}
    // tagline
    p=eo(seg(t,1.6,2.6));if(p>0){ctx.save();ctx.globalAlpha=p;ctx.fillStyle=BROWN;ctx.font=serif("italic",27);const L=wrap(ctx,tag,760);L.slice(0,3).forEach((l,i)=>ctx.fillText(l,W/2,420+i*36));ctx.restore()}
    // my favourites
    p=sm(seg(t,2.3,3.2));if(p>0){ctx.save();ctx.globalAlpha=p;const gr=ctx.createRadialGradient(W/2,1010,40,W/2,1010,470);gr.addColorStop(0,"rgba(239,228,207,.95)");gr.addColorStop(.7,"rgba(239,228,207,.85)");gr.addColorStop(1,"rgba(239,228,207,0)");ctx.fillStyle=gr;ctx.fillRect(60,965,W-120,90);
      ctx.fillStyle=NAVY;let fs=58;ctx.font=titleFont(fs);while(ctx.measureText(title).width>900&&fs>30){fs-=2;ctx.font=titleFont(fs)}ctx.fillText(title,W/2,1030+(1-p)*14);ctx.restore()}
    // gulls
    GL.forEach((g,i)=>{const q=cl((t-g.s)/g.d);if(q<=0||q>=1)return;const e=q*q,sc=.25+5.2*e,f=Math.sin(t*2*Math.PI*(2.2+i*.25)+i);
      const x=g.x+g.dx*e,y=g.y+g.dy*e+Math.sin(t*1.6+i)*6;ctx.save();ctx.globalAlpha=Math.min(cl(q*6),1-cl((q-.88)/.12))*.8;ctx.translate(x,y);ctx.scale(sc,sc);
      ctx.strokeStyle=BROWN;ctx.lineWidth=2.2/1;ctx.lineCap="round";ctx.lineJoin="round";ctx.beginPath();ctx.moveTo(-26,-2+12*f);ctx.quadraticCurveTo(-13,-9+7*f,0,0);ctx.quadraticCurveTo(13,-9+7*f,26,-2+12*f);ctx.stroke();ctx.restore()});
    // stamps
    const step=Math.min(.55,2.2/N);
    for(let i=0;i<N;i++){const a0=3+i*step,q=sm(seg(t,a0,a0+1.1));if(q<=0)continue;const P=pos[i];
      ctx.save();ctx.globalAlpha=q;ctx.translate(P.x+P.w/2,P.y+P.h/2+(1-q)*-40);ctx.rotate((P.r+(1-q)*3)*Math.PI/180);const s=1.04-.04*q;ctx.scale(s,s);
      ctx.shadowColor=`rgba(60,40,10,${.1+.18*q})`;ctx.shadowBlur=14+14*q;ctx.shadowOffsetY=6+10*q;ctx.drawImage(st[i],-P.w/2,-P.h/2,P.w,P.h);ctx.restore()}
    // postmark
    const m=sm(seg(t,5.5,6.2));if(m>0){ctx.save();ctx.globalAlpha=m*.8;ctx.translate(pm.x+115,pm.y+115);ctx.rotate(-14*Math.PI/180);const s=1.12-.12*m;ctx.scale(s,s);ctx.drawImage(pmC,-115,-115,280,230);
      const lp=sm(seg(t,5.8,6.6));ctx.beginPath();ctx.rect(85,-60,260*lp,140);ctx.clip();ctx.strokeStyle=RED;ctx.lineWidth=4;ctx.globalAlpha=m*.65;
      for(let r=0;r<4;r++){ctx.beginPath();const y0=-40+r*18;ctx.moveTo(100,y0);for(let j=0;j<4;j++){ctx.quadraticCurveTo(100+j*56+14,y0-12,100+j*56+28,y0);ctx.quadraticCurveTo(100+j*56+42,y0+12,100+j*56+56,y0)}ctx.stroke()}ctx.restore()}
    // footer
    p=sm(seg(t,6.4,7.3));if(p>0){ctx.save();ctx.globalAlpha=p;ctx.translate(0,(1-p)*30);ctx.font=serif("",30);const bw=Math.min(900,ctx.measureText(btn).width+88),bx=(W-bw)/2,by=1786;
      ctx.shadowColor="rgba(27,42,82,.3)";ctx.shadowBlur=18;ctx.shadowOffsetY=8;ctx.fillStyle=NAVY;ctx.beginPath();ctx.roundRect?ctx.roundRect(bx,by,bw,62,31):ctx.rect(bx,by,bw,62);ctx.fill();ctx.shadowColor="transparent";
      ctx.fillStyle="#f6efe0";ctx.textBaseline="middle";ctx.fillText(btn,W/2,by+32);ctx.fillStyle=BROWN;ctx.font=serif("",21);ctx.direction="ltr";ctx.fillText("Selmanipak Cad. No:9, Sultantepe · Üsküdar, İstanbul",W/2,by+92);ctx.restore()}
    ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(vg,0,0);
  }}
// ---------- ses ----------
async function audioGraph(ac){const dst=ac.createMediaStreamDestination();
  const names=["dalga-1","marti-4","marti-1","marti-3","marti-2"];const bufs={};
  await Promise.all(names.map(n=>fetch("sfx/"+n+".mp3").then(r=>r.arrayBuffer()).then(b=>new Promise((res,rej)=>ac.decodeAudioData(b,res,rej))).then(b=>bufs[n]=b).catch(()=>{})));
  return {dst,start(t0){const play=(n,at,g0,g1,dur,pan,off=0)=>{const b=bufs[n];if(!b)return;const s=ac.createBufferSource();s.buffer=b;const g=ac.createGain();
      g.gain.setValueAtTime(g0,t0+at);g.gain.linearRampToValueAtTime(g1,t0+at+Math.min(dur,b.duration));let node=g;
      if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan;g.connect(p);node=p}node.connect(dst);s.connect(g);s.start(t0+at,off,dur)};
    const dl=bufs["dalga-1"];if(dl){const s=ac.createBufferSource();s.buffer=dl;const g=ac.createGain();g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(.8,t0+1.2);g.gain.setValueAtTime(.8,t0+9);g.gain.linearRampToValueAtTime(0,t0+10.2);s.connect(g);g.connect(dst);s.start(t0)}
    play("marti-4",.3,.35,.35,4,0);play("marti-1",2,.2,.8,2.5,-.5);play("marti-3",3.5,.2,.9,3,.5);play("marti-2",5.1,.15,.7,2.2,-.45);play("marti-1",6.6,.25,.9,2.5,.5);play("marti-3",7.6,.25,1,2.4,-.5)}}}
// ---------- arayüz ----------
function css(){if($$("kartcss"))return;const s=document.createElement("style");s.id="kartcss";s.textContent=`
.kfab{position:fixed;bottom:calc(16px + env(safe-area-inset-bottom));inset-inline-start:16px;z-index:15;display:flex;align-items:center;gap:8px;height:52px;padding:0 18px;border:0;border-radius:26px;background:#be123c;color:#fff;font:600 15px system-ui,sans-serif;box-shadow:0 8px 22px rgba(190,18,60,.35);cursor:pointer}
body.hascart .kfab{bottom:calc(84px + env(safe-area-inset-bottom))}body.waiter .kfab{display:none!important}
.kov{position:fixed;inset:0;z-index:60;background:rgba(20,15,10,.6);display:flex;align-items:center;justify-content:center;padding:16px}
.kbox{position:relative;background:var(--bg,#fff);color:var(--ink,#222);border-radius:20px;padding:16px;width:min(92vw,380px);max-height:94vh;display:flex;flex-direction:column;align-items:center;gap:12px;box-shadow:0 20px 50px rgba(0,0,0,.35)}
.kbox canvas,.kbox video{width:100%;max-height:62vh;aspect-ratio:9/16;object-fit:contain;border-radius:12px;background:#efe4cf}
.kbox .kt{font:600 16px system-ui,sans-serif;text-align:center}.kbar{width:100%;height:6px;border-radius:3px;background:rgba(127,127,127,.25);overflow:hidden}.kbar i{display:block;height:100%;width:0;background:#be123c}
.kbtns{display:flex;gap:10px;width:100%}.kbtns button{flex:1;min-height:48px;border-radius:14px;border:0;font:600 16px system-ui,sans-serif;cursor:pointer}.kbtns .p{background:#1b2a52;color:#fff}.kbtns .s{background:rgba(127,127,127,.18);color:inherit}
.kx{position:absolute;top:6px;inset-inline-end:8px;width:36px;height:36px;border:0;background:none;font-size:24px;color:inherit;cursor:pointer}`;document.head.appendChild(s)}
function items(){const ids=[...LK].slice(-8);return ids.map(id=>BYID[id]).filter(Boolean).map(it=>{const tl=lang==="tr"?it.tr:(it.t&&it.t[LI[lang]-1])||it.tr;return{it,top:tl,bot:lang==="tr"?"":it.tr}})}
function fab(){css();let b=$$("kfab");const n=LK.size;if(!n){if(b)b.remove();return}
  if(!b){b=document.createElement("button");b.id="kfab";b.className="kfab";b.type="button";b.onclick=()=>window.kartOpen();document.body.appendChild(b)}
  b.innerHTML=`❤️ ${Math.min(n,99)} · <span>${esc(S(5))}</span>`}
window.kartFab=fab;
let busy=false;
window.kartOpen=async function(){if(busy)return;busy=true;css();ST.add("kartOpen");
  let ac=null;try{ac=new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}
  const ov=document.createElement("div");ov.className="kov";ov.innerHTML=`<div class="kbox"><button class="kx" aria-label="×">×</button><div class="kt">${esc(S(6))}</div><canvas width="${RW}" height="${RH}"></canvas><div class="kbar"><i></i></div><div class="kbtns" hidden><button class="s">${esc(S(8))}</button><button class="p">${esc(S(7))}</button></div></div>`;
  document.body.appendChild(ov);const cv=ov.querySelector("canvas"),ctx=cv.getContext("2d"),bar=ov.querySelector(".kbar i");let alive=true,rec=null;
  const close=()=>{alive=false;try{rec&&rec.state!=="inactive"&&rec.stop()}catch(e){}try{ac&&ac.close()}catch(e){}ov.remove();busy=false};ov.querySelector(".kx").onclick=close;
  const its=items();await Promise.all(its.map(async o=>{o.img=o.it.img?await load("img/"+o.it.loc):null}));
  const draw=await build(its);if(!alive)return;
  let file=null;const url=location.origin+location.pathname;
  const types=["video/mp4;codecs=avc1.42E01E,mp4a.40.2","video/mp4;codecs=avc1","video/mp4","video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"];
  const mt=window.MediaRecorder&&cv.captureStream?types.find(x=>{try{return MediaRecorder.isTypeSupported(x)}catch(e){return false}}):null;
  if(mt){try{const vs=cv.captureStream(30);let tracks=[...vs.getVideoTracks()];let au=null;
      if(ac){au=await audioGraph(ac);tracks=tracks.concat(au.dst.stream.getAudioTracks())}
      rec=new MediaRecorder(new MediaStream(tracks),{mimeType:mt,videoBitsPerSecond:4e6});const chunks=[];rec.ondataavailable=e=>e.data.size&&chunks.push(e.data);
      const done=new Promise(r=>rec.onstop=r);rec.start(250);const t0=performance.now();if(au)au.start(ac.currentTime+.05);
      await new Promise(res=>{(function fr(){if(!alive)return res();const t=(performance.now()-t0)/1000;draw(ctx,t);bar.style.width=Math.min(100,t/DUR*100)+"%";if(t<DUR)requestAnimationFrame(fr);else res()})()});
      if(!alive)return;rec.stop();await done;const ext=mt.includes("mp4")?"mp4":"webm";const blob=new Blob(chunks,{type:mt.split(";")[0]});
      if(blob.size>20000){file=new File([blob],"kanaat-kartpostal."+ext,{type:blob.type})}}catch(e){console.warn(e)}}
  if(!alive)return;
  if(!file||(file.type.includes("webm")&&!(navigator.canShare&&navigator.canShare({files:[file]})))){draw(ctx,10);const b=await new Promise(r=>cv.toBlob(r,"image/jpeg",.92));file=new File([b],"kanaat-kartpostal.jpg",{type:"image/jpeg"})}
  ST.add("kartMade");ov.querySelector(".kt").textContent=S(10);ov.querySelector(".kbar").remove();
  if(file.type.startsWith("video")){const v=document.createElement("video");v.src=URL.createObjectURL(file);v.muted=true;v.loop=true;v.playsInline=true;v.autoplay=true;cv.replaceWith(v);v.play().catch(()=>{})}
  const bt=ov.querySelector(".kbtns");bt.hidden=false;
  const save=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(file);a.download=file.name;document.body.appendChild(a);a.click();a.remove()};
  bt.querySelector(".s").onclick=()=>{ST.add("kartSave");save()};
  bt.querySelector(".p").onclick=async()=>{ST.add("kartShare");const data={files:[file],text:S(9)+" "+url};
    try{if(navigator.canShare&&navigator.canShare(data)){await navigator.share(data);return}}catch(e){if(e.name==="AbortError")return}
    try{if(navigator.share){await navigator.share({text:S(9)+" "+url});return}}catch(e){if(e.name==="AbortError")return}save()};
};
fab();
})();
