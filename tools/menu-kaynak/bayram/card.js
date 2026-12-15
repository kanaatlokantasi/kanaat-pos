const BAYCSS=`#bay{position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;background:rgba(20,16,10,.45);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);opacity:0;transition:opacity .5s}
#bay.on{opacity:1}#bay canvas{position:absolute;inset:0;pointer-events:none}
.bcard{position:relative;box-sizing:border-box;width:min(86vw,350px);background:#fbf7ef;border-radius:26px;padding:30px 24px 20px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,.28);overflow:hidden;transform:translateY(18px) scale(.96);transition:transform .6s cubic-bezier(.2,.9,.3,1.2)}
#bay.on .bcard{transform:none}
.bcard::before{content:"";position:absolute;left:0;right:0;top:0;height:7px;box-shadow:inset 0 -1px 0 rgba(0,0,0,.08);background:linear-gradient(90deg,var(--c1) 0 33.3%,var(--c2) 33.3% 66.6%,var(--c3) 66.6%)}
.bcard::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at 50% 0,color-mix(in srgb,var(--c1) 14%,transparent),transparent 60%)}
.bfl{position:relative;width:132px;height:99px;margin:6px auto 18px;border-radius:12px;overflow:hidden;box-shadow:0 8px 22px rgba(0,0,0,.18),0 0 0 1px rgba(0,0,0,.06);animation:bwave 3.2s ease-in-out infinite;transform-origin:0 50%}
.bfl img{width:100%;height:100%;object-fit:cover;display:block}
.bfl::after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,transparent 30%,rgba(255,255,255,.35) 45%,transparent 60%);background-size:250% 100%;animation:bshine 3.2s ease-in-out infinite}
.bfl.ic{display:flex;align-items:center;justify-content:center;font-size:58px;background:linear-gradient(135deg,var(--c1),var(--c2));box-shadow:0 8px 22px rgba(0,0,0,.15)}
@keyframes bwave{0%,100%{transform:perspective(400px) rotateY(0)}50%{transform:perspective(400px) rotateY(-9deg) skewY(-1deg)}}
@keyframes bshine{0%{background-position:120% 0}60%,100%{background-position:-60% 0}}
.bgr{font-family:var(--serif,Georgia,serif);font-size:25px;line-height:1.2;font-weight:700;color:#1f2a24;margin:0 0 10px}
.bnm{font-size:15.5px;line-height:1.35;color:#3d463f;font-weight:600}
.bdt{font-size:12.5px;color:#8a8577;margin-top:6px;letter-spacing:.02em}
.bor{margin:16px 0 14px;display:flex;justify-content:center;gap:8px}.bor i{width:6px;height:6px;border-radius:50%;background:var(--c1);box-shadow:0 0 0 1px rgba(0,0,0,.12)}.bor i:nth-child(2){background:var(--c2);width:24px;border-radius:3px}.bor i:nth-child(3){background:var(--c3)}
.bft{display:flex;justify-content:center}.bft img{height:42px;opacity:.9}
.bx{position:absolute;top:10px;right:12px;width:32px;height:32px;border:0;border-radius:50%;background:rgba(0,0,0,.06);font-size:20px;line-height:32px;color:#555;z-index:2}
[dir=rtl] .bx{right:auto;left:12px}
@media (prefers-reduced-motion:reduce){.bfl,.bfl::after{animation:none}}`;
function bayCard(h,lg,date){
  const el=document.createElement('div');el.className='bcard';el.setAttribute('dir',["ar","fa","prs","he"].includes(lg)?"rtl":"ltr");
  const [c1,c2,c3]=[h.p[0],h.p[1]||h.p[0],h.p[2]||h.p[0]];el.style.cssText=`--c1:${c1};--c2:${c2};--c3:${c3}`;
  const fl=h.f?`<div class="bfl"><img src="img/flags/${h.f}.svg" alt=""></div>`:`<div class="bfl ic">${h.c==='*ZH'?'🧧':h.n.prs==='نوروز'?'🌷':'✨'}</div>`;
  const loc=lg==="prs"?"fa-AF":lg==="fil"?"fil-PH":lg;let dt="";
  try{if(Intl.DateTimeFormat.supportedLocalesOf([loc]).length)dt=new Intl.DateTimeFormat(loc,{day:"numeric",month:"long",year:"numeric"}).format(date)}catch(_){}
  if(!dt||/M\d/.test(dt))dt=String(date.getDate()).padStart(2,"0")+"."+String(date.getMonth()+1).padStart(2,"0")+"."+date.getFullYear();
  el.innerHTML=`<button class="bx" aria-label="×">×</button>${fl}<div class="bgr">${h.g[lg]||BAYG[lg]}</div><div class="bnm">${h.n[lg]}</div><div class="bdt">${dt}</div><div class="bor"><i></i><i></i><i></i></div><div class="bft"><img src="img/logo-lacivert.png" alt="Kanaat Lokantası"></div>`;
  return el}
function bayConfetti(cv,pal){const x=cv.getContext("2d"),W=cv.width=innerWidth*devicePixelRatio,H=cv.height=innerHeight*devicePixelRatio;
  const P=Array.from({length:110},()=>({x:Math.random()*W,y:-Math.random()*H*.6,w:(6+Math.random()*7)*devicePixelRatio,h:(3+Math.random()*4)*devicePixelRatio,vy:(1.6+Math.random()*2.2)*devicePixelRatio,vx:(Math.random()-.5)*1.2*devicePixelRatio,r:Math.random()*6,vr:(Math.random()-.5)*.2,c:pal[Math.floor(Math.random()*pal.length)]}));
  const t0=performance.now();(function f(t){const k=(t-t0)/1000;x.clearRect(0,0,W,H);x.globalAlpha=k<4?1:Math.max(0,1-(k-4));
  for(const p of P){p.x+=p.vx+Math.sin(k*2+p.r)*.6;p.y+=p.vy;p.r+=p.vr;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.w/2,-p.h/2,p.w,p.h);x.restore()}
  if(k<5&&cv.isConnected)requestAnimationFrame(f)})(t0)}
function bayShow(h,lg,date){if(!document.getElementById("baycss")){const s=document.createElement("style");s.id="baycss";s.textContent=BAYCSS;document.head.appendChild(s)}
  const o=document.createElement("div");o.id="bay";const cv=document.createElement("canvas");o.appendChild(cv);const c=bayCard(h,lg,date);o.appendChild(c);document.body.appendChild(o);
  const close=()=>{if(!o.isConnected)return;o.classList.remove("on");setTimeout(()=>o.remove(),500)};o.close=close;o.onclick=e=>{if(e.target===o||e.target.classList.contains("bx"))close()};
  requestAnimationFrame(()=>o.classList.add("on"));if(!matchMedia("(prefers-reduced-motion:reduce)").matches)bayConfetti(cv,h.p.concat(["#ffffff"]));return o}

function bayCountry(lg){const want=lg==="zh-TW"?"zh":lg;
  for(const t of (navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||""])){const p=t.split(/[-_]/),b=p[0].toLowerCase();
    const ok=b===want||(want==="fil"&&b==="tl")||(want==="prs"&&(b==="fa"||b==="prs"||b==="ps"));if(!ok)continue;
    const r=p.slice(1).find(x=>/^[A-Za-z]{2}$/.test(x));if(r)return r.toUpperCase()}
  return BAYHOME[lg]||null}
function bayThx(y){const d=new Date(Date.UTC(y,10,1));const first=(4-d.getUTCDay()+7)%7+1;return y+"-11-"+String(first+21).padStart(2,"0")}
function bayToday(today,lg){const cc=bayCountry(lg);if(!cc&&!lg.startsWith("zh"))return null;
  if(lg==="tr"&&cc==="TR")return null; // şimdilik Türkçe + Türkiye bölgeli telefonlara bayram kartı gösterilmiyor
const md=today.slice(5),thx=bayThx(+today.slice(0,4));
  return BAYRAM.find(h=>h.n[lg]&&(h.c===cc||(h.c==="*ZH"&&lg.startsWith("zh")))&&h.d.some(k=>k===md||k===today||(k==="THX"&&today===thx)))||null}
function bayFind(q){const m=/^([A-Z*]{2,3})-(.+)$/.exec(q);if(!m)return null;return BAYRAM.find(h=>h.c===m[1]&&h.d.includes(m[2]))||null}
