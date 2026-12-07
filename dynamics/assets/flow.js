/* ===== Continuous-time (flows) helpers for sessions 16–20 =====
   Depends on app.js (window.DS). Exposes window.FLOW. */
(function(){
"use strict";
(function(){ const st=document.createElement("style"); st.textContent=".readout.fa{font-family:\"Vazirmatn\",Tahoma,sans-serif;white-space:normal;font-size:.9em;line-height:1.9;unicode-bidi:normal;direction:rtl}.readout.fa .ltr{font-family:ui-monospace,Consolas,monospace;font-size:.95em}"; document.head.appendChild(st); })();
function rk4(F,z,dt,p){
  const k1=F(z[0],z[1],p), k2=F(z[0]+dt/2*k1[0],z[1]+dt/2*k1[1],p),
        k3=F(z[0]+dt/2*k2[0],z[1]+dt/2*k2[1],p), k4=F(z[0]+dt*k3[0],z[1]+dt*k3[1],p);
  return [z[0]+dt/6*(k1[0]+2*k2[0]+2*k3[0]+k4[0]), z[1]+dt/6*(k1[1]+2*k2[1]+2*k3[1]+k4[1])];
}
/* integrate; stops if leaves box of radius R */
function orbit(F,z0,T,dt,p,R){
  R=R||1e3; const n=Math.max(1,Math.round(Math.abs(T)/Math.abs(dt))); const pts=[z0.slice()]; let z=z0.slice();
  for(let i=0;i<n;i++){ z=rk4(F,z,dt,p); if(!isFinite(z[0])||!isFinite(z[1])||Math.abs(z[0])>R||Math.abs(z[1])>R) break; pts.push(z); }
  return pts;
}
function jac(F,x,y,p){ const e=1e-6, a=F(x+e,y,p), b=F(x-e,y,p), c=F(x,y+e,p), d=F(x,y-e,p);
  return [[(a[0]-b[0])/(2*e),(c[0]-d[0])/(2*e)],[(a[1]-b[1])/(2*e),(c[1]-d[1])/(2*e)]]; }
function eig2(J){ const tr=J[0][0]+J[1][1], det=J[0][0]*J[1][1]-J[0][1]*J[1][0], disc=tr*tr-4*det;
  if(disc>=0){ const s=Math.sqrt(disc); return {tr,det,disc,re:[(tr+s)/2,(tr-s)/2],im:[0,0]}; }
  const s=Math.sqrt(-disc)/2; return {tr,det,disc,re:[tr/2,tr/2],im:[s,-s]}; }
/* classification of a 2x2 linear system / equilibrium (Persian label + kind) */
function classify(J){
  const e=eig2(J), tol=1e-9; const {tr,det,disc}=e;
  if(Math.abs(det)<tol) return {e,kind:"deg",fa:"تباهیده (det = 0)"};
  if(det<0) return {e,kind:"saddle",fa:"زینی"};
  if(Math.abs(tr)<tol) return {e,kind:"center",fa:"مرکز (غیرهذلولوی)"};
  if(disc<-tol) return {e,kind: tr<0?"sink":"source", fa: tr<0?"کانون جاذب (مارپیچ پایدار)":"کانون دافع (مارپیچ ناپایدار)"};
  if(Math.abs(disc)<=tol) return {e,kind: tr<0?"sink":"source", fa: tr<0?"گره‌ی سره/تباهیده‌ی جاذب":"گره‌ی سره/تباهیده‌ی دافع"};
  return {e,kind: tr<0?"sink":"source", fa: tr<0?"گره‌ی جاذب":"گره‌ی دافع"};
}
/* Newton from a grid to find equilibria inside view */
function equilibria(F,v,p){
  const out=[]; const N=9;
  for(let i=0;i<=N;i++) for(let j=0;j<=N;j++){
    let x=v.xmin+(v.xmax-v.xmin)*i/N, y=v.ymin+(v.ymax-v.ymin)*j/N;
    for(let k=0;k<40;k++){ const f=F(x,y,p), J=jac(F,x,y,p), d=J[0][0]*J[1][1]-J[0][1]*J[1][0]; if(Math.abs(d)<1e-12) break;
      const dx=( J[1][1]*f[0]-J[0][1]*f[1])/d, dy=(-J[1][0]*f[0]+J[0][0]*f[1])/d; x-=dx; y-=dy; if(Math.abs(dx)+Math.abs(dy)<1e-12) break; }
    const f=F(x,y,p); if(!isFinite(x)||!isFinite(y)||Math.hypot(f[0],f[1])>1e-8) continue;
    if(x<v.xmin-1e-9||x>v.xmax+1e-9||y<v.ymin-1e-9||y>v.ymax+1e-9) continue;
    if(out.some(q=>Math.hypot(q[0]-x,q[1]-y)<1e-5)) continue; out.push([x,y]);
  }
  return out;
}
function colorOf(kind){ const css=window.DS.css; return kind==="sink"?css("--good"):kind==="source"?css("--bad"):kind==="saddle"?css("--warn"):css("--ink-3"); }
/* draw normalized arrows */
function field(P,F,p,n,col){
  const g=P.ctx,v=P.v; n=n||17; P.clip(); g.strokeStyle=col; g.fillStyle=col; g.lineWidth=1;
  const L=Math.min((P.w-P.pad.l-P.pad.r),(P.h-P.pad.t-P.pad.b))/n*0.42;
  for(let i=0;i<n;i++) for(let j=0;j<n;j++){
    const x=v.xmin+(v.xmax-v.xmin)*(i+0.5)/n, y=v.ymin+(v.ymax-v.ymin)*(j+0.5)/n, f=F(x,y,p);
    const X=P.X(x),Y=P.Y(y); let dx=f[0]/(v.xmax-v.xmin), dy=-f[1]/(v.ymax-v.ymin); const m=Math.hypot(dx,dy); if(!(m>1e-12)) { g.beginPath(); g.arc(X,Y,1.5,0,7); g.fill(); continue; }
    dx/=m; dy/=m; const x2=X+dx*L, y2=Y+dy*L;
    g.globalAlpha=0.55; g.beginPath(); g.moveTo(X-dx*L*0.2,Y-dy*L*0.2); g.lineTo(x2,y2); g.stroke();
    g.beginPath(); g.moveTo(x2,y2); g.lineTo(x2-dx*4-dy*2.6,y2-dy*4+dx*2.6); g.lineTo(x2-dx*4+dy*2.6,y2-dy*4-dx*2.6); g.closePath(); g.fill(); g.globalAlpha=1;
  }
  P.unclip();
}
function path(P,pts,col,w,alpha){ if(pts.length<2) return; const g=P.ctx; P.clip(); g.globalAlpha=alpha||1; g.strokeStyle=col; g.lineWidth=w||1.8; g.beginPath(); g.moveTo(P.X(pts[0][0]),P.Y(pts[0][1])); for(let i=1;i<pts.length;i++) g.lineTo(P.X(pts[i][0]),P.Y(pts[i][1])); g.stroke(); g.globalAlpha=1; P.unclip(); }
/* arrowhead in middle of a path */
function midArrow(P,pts,col){ if(pts.length<6) return; const i=Math.floor(pts.length*0.35), a=pts[i], b=pts[Math.min(pts.length-1,i+2)]; const X=P.X(b[0]),Y=P.Y(b[1]); let dx=X-P.X(a[0]),dy=Y-P.Y(a[1]); const m=Math.hypot(dx,dy); if(m<1e-6) return; dx/=m; dy/=m; const g=P.ctx; P.clip(); g.fillStyle=col; g.beginPath(); g.moveTo(X+dx*5,Y+dy*5); g.lineTo(X-dx*5-dy*4,Y-dy*5+dx*4); g.lineTo(X-dx*5+dy*4,Y-dy*5-dx*4); g.closePath(); g.fill(); P.unclip(); }

/* =====================================================================
   phasePortrait(el, presets, opts)
   presets: [{id,name,tex,F:(x,y,p)=>[u,v],params:[{k,min,max,step,val,label}],view,seeds:[[x,y],...],T}]
   ===================================================================== */
function phasePortrait(el,presets,opts){
  const DS=window.DS, h=DS.h, css=DS.css, fmt=DS.fmt; opts=opts||{};
  let cur=presets.find(q=>q.id===opts.start)||presets[0], p={}, seeds=[], showField=true, both=true, T=cur.T||20;
  const setPreset=(q)=>{ cur=q; p={}; (q.params||[]).forEach(r=>p[r.k]=r.val); seeds=(q.seeds||[]).map(s=>s.slice()); T=q.T||20; };
  setPreset(cur);
  el.innerHTML='<div class="wt">'+(opts.title||"تصویر فاز")+'</div><div class="wd">'+(opts.desc||"روی صفحه کلیک کن تا مدار آن نقطه (جلو و عقب در زمان) رسم شود. رنگ تعادل‌ها: سبز جاذب، قرمز دافع، نارنجی زینی، خاکستری غیرهذلولوی.")+'</div>'+
    '<div class="canvases one"><canvas class="ph"></canvas></div><div class="controls c1"></div><div class="controls c2"></div><div class="readout fa"></div>';
  const cv=el.querySelector(".ph"), c1=el.querySelector(".c1"), c2=el.querySelector(".c2"), ro=el.querySelector(".readout");
  const P=new DS.Plot(cv,cur.view);
  function buildCtl(){
    c1.innerHTML=""; c2.innerHTML="";
    if(presets.length>1){ const L=h("label",null,"دستگاه: "); L.appendChild(DS.select(presets.map(q=>[q.id,q.name]),cur.id,v=>{ setPreset(presets.find(q=>q.id===v)); P.v=Object.assign({},cur.view); buildCtl(); draw(); })); c1.appendChild(L); }
    (cur.params||[]).forEach(r=>{ c1.appendChild(DS.slider((r.label||r.k)+" =",r.min,r.max,r.step,p[r.k],v=>{p[r.k]=v; draw();})); });
    const ck=(lab,init,fn)=>{ const L=h("label"); L.innerHTML='<input type="checkbox"'+(init?" checked":"")+'> '+lab; L.querySelector("input").onchange=e=>fn(e.target.checked); return L; };
    c2.appendChild(ck("میدان برداری",showField,v=>{showField=v;draw();}));
    c2.appendChild(ck("زمان منفی هم",both,v=>{both=v;draw();}));
    c2.appendChild(DS.slider("طول زمان T =",2,80,1,T,v=>{T=v;draw();}));
    const bc=h("button",{class:"btn ghost",type:"button"},"پاک کردن مدارها"); bc.onclick=()=>{ seeds=[]; draw(); }; c2.appendChild(bc);
    const br=h("button",{class:"btn ghost",type:"button"},"مدارهای نمونه"); br.onclick=()=>{ seeds=(cur.seeds||[]).map(s=>s.slice()); draw(); }; c2.appendChild(br);
  }
  function draw(){
    P.resize(); P.clear(); P.axes({xl:"x",yl:"y"});
    const F=cur.F; if(showField) field(P,F,p,17,css("--ink-3"));
    const dt=0.01*(P.v.xmax-P.v.xmin)/4; const R=20*(P.v.xmax-P.v.xmin);
    seeds.forEach((s,i)=>{ const col=css(i%2?"--plot-c2":"--plot-c1");
      const fw=orbit(F,s,T,Math.min(0.02,dt),p,R); path(P,fw,col,1.9); midArrow(P,fw,col);
      if(both){ const bw=orbit(F,s,-T,-Math.min(0.02,dt),p,R); path(P,bw,col,1.2,0.45); }
      P.dot(s[0],s[1],3,col); });
    const eq=equilibria(F,P.v,p); let txt=[];
    eq.forEach(q=>{ const c=classify(jac(F,q[0],q[1],p)); P.dot(q[0],q[1],5.5,colorOf(c.kind),css("--paper"));
      const e=c.e; const lam=e.im[0]? fmt(e.re[0],3)+" ± "+fmt(Math.abs(e.im[0]),3)+"i" : fmt(e.re[0],3)+" , "+fmt(e.re[1],3);
      txt.push("<bdi class='ltr' dir='ltr'>("+fmt(q[0],3)+", "+fmt(q[1],3)+")</bdi>: "+c.fa+" · <bdi class='ltr' dir='ltr'>λ = "+lam+" ; tr = "+fmt(e.tr,3)+" ; det = "+fmt(e.det,3)+"</bdi>"); });
    ro.innerHTML=(cur.tex?"<div>$"+cur.tex+"$</div>":"")+(txt.length?"<b>تعادل‌ها در قاب:</b><br>"+txt.join("<br>"):"در این قاب تعادلی پیدا نشد.");
    if(opts.after){ const extra=opts.after(P,cur,p,css,seeds); if(extra) ro.innerHTML+=extra; }
    if(window.renderMathInElement) window.renderMathInElement(ro,{delimiters:[{left:"$",right:"$",display:false}],throwOnError:false});
  }
  cv.addEventListener("click",ev=>{ const r=cv.getBoundingClientRect(); seeds.push([P.invX(ev.clientX-r.left),P.invY(ev.clientY-r.top)]); if(seeds.length>14) seeds.shift(); draw(); });
  buildCtl(); DS.onResize(el,draw); draw();
  return {draw, get:()=>({cur,p,seeds})};
}
window.FLOW={rk4,orbit,jac,eig2,classify,equilibria,field,path,midArrow,phasePortrait,colorOf};
})();
