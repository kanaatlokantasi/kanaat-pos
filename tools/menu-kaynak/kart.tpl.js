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
  const X0=60,X1=1020,Y0=975,Y1=1775,GAP=22,nr=ROWS.length,rh=(Y1-Y0-GAP*(nr-1))/nr;let rs=5;const rnd=()=>{rs=(rs*9301+49297)%233280;return rs/233280};
  const pos=[];ROWS.forEach((c,ri)=>{const w=Math.min((X1-X0-GAP*(c-1))/c,rh*1.2,N===1?600:480),h=Math.min(rh,w*1.12),rowW=w*c+GAP*(c-1),x=(X0+X1-rowW)/2;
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
  const f1=big?31:mid?24:20,f2=big?23:mid?18:16;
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
async function buildSepia(items){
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
    const LY=200;const wipe=(img,p,y,alpha)=>{if(!img||p<=0)return;ctx.save();ctx.globalAlpha=alpha;ctx.beginPath();ctx.rect(0,y,W*p,900);ctx.clip();ctx.drawImage(img,0,y,W,900);ctx.restore()};
    wipe(back,eo(seg(t,.2,2.4)),LY,1);
    if(wave){ctx.save();ctx.globalAlpha=seg(t,.8,2);ctx.drawImage(wave,Math.sin(t*2*Math.PI/4.5)*22,LY,W,900);ctx.restore()}
    wipe(tower,eo(seg(t,1,3)),LY,1);
    // logo
    let p=eo(seg(t,.1,1));if(logo){ctx.save();ctx.globalAlpha=p;const lw=400,lh=lw*logo.height/logo.width;ctx.drawImage(logo,(W-lw)/2,56+(1-p)*24,lw,lh);ctx.restore()}
    ctx.textAlign="center";ctx.textBaseline="alphabetic";ctx.direction=RTLL()?"rtl":"ltr";
    // heading wipe
    p=seg(t,.7,2);if(p>0){ctx.save();ctx.beginPath();RTLL()?ctx.rect(W*(1-p),215,W*p,120):ctx.rect(0,215,W*p,120);ctx.clip();ctx.fillStyle=INK;ctx.font=titleFont(74);ctx.fillText(S(0),W/2,300);ctx.restore()}
    // tagline
    p=eo(seg(t,1.6,2.6));if(p>0){ctx.save();ctx.globalAlpha=p;ctx.fillStyle=BROWN;ctx.font=serif("italic",26);const L=wrap(ctx,tag,780);L.slice(0,3).forEach((l,i)=>ctx.fillText(l,W/2,345+i*33));ctx.restore()}
    // my favourites
    p=sm(seg(t,2.3,3.2));if(p>0){ctx.save();ctx.globalAlpha=p;const gr=ctx.createRadialGradient(W/2,935,40,W/2,935,470);gr.addColorStop(0,"rgba(239,228,207,.95)");gr.addColorStop(.7,"rgba(239,228,207,.85)");gr.addColorStop(1,"rgba(239,228,207,0)");ctx.fillStyle=gr;ctx.fillRect(60,893,W-120,80);
      ctx.fillStyle=NAVY;let fs=58;ctx.font=titleFont(fs);while(ctx.measureText(title).width>900&&fs>30){fs-=2;ctx.font=titleFont(fs)}ctx.fillText(title,W/2,955+(1-p)*14);ctx.restore()}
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
    p=sm(seg(t,6.4,7.3));if(p>0){ctx.save();ctx.globalAlpha=p;ctx.translate(0,(1-p)*30);ctx.font=serif("",30);const bw=Math.min(900,ctx.measureText(btn).width+88),bx=(W-bw)/2,by=1796;
      ctx.shadowColor="rgba(27,42,82,.3)";ctx.shadowBlur=18;ctx.shadowOffsetY=8;ctx.fillStyle=NAVY;ctx.beginPath();ctx.roundRect?ctx.roundRect(bx,by,bw,62,31):ctx.rect(bx,by,bw,62);ctx.fill();ctx.shadowColor="transparent";
      ctx.fillStyle="#f6efe0";ctx.textBaseline="middle";ctx.fillText(btn,W/2,by+32);ctx.fillStyle=BROWN;ctx.font=serif("",21);ctx.direction="ltr";ctx.fillText("Selmanipak Cad. No:9, Sultantepe · Üsküdar, İstanbul",W/2,by+92);ctx.restore()}
    ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(vg,0,0);
  }}

// ---------- ortak ----------
function warmCrop(img,w,h,zoom){const k=2,c=off(Math.round(w*k),Math.round(h*k)),x=c.getContext("2d");
  if(!img){x.fillStyle="#ece3cf";x.fillRect(0,0,c.width,c.height);return c}
  const s=Math.max(w/img.width,h/img.height)*(zoom||1.12),dw=img.width*s,dh=img.height*s;x.drawImage(img,(w-dw)/2*k,(h-dh)/2*k,dw*k,dh*k);
  try{const d=x.getImageData(0,0,c.width,c.height),a=d.data;for(let i=0;i<a.length;i+=4){a[i+1]*=.98;a[i+2]*=.93}x.putImageData(d,0,0)}catch(e){}return c}
function gullsDraw(ctx,t,GL,col){GL.forEach((g,i)=>{const q=cl((t-g.s)/g.d);if(q<=0||q>=1)return;const e=q*q,sc=.25+(g.k||5.2)*e,f=Math.sin(t*2*Math.PI*(2.2+i*.25)+i);
  ctx.save();ctx.globalAlpha=Math.min(cl(q*6),1-cl((q-.88)/.12))*.8;ctx.translate(g.x+g.dx*e,g.y+g.dy*e+Math.sin(t*1.6+i)*6);ctx.scale(sc,sc);
  ctx.strokeStyle=col;ctx.lineWidth=2.2;ctx.lineCap="round";ctx.lineJoin="round";ctx.beginPath();ctx.moveTo(-26,-2+12*f);ctx.quadraticCurveTo(-13,-9+7*f,0,0);ctx.quadraticCurveTo(13,-9+7*f,26,-2+12*f);ctx.stroke();ctx.restore()})}
function fitFont(ctx,txt,maxW,px,mk,min){let s=px;ctx.font=mk(s);while(ctx.measureText(txt).width>maxW&&s>(min||14)){s-=1;ctx.font=mk(s)}return s}
function pill(ctx,x,y,w,h){ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,h/2);else ctx.rect(x,y,w,h)}
function todayStr(){const now=new Date();try{return new Intl.DateTimeFormat("tr-TR",{timeZone:"Europe/Istanbul",day:"2-digit",month:"2-digit",year:"numeric"}).format(now)}catch(e){return now.toLocaleDateString()}}
function noisePaper(c1,c2){const p=off(RW,RH),x=p.getContext("2d"),g=x.createRadialGradient(RW/2,RH*.42,RW*.1,RW/2,RH*.45,RH*.8);g.addColorStop(0,c1);g.addColorStop(1,c2);x.fillStyle=g;x.fillRect(0,0,RW,RH);
  const d=x.getImageData(0,0,RW,RH),a=d.data;for(let i=0;i<a.length;i+=4){const v=(Math.random()-.5)*16;a[i]+=v;a[i+1]+=v*.9;a[i+2]+=v*.7}x.putImageData(d,0,0);return p}
// ---------- Uçak postası ----------
async function buildAir(items){const title0=()=>S(items.length===1?2:3);
  await fonts();const [back,logo,stamp]=await Promise.all([svgImg(SVG_BACK),load("img/logo-lacivert.png"),load("img/kart-stamp.png")]);
  const N=items.length,NV="#1f2f5c",RD="#b8322a",pmC=postmark(todayStr());
  const paper=noisePaper("#f1e6cf","#e0cdaa");
  // fotoğraflar
  const cols=N<=4?1:2,rows=Math.ceil(N/cols),CX0=62,CX1=1018,G=20;
  const titleLines=(()=>{const c=off(10,10).getContext("2d");c.font=titleFont(70);return Math.min(2,wrap(c,title0(),860).length)})();
  const LYT=440+74*(titleLines-1)+28,R0=LYT+34,R1=1560,colW=(CX1-CX0-G*(cols-1))/cols,rowH=(R1-R0-G*(rows-1))/rows;
  const pw=Math.min(colW*(cols>1?.46:.5),rowH*1.3),ph=Math.min(rowH,pw*1.05);
  const ph_=items.map((it,i)=>{const c=i%cols,r=Math.floor(i/cols);const x=CX0+c*(colW+G),y=R0+r*(rowH+G);return{x,y:y+(rowH-ph)/2,w:pw,h:ph,tx:x+pw+16,tw:colW-pw-16,r:[-1.5,1.2,-.8,1,1.4,-1.2,.8,-1][i],cv:warmCrop(it.img,pw-20,ph-20)}});
  if(N===1){const s=Math.min(700,R1-R0-170),P=ph_[0];Object.assign(P,{w:s,h:s,x:(W-s)/2,y:R0+10,tx:CX0,tw:CX1-CX0,ty:R0+10+s+80,r:-1.2,cv:warmCrop(items[0].img,s-20,s-20)})}
  const one=N===1,title=S(one?2:3),wish=S(11),btn=S(4)+" →";
  const GL=[{x:760,y:1560,dx:-560,dy:-900,s:4.8,d:4.4,k:4.2},{x:820,y:1550,dx:300,dy:-1000,s:5.8,d:4,k:4.2},{x:700,y:1570,dx:-260,dy:-700,s:7,d:3,k:4.2}];
  return function draw(ctx,t){
    const k=RW/W;ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(paper,0,0);const z=1+.015*Math.min(t,10)/10;ctx.setTransform(k*z,0,0,k*z,W/2*k*(1-z),H*.45*k*(1-z));
    if(back){ctx.save();ctx.globalAlpha=.3;ctx.beginPath();ctx.rect(470,1545,600,95);ctx.clip();ctx.drawImage(back,470,1495,600,500);ctx.restore()}
    // çizgili kenar
    ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);ctx.rect(34,34,W-68,H-68);ctx.clip("evenodd");ctx.globalAlpha=.85;ctx.translate(-H,0);
    for(let s=0;s<W+2*H;s+=132){ctx.fillStyle=RD;ctx.beginPath();ctx.moveTo(s,0);ctx.lineTo(s+46,0);ctx.lineTo(s+46-H,H);ctx.lineTo(s-H,H);ctx.fill();ctx.fillStyle="#2b4a8e";ctx.beginPath();ctx.moveTo(s+66,0);ctx.lineTo(s+112,0);ctx.lineTo(s+112-H,H);ctx.lineTo(s+66-H,H);ctx.fill()}ctx.restore();
    ctx.direction="ltr";ctx.textAlign="left";ctx.textBaseline="alphabetic";
    const TY="Par avion · Airmail",n=Math.floor(seg(t,.3,1.6)*TY.length);ctx.fillStyle=NV;ctx.font='32px "Courier New", Courier, monospace';ctx.fillText(TY.slice(0,n),88,100);
    const u=sm(seg(t,1.4,1.9));if(u>0){ctx.fillRect(88,112,346*u,2)}
    // wish
    let p=seg(t,1.4,2.6);if(p>0){ctx.save();ctx.translate(60,230);ctx.rotate(-8*Math.PI/180);ctx.beginPath();ctx.rect(-20,-90,640*p,140);ctx.clip();ctx.fillStyle=NV;const fs=fitFont(ctx,wish,560,66,titleFont,30);ctx.fillText(wish,0,0);ctx.fillRect(90,24,Math.min(560,ctx.measureText(wish).width)*.6,3);ctx.restore()}
    // pul
    let q=sm(seg(t,2,2.9));if(q>0&&stamp){ctx.save();ctx.globalAlpha=q;ctx.translate(782+(1-q)*30,58-(1-q)*30);ctx.rotate((1-q)*4*Math.PI/180);ctx.shadowColor="rgba(60,40,10,.22)";ctx.shadowBlur=12;ctx.shadowOffsetY=6;ctx.drawImage(stamp,0,0,245,315);ctx.restore()}
    q=sm(seg(t,3,3.5));if(q>0){ctx.save();ctx.globalAlpha=q*.85;ctx.translate(702,282);ctx.rotate(-8*Math.PI/180);const s=1.1-.1*q;ctx.scale(s,s);ctx.drawImage(pmC,-115,-115,280,230);ctx.restore()}
    // başlık
    ctx.textAlign="center";ctx.direction=RTLL()?"rtl":"ltr";
    p=seg(t,3.3,4.6);if(p>0){ctx.save();ctx.beginPath();RTLL()?ctx.rect(990-880*p,360,880*p,200):ctx.rect(100,360,880*p,200);ctx.clip();ctx.fillStyle=NV;ctx.font=titleFont(70);
      wrap(ctx,title,860).slice(0,2).forEach((l,i)=>{fitFont(ctx,l,880,70,titleFont,30);ctx.fillText(l,W/2,440+i*74)});ctx.restore()}
    q=sm(seg(t,4.4,5));if(q>0){ctx.fillStyle=NV;ctx.fillRect(W/2-300*q,LYT,600*q,3)}
    // yemekler: fotoğraf + yanında adı
    for(let i=0;i<N;i++){const a0=4.6+i*Math.min(.55,2.6/N),P=ph_[i],it=items[i];
      let q=sm(seg(t,a0,a0+.9));if(q>0){ctx.save();ctx.globalAlpha=q;ctx.translate(P.x+P.w/2,P.y+P.h/2-(1-q)*30);ctx.rotate((P.r+(1-q)*2)*Math.PI/180);ctx.shadowColor="rgba(60,40,10,.28)";ctx.shadowBlur=18;ctx.shadowOffsetY=9;
        ctx.fillStyle="#fbf9f3";ctx.fillRect(-P.w/2,-P.h/2,P.w,P.h);ctx.shadowColor="transparent";ctx.drawImage(P.cv,-P.w/2+10,-P.h/2+10,P.w-20,P.h-20);ctx.restore()}
      q=sm(seg(t,a0+.5,a0+1.1));if(q<=0)continue;
      ctx.save();ctx.globalAlpha=q;ctx.translate((1-q)*(RTLL()?-14:14),0);const cx=P.tx+P.tw/2,cy=P.ty||P.y+P.h/2;let F1=Math.min(40,Math.max(18,P.h*.2)),F2=Math.min(28,Math.max(15,P.h*.14)),Ls,tot;const TH=P.ty?150:Math.max(P.h,rowH*.95);
      for(;;){ctx.font=serif("700",F1);Ls=clampLines(ctx,wrap(ctx,it.top,P.tw-8),3,P.tw-8);tot=Ls.length*F1*1.15+(it.bot?F2*1.35:0);if(tot<=TH*.92||F1<=15)break;F1-=1;F2=Math.max(13,F2-.6)}
      ctx.textAlign="center";ctx.fillStyle=RD;let y=cy-tot/2+F1*.9;Ls.forEach(l=>{ctx.fillText(l,cx,y);y+=F1*1.15});
      if(it.bot){ctx.fillStyle=NV;ctx.direction="ltr";fitFont(ctx,it.bot,P.tw-6,F2,s=>serif("italic",s),11);ctx.fillText(it.bot,cx,y-F1*.15+F2*.35);ctx.direction=RTLL()?"rtl":"ltr"}
      ctx.restore()}
    gullsDraw(ctx,t,GL,"#3a3a48");
    // alt
    q=sm(seg(t,7,7.8));if(q>0){ctx.save();ctx.globalAlpha=q;ctx.translate(0,(1-q)*20);if(logo){const lw=340;ctx.drawImage(logo,128,1646,lw,lw*logo.height/logo.width)}
      ctx.fillStyle=NV;ctx.globalAlpha=q*.5;ctx.fillRect(540,1660,1.5,140);ctx.globalAlpha=q;ctx.direction=RTLL()?"rtl":"ltr";
      const fs=fitFont(ctx,btn,360,29,s=>serif("italic",s),18);ctx.shadowColor="rgba(31,47,92,.3)";ctx.shadowBlur=16;ctx.shadowOffsetY=8;ctx.fillStyle=NV;pill(ctx,585,1698,400,62);ctx.fill();ctx.shadowColor="transparent";
      ctx.fillStyle="#f6efe0";ctx.textBaseline="middle";ctx.fillText(btn,785,1730);ctx.textBaseline="alphabetic";ctx.direction="ltr";ctx.fillStyle=NV;ctx.font=serif("",28);ctx.fillText("Selmanipak Cad. No:9, Sultantepe · Üsküdar, İstanbul",W/2,1858);
      ctx.globalAlpha=q*.5;ctx.fillRect(190,1828,700,1.5);ctx.fillRect(190,1878,700,1.5);ctx.restore()}
    ctx.setTransform(1,0,0,1,0,0);
  }}
// ---------- Greetings ----------
async function buildGreet(items){
  await fonts();const [logo,tower]=await Promise.all([load("img/logo-lacivert.png"),load("img/kart-tower.png")]);
  const N=items.length,NV="#1b2c5e",GOLD="#b8924e",pmC=postmark(todayStr());
  const paper=noisePaper("#f4ecdd","#d8c19c");
  const cols=N<=2?N:N<=4?2:N<=6?3:4,rows=Math.ceil(N/cols),X0=40,X1=1040,Y0=868,Y1=1735,G=16;
  const fw=(X1-X0-G*(cols-1))/cols,fh=Math.min((Y1-Y0-G*(rows-1))/rows,fw*(N===1?.85:1.05));
  const oy=Y0+(Y1-Y0-(fh*rows+G*(rows-1)))/2;
  const fr=await Promise.all(items.map(async(it,i)=>{const r=Math.floor(i/cols),inRow=Math.min(cols,N-r*cols),ox=X0+(X1-X0-(fw*inRow+G*(inRow-1)))/2,c=i-r*cols;
    const x=ox+c*(fw+G),y=oy+r*(fh+G);const k=2,cv=off(Math.round(fw*k),Math.round(fh*k)),g=cv.getContext("2d");g.scale(k,k);
    g.fillStyle="#f5ecd9";g.fillRect(0,0,fw,fh);g.globalCompositeOperation="destination-out";for(let j=-10;j<fw+10;j+=20){g.beginPath();g.arc(j+10,0,7,0,7);g.arc(j+10,fh,7,0,7);g.fill()}for(let j=-10;j<fh+10;j+=20){g.beginPath();g.arc(0,j+10,7,0,7);g.arc(fw,j+10,7,0,7);g.fill()}g.globalCompositeOperation="source-over";
    g.fillStyle="#f8f1e2";g.fillRect(12,12,fw-24,fh-24);g.strokeStyle=GOLD;g.lineWidth=2;g.strokeRect(13,13,fw-26,fh-26);g.lineWidth=1;g.strokeRect(19,19,fw-38,fh-38);
    const f1=Math.max(19,Math.min(40,fw*.088)),f2=Math.max(15,Math.min(26,fw*.058));g.font=serif("700",f1);const L=clampLines(g,wrap(g,it.top,fw-60),fw>300?2:3,fw-60);
    const capH=12+L.length*f1*1.15+(it.bot?f2*1.35:0)+8,phh=fh-38-capH;
    g.drawImage(warmCrop(it.img,fw-52,phh),26,26,fw-52,phh);
    // köşe süsleri
    const orn=(x,y,sx,sy)=>{g.save();g.translate(x,y);g.scale(sx,sy);g.strokeStyle=GOLD;g.lineWidth=1.8;g.beginPath();g.moveTo(0,0);g.lineTo(14,14);g.moveTo(0,0);g.lineTo(12,0);g.moveTo(0,0);g.lineTo(0,12);g.stroke();g.strokeStyle="#a33a2c";g.lineWidth=2;g.beginPath();g.moveTo(5,10);g.lineTo(10,5);g.stroke();g.restore()};
    orn(22,22,1,1);orn(fw-22,22,-1,1);orn(22,fh-22,1,-1);orn(fw-22,fh-22,-1,-1);
    g.textAlign="center";g.textBaseline="top";g.fillStyle=NV;g.direction=RTLL()?"rtl":"ltr";let yy=26+phh+10;g.font=serif("700",f1);L.forEach(l=>{g.fillText(l,fw/2,yy);yy+=f1*1.15});
    if(it.bot){g.direction="ltr";g.font=serif("italic",f2);g.fillStyle="#5a4a30";g.fillText(it.bot,fw/2,yy+2)}
    return{x,y,w:fw,h:fh,cv}}));
  const head=S(0),tag=S(1),one=N===1,btn=S(4)+" →";
  const GL=[{x:880,y:430,dx:-700,dy:-300,s:3.4,d:4.4,k:4.4},{x:930,y:450,dx:420,dy:-380,s:4.6,d:4.2,k:4.4},{x:860,y:470,dx:-520,dy:220,s:5.8,d:3.8,k:4.4},{x:900,y:440,dx:380,dy:120,s:6.9,d:3,k:4.4}];
  return function draw(ctx,t){
    const k=RW/W;ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(paper,0,0);const z=1+.015*Math.min(t,10)/10;ctx.setTransform(k*z,0,0,k*z,W/2*k*(1-z),H*.45*k*(1-z));
    // başlık (el yazısı, en çok 3 satır)
    ctx.direction=RTLL()?"rtl":"ltr";ctx.textAlign=RTLL()?"right":"left";ctx.fillStyle=NV;ctx.font=titleFont(130);let hl=wrap(ctx,head,620);let hs=130;while(hl.length>3&&hs>60){hs-=8;ctx.font=titleFont(hs);hl=wrap(ctx,head,620)}
    hl.forEach((l,i)=>{const a=.2+i*.7,p=seg(t,a,a+.9);if(p<=0)return;ctx.save();ctx.beginPath();const lx=RTLL()?680:40;RTLL()?ctx.rect(680-660*p,20+i*hs*1.05,660*p,hs*1.3):ctx.rect(40,20+i*hs*1.05,660*p,hs*1.3);ctx.clip();ctx.font=titleFont(hs);const fs=fitFont(ctx,l,650,hs,titleFont,40);ctx.fillText(l,lx,20+hs+i*hs*1.05);ctx.restore()});
    // kule
    let q=sm(seg(t,1.8,3.2));if(q>0&&tower){ctx.save();ctx.globalAlpha=q;ctx.drawImage(tower,715,330+(1-q)*24,330,470);ctx.restore()}
    q=sm(seg(t,2.4,3.2));if(q>0){ctx.save();ctx.globalAlpha=q;ctx.textAlign="center";ctx.fillStyle=NV;ctx.font=serif("",29);wrap(ctx,tag,395).slice(0,5).forEach((l,i)=>ctx.fillText(l,252,500+i*38+(1-q)*10));ctx.restore()}
    // logo
    q=seg(t,3,4.1);if(q>0&&logo){ctx.save();ctx.beginPath();ctx.rect(262,686,572*q,260);ctx.clip();ctx.drawImage(logo,262,686,572,572*logo.height/logo.width);ctx.restore()}
    q=sm(seg(t,3.7,4.2));if(q>0){ctx.save();ctx.globalAlpha=q*.85;ctx.translate(890,150);ctx.rotate(-6*Math.PI/180);const s=(1.08-.08*q)*1.1;ctx.scale(s,s);ctx.drawImage(pmC,-115,-115,280,230);ctx.restore()}
    for(let i=0;i<N;i++){const a0=4.3+i*Math.min(.55,2.2/N),q=sm(seg(t,a0,a0+.9));if(q<=0)continue;const F=fr[i];ctx.save();ctx.globalAlpha=q;ctx.translate(F.x+F.w/2,F.y+F.h/2-(1-q)*34);ctx.rotate((1-q)*(i%2?2:-2)*Math.PI/180);
      ctx.shadowColor="rgba(70,45,15,.22)";ctx.shadowBlur=22;ctx.shadowOffsetY=10;ctx.drawImage(F.cv,-F.w/2,-F.h/2,F.w,F.h);ctx.restore()}
    gullsDraw(ctx,t,GL,"#3c3c46");
    q=sm(seg(t,6.9,7.7));if(q>0){ctx.save();ctx.globalAlpha=q;ctx.translate(0,(1-q)*18);ctx.direction="ltr";ctx.textAlign="left";ctx.fillStyle=NV;ctx.font=serif("700",31);ctx.fillText("Selmanipak Cad. No:9",133,1797);ctx.fillText("Üsküdar, İstanbul",133,1837);
      ctx.beginPath();ctx.arc(100,1787,11,Math.PI,0);ctx.lineTo(100,1815);ctx.closePath();ctx.lineWidth=3;ctx.strokeStyle=NV;ctx.stroke();ctx.beginPath();ctx.arc(100,1787,4,0,7);ctx.fill();
      ctx.globalAlpha=q*.5;ctx.fillRect(75,1758,425,1.5);ctx.fillRect(75,1858,425,1.5);ctx.fillRect(530,1760,1.5,118);ctx.globalAlpha=q;
      ctx.textAlign="center";ctx.direction=RTLL()?"rtl":"ltr";fitFont(ctx,btn,390,29,s=>serif("italic",s),18);ctx.shadowColor="rgba(27,44,94,.3)";ctx.shadowBlur=16;ctx.shadowOffsetY=8;ctx.fillStyle=NV;pill(ctx,575,1778,430,64);ctx.fill();ctx.shadowColor="transparent";
      ctx.fillStyle="#f6efe0";ctx.textBaseline="middle";ctx.fillText(btn,790,1811);ctx.restore()}
    ctx.setTransform(1,0,0,1,0,0);const vg=ctx.createRadialGradient(RW/2,RH*.45,RW*.5,RW/2,RH*.45,RH*.78);vg.addColorStop(0,"rgba(140,100,50,0)");vg.addColorStop(1,"rgba(140,100,50,.3)");ctx.fillStyle=vg;ctx.fillRect(0,0,RW,RH);
  }}
const DESIGNS=[{id:"sepya",build:buildSepia,sfx:"sepya"},{id:"ucak",build:buildAir,sfx:"ucak"},{id:"greet",build:buildGreet,sfx:"greet"}];window.__kartD=DESIGNS;window.__kartItems=()=>items();
// ---------- ses ----------
async function audioGraph(ac,kind,N){const dst=ac.createMediaStreamDestination();
  const names=["dalga-1","dalga-2","marti-4","marti-1","marti-3","marti-2","daktilo-1","damga-1","kagit-1"];const bufs={};
  await Promise.all(names.map(n=>fetch("sfx/"+n+".mp3").then(r=>r.arrayBuffer()).then(b=>new Promise((res,rej)=>ac.decodeAudioData(b,res,rej))).then(b=>bufs[n]=b).catch(()=>{})));
  return {dst,start(t0){const play=(n,at,g0,g1,dur,pan)=>{const b=bufs[n];if(!b)return;const s=ac.createBufferSource();s.buffer=b;const g=ac.createGain();const d=Math.min(dur,b.duration);
      g.gain.setValueAtTime(g0,t0+at);g.gain.linearRampToValueAtTime(g1,t0+at+d*.85);g.gain.linearRampToValueAtTime(0,t0+at+d);let node=g;
      if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan;g.connect(p);node=p}node.connect(dst);s.connect(g);s.start(t0+at,0,d)};
    const bed=n=>{const dl=bufs[n];if(!dl)return;const s=ac.createBufferSource();s.buffer=dl;const g=ac.createGain();g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(kind==="ucak"?.4:.8,t0+1.4);g.gain.setValueAtTime(kind==="ucak"?.4:.8,t0+9);g.gain.linearRampToValueAtTime(0,t0+10.2);s.connect(g);g.connect(dst);s.start(t0)};
    const step=Math.min(.55,2.2/N);
    if(kind==="sepya"){bed("dalga-1");play("marti-4",.3,.35,.35,4,0);play("marti-1",2,.2,.8,2.5,-.5);play("marti-3",3.5,.2,.9,3,.5);play("marti-2",5.1,.15,.7,2.2,-.45);play("marti-1",6.6,.25,.9,2.5,.5);play("marti-3",7.6,.25,1,2.4,-.5)}
    else if(kind==="ucak"){bed("dalga-2");play("daktilo-1",.3,.8,.8,1.45,0);play("damga-1",3,.9,.9,1,.2);for(let i=0;i<N;i++)play("kagit-1",3.65+i*step,.5,.5,1,-.4);
      play("marti-1",6.3,.12,.55,2.5,-.5);play("marti-3",7.4,.12,.6,3,.5);play("marti-1",8.35,.15,.6,1.6,-.5)}
    else{bed("dalga-1");play("marti-4",1.5,.22,.22,3.5,0);play("damga-1",3.7,.9,.9,1,.3);for(let i=0;i<N;i++)play("kagit-1",4.35+i*step,.5,.5,1,0);
      play("marti-1",5.3,.12,.55,2.5,-.5);play("marti-3",6.6,.12,.6,3,.5);play("marti-2",7.9,.15,.55,2,-.45)}}}}
// ---------- arayüz ----------
function css(){if($$("kartcss"))return;const s=document.createElement("style");s.id="kartcss";s.textContent=`
.kfab{position:fixed;bottom:calc(16px + env(safe-area-inset-bottom));inset-inline-start:16px;z-index:15;display:flex;align-items:center;gap:8px;height:52px;padding:0 18px;border:0;border-radius:26px;background:#be123c;color:#fff;font:600 15px system-ui,sans-serif;box-shadow:0 8px 22px rgba(190,18,60,.35);cursor:pointer}
body.hascart .kfab{bottom:calc(84px + env(safe-area-inset-bottom))}body.waiter .kfab{display:none!important}
.kov{position:fixed;inset:0;z-index:60;background:rgba(20,15,10,.6);display:flex;align-items:center;justify-content:center;padding:16px}
.kbox{position:relative;background:var(--bg,#fff);color:var(--ink,#222);border-radius:20px;padding:16px;width:min(92vw,380px);max-height:94vh;display:flex;flex-direction:column;align-items:center;gap:12px;box-shadow:0 20px 50px rgba(0,0,0,.35)}
.kbox canvas,.kbox video{width:100%;max-height:62vh;aspect-ratio:9/16;object-fit:contain;border-radius:12px;background:#efe4cf}
.kbox .kt{font:600 16px system-ui,sans-serif;text-align:center}.kbar{width:100%;height:6px;border-radius:3px;background:rgba(127,127,127,.25);overflow:hidden}.kbar i{display:block;height:100%;width:0;background:#be123c}
.kbtns{display:flex;gap:10px;width:100%}.kbtns button{flex:1;min-height:48px;border-radius:14px;border:0;font:600 16px system-ui,sans-serif;cursor:pointer}.kbtns .p{background:#1b2a52;color:#fff}.kbtns .s{background:rgba(127,127,127,.18);color:inherit}
.kch{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:100%}.kch button{padding:0;border:3px solid transparent;border-radius:12px;background:none;cursor:pointer;opacity:.55;transition:opacity .3s}.kch.ready button{opacity:1}.kch button.on{border-color:#be123c}.kch canvas{width:100%;height:auto;aspect-ratio:9/16;display:block;border-radius:9px;background:#efe4cf}.kbox{width:min(94vw,420px)!important}
.kclr{border:0;background:none;color:inherit;opacity:.7;font:500 14.5px system-ui,sans-serif;text-decoration:underline;padding:6px 10px;min-height:40px;cursor:pointer}.kclr:disabled{text-decoration:none;opacity:.9}
.kx{position:absolute;top:6px;inset-inline-end:8px;width:36px;height:36px;border:0;background:none;font-size:24px;color:inherit;cursor:pointer}`;document.head.appendChild(s)}
function items(){const ids=[...LK].slice(-8);return ids.map(id=>BYID[id]).filter(Boolean).map(it=>{const tl=lang==="tr"?it.tr:(it.t&&it.t[LI[lang]-1])||it.tr;return{it,top:tl,bot:lang==="tr"?"":it.tr}})}
function fab(){css();let b=$$("kfab");const n=LK.size;if(!n){if(b)b.remove();return}
  if(!b){b=document.createElement("button");b.id="kfab";b.className="kfab";b.type="button";b.onclick=()=>window.kartOpen();document.body.appendChild(b)}
  b.innerHTML=`❤️ ${Math.min(n,99)} · <span>${esc(S(5))}</span>`}
window.kartFab=fab;
function clearFav(btn){LK.clear();try{likeSave()}catch(e){}try{likeMark()}catch(e){}ST.add("kartClear");fab();if(btn){btn.textContent="✓ "+S(14);btn.disabled=true}}
let busy=false;
window.kartOpen=async function(){if(busy)return;busy=true;css();ST.add("kartOpen");
  const ov=document.createElement("div");ov.className="kov";ov.innerHTML=`<div class="kbox"><button class="kx" aria-label="×">×</button><div class="kt">${esc(S(12))}</div><div class="kch"></div><button type="button" class="kclr">🗑 ${esc(S(13))}</button></div>`;
  document.body.appendChild(ov);let alive=true,rec=null,ac=null;
  const close=()=>{alive=false;try{rec&&rec.state!=="inactive"&&rec.stop()}catch(e){}try{ac&&ac.close()}catch(e){}ov.remove();busy=false};ov.querySelector(".kx").onclick=close;
  ov.querySelector(".kclr").onclick=e=>{clearFav();close()};const ch=ov.querySelector(".kch");ch.innerHTML=DESIGNS.map((d,i)=>`<button type="button" data-i="${i}"${i?"":' class="on"'}><canvas width="240" height="427"></canvas></button>`).join("");
  const its=items();await Promise.all(its.map(async o=>{o.img=o.it.img?await load("img/"+o.it.loc):null}));if(!alive)return;
  const draws=[];const big=off(RW,RH),bx=big.getContext("2d");
  for(let i=0;i<DESIGNS.length;i++){try{draws[i]=await DESIGNS[i].build(its)}catch(e){console.warn(e);draws[i]=null}if(!alive)return;
    const c=ch.querySelectorAll("canvas")[i];if(draws[i]){draws[i](bx,10);c.getContext("2d").drawImage(big,0,0,240,427)}else c.parentNode.disabled=true}
  ch.classList.add("ready");
  ch.onclick=e=>{const b=e.target.closest("button[data-i]");if(!b||b.disabled)return;const i=+b.dataset.i;ch.onclick=null;
    try{ac=new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(_){}ST.add("kartD_"+DESIGNS[i].id);make(i)};
  async function make(di){const draw=draws[di];
    const box=ov.querySelector(".kbox");box.querySelector(".kt").textContent=S(6);ch.remove();const oc=box.querySelector(".kclr");if(oc)oc.remove();
    const cvw=document.createElement("canvas");cvw.width=RW;cvw.height=RH;box.appendChild(cvw);
    box.insertAdjacentHTML("beforeend",`<div class="kbar"><i></i></div><div class="kbtns" hidden><button class="s">${esc(S(8))}</button><button class="p">${esc(S(7))}</button></div>`);
    const cv=cvw,ctx=cv.getContext("2d"),bar=box.querySelector(".kbar i");
  let file=null;const url=location.origin+location.pathname;
  const types=["video/mp4;codecs=avc1.42E01E,mp4a.40.2","video/mp4;codecs=avc1","video/mp4","video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"];
  const mt=window.MediaRecorder&&cv.captureStream?types.find(x=>{try{return MediaRecorder.isTypeSupported(x)}catch(e){return false}}):null;
  if(mt){try{const vs=cv.captureStream(30);let tracks=[...vs.getVideoTracks()];let au=null;
      if(ac){au=await audioGraph(ac,DESIGNS[di].sfx,its.length);tracks=tracks.concat(au.dst.stream.getAudioTracks())}
      rec=new MediaRecorder(new MediaStream(tracks),{mimeType:mt,videoBitsPerSecond:4e6});const chunks=[];rec.ondataavailable=e=>e.data.size&&chunks.push(e.data);
      const done=new Promise(r=>rec.onstop=r);
      const cov=off(RW,RH),cx=cov.getContext("2d");draw(cx,10);const CV=.5,FD=.35,PRE=CV+FD;
      rec.start(250);const t0=performance.now();if(au)au.start(ac.currentTime+PRE+.05);
      await new Promise(res=>{(function fr(){if(!alive)return res();const T=(performance.now()-t0)/1000;
        if(T<CV){ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(cov,0,0)}else{draw(ctx,Math.max(0,T-PRE));if(T<PRE){ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1-(T-CV)/FD;ctx.drawImage(cov,0,0);ctx.globalAlpha=1}}
        bar.style.width=Math.min(100,T/(DUR+PRE)*100)+"%";if(T<DUR+PRE)requestAnimationFrame(fr);else res()})()});
      if(!alive)return;rec.stop();await done;const ext=mt.includes("mp4")?"mp4":"webm";const blob=new Blob(chunks,{type:mt.split(";")[0]});
      if(blob.size>20000){file=new File([blob],"kanaat-kartpostal."+ext,{type:blob.type})}}catch(e){console.warn(e)}}
  if(!alive)return;
  if(!file||(file.type.includes("webm")&&!(navigator.canShare&&navigator.canShare({files:[file]})))){draw(ctx,10);const b=await new Promise(r=>cv.toBlob(r,"image/jpeg",.92));file=new File([b],"kanaat-kartpostal.jpg",{type:"image/jpeg"})}
  ST.add("kartMade");box.querySelector(".kt").textContent=S(10);box.querySelector(".kbar").remove();
  if(file.type.startsWith("video")){const v=document.createElement("video");v.src=URL.createObjectURL(file);v.muted=true;v.loop=true;v.playsInline=true;v.autoplay=true;cv.replaceWith(v);v.play().catch(()=>{})}
  const bt=box.querySelector(".kbtns");bt.hidden=false;const cb=document.createElement("button");cb.type="button";cb.className="kclr";cb.textContent="🗑 "+S(13);cb.onclick=()=>clearFav(cb);bt.after(cb);
  const save=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(file);a.download=file.name;document.body.appendChild(a);a.click();a.remove()};
  bt.querySelector(".s").onclick=()=>{ST.add("kartSave");save()};
  bt.querySelector(".p").onclick=async()=>{ST.add("kartShare");const data={files:[file],text:S(9)+" "+url};
    try{if(navigator.canShare&&navigator.canShare(data)){await navigator.share(data);return}}catch(e){if(e.name==="AbortError")return}
    try{if(navigator.share){await navigator.share({text:S(9)+" "+url});return}}catch(e){if(e.name==="AbortError")return}save()};
  }
};
fab();
})();
