/* جبر · موتور مشترک صفحه‌ها */
(function(){
const FA='۰۱۲۳۴۵۶۷۸۹';window.fa=n=>String(n).replace(/\d/g,d=>FA[d]);
/*SESSIONS*/window.SESSIONS=[[1, "عمل دوتایی، نیم‌گروه، تکوار و وارون"], [2, "تعریف گروه و نمونه‌های مهم آن"], [3, "توان در گروه، کواترنیون، گروه جایگشت‌ها، محک‌های گروه بودن و زیرگروه"], [4, "محک‌های زیرگروه، اشتراک و اجتماع، و ضرب HK"], [5, "مرکز، مرکزساز و زیرگروه تولیدشده"], [6, "حاصل‌ضرب مستقیم خارجی و مرتبه‌ی عضو"], [7, "همریختی‌ها: هسته، تصویر و ویژگی‌های پایه"], [8, "یکریختی گروه‌ها و قضیه‌ی اساسی گروه‌های دوری"], [9, "هم‌دسته‌ها و قضیه‌ی لاگرانژ"], [10, "شاخص، قضیه‌ی پوانکاره و زیرگروه‌های نرمال"], [11, "گروه خارج‌قسمتی، نرمال‌ساز و کلاس تزویج"], [12, "معادله‌ی رده‌ای، p-گروه‌ها، زیرگروه جابه‌جاگر و قضیه‌ی اول یک‌ریختی"], [13, "قضیه‌های دوم و سوم یکریختی، خودریختی‌ها و قضیه‌ی کوشی"], [14, "قضیه‌ی کوشی، قضیه‌ی تناظر، قضیه‌ی N/C و گروه‌های متقارن"], [15, "جلسه‌ی لغوشده (کلاس تشکیل نشد)"], [16, "جایگشت‌ها، دورها، گروه‌های مرتبه‌ی ۶ و قضیه‌ی کیلی"], [17, "تجزیه‌ی دوری، تزویج در Sₙ و گروه‌های دووجهی"], [18, "مرکز Dₙ، زوجیت جایگشت‌ها و گروه متناوب Aₙ"], [19, "گروه متناوب Aₙ، گروه‌های ساده و ضرب مستقیم داخلی"], [20, "ضرب مستقیم داخلی و قضیه‌ی اساسی گروه‌های آبلی متناهی‌مولد"]];/*END*/
window.BOOK=[[1,'گروه چیست؟'],[2,'مثال‌های مهم گروه'],[3,'خاصیت‌های مقدماتی گروه'],[4,'زیرگروه‌ها'],[5,'گروه‌های دوری'],[6,'شاخص و قضیه‌ی لاگرانژ'],[7,'گروه‌های خارج‌قسمتی'],[8,'همریختی‌ها'],[9,'حاصل‌ضرب مستقیم']];
function render(root){ if(window.renderMathInElement) renderMathInElement(root||document.body,{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}],throwOnError:false,ignoredTags:['script','noscript','style','textarea','pre','code']}); }
window.ALG={render,
 // Cayley table: els = labels array, op(i,j)->index ; opts.e = identity index
 cayley(el,els,op,opts={}){
  const n=els.length;let h='<div class="tablewrap"><table class="cayley"><tr><th>'+(opts.sym||'∗')+'</th>'+els.map(x=>'<th>'+x+'</th>').join('')+'</tr>';
  for(let i=0;i<n;i++){h+='<tr><th>'+els[i]+'</th>';for(let j=0;j<n;j++){const k=op(i,j);h+=`<td data-i="${i}" data-j="${j}" class="${k===opts.e?'e':''}">${els[k]}</td>`;}h+='</tr>';}
  h+='</table></div>';el.innerHTML=h;
  const tds=[...el.querySelectorAll('td')];
  el.querySelector('table').addEventListener('mouseover',ev=>{const t=ev.target.closest('td');tds.forEach(d=>d.classList.remove('hl','hit'));if(!t)return;tds.forEach(d=>{if(d.dataset.i===t.dataset.i||d.dataset.j===t.dataset.j)d.classList.add('hl')});t.classList.add('hit');if(opts.onHover)opts.onHover(+t.dataset.i,+t.dataset.j);});
  el.querySelector('table').addEventListener('mouseleave',()=>tds.forEach(d=>d.classList.remove('hl','hit')));
 },
 // clock picture of Z_n ; highlight: set of residues ; arrows: list of [a,b]
 clock(el,n,opts={}){
  const R=90,c=120,W=240;const hl=new Set(opts.highlight||[]);let s=`<svg viewBox="0 0 ${W} ${W}" width="${opts.size||240}" role="img">`;
  s+=`<circle cx="${c}" cy="${c}" r="${R}" fill="none" stroke="var(--line)" stroke-width="2"/>`;
  const P=k=>{const a=-Math.PI/2+2*Math.PI*k/n;return[c+R*Math.cos(a),c+R*Math.sin(a)]};
  (opts.arrows||[]).forEach(([a,b])=>{const[x1,y1]=P(a),[x2,y2]=P(b);s+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--teal)" stroke-width="2" marker-end="url(#ar${n})" opacity=".8"/>`});
  s+=`<defs><marker id="ar${n}" viewBox="0 0 10 10" refX="16" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" fill="var(--teal)"/></marker></defs>`;
  for(let k=0;k<n;k++){const[x,y]=P(k);s+=`<circle cx="${x}" cy="${y}" r="13" fill="${hl.has(k)?'var(--accent)':'var(--paper)'}" stroke="var(--accent)" stroke-width="2"/><text x="${x}" y="${y+5}" text-anchor="middle" font-size="13" fill="${hl.has(k)?'#fff':'var(--ink)'}">${opts.labels?opts.labels[k]:k}</text>`}
  el.innerHTML=s+'</svg>';
 },
 // regular polygon (for dihedral groups); labels on vertices, rot = rotation steps, flip = bool
 polygon(el,n,opts={}){
  const R=80,c=110;let s=`<svg viewBox="0 0 220 220" width="${opts.size||220}">`;const P=k=>{const a=-Math.PI/2+2*Math.PI*k/n;return[c+R*Math.cos(a),c+R*Math.sin(a)]};
  s+='<polygon points="'+[...Array(n).keys()].map(k=>P(k).join(',')).join(' ')+'" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2"/>';
  if(opts.axis!=null){const[x1,y1]=P(opts.axis);s+=`<line x1="${x1}" y1="${y1}" x2="${2*c-x1}" y2="${2*c-y1}" stroke="var(--rose)" stroke-dasharray="5 4" stroke-width="2"/>`}
  const lab=opts.labels||[...Array(n).keys()].map(k=>k+1);
  for(let k=0;k<n;k++){const[x,y]=P(k);s+=`<circle cx="${x}" cy="${y}" r="13" fill="var(--paper)" stroke="var(--accent)" stroke-width="2"/><text x="${x}" y="${y+5}" text-anchor="middle" font-size="13" fill="var(--ink)">${lab[k]}</text>`}
  el.innerHTML=s+'</svg>';
 },
 gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a},
 mod(a,n){return((a%n)+n)%n}
};
document.addEventListener('DOMContentLoaded',()=>{
 const sn=+document.body.dataset.session||0;
 // progress bar
 const pb=document.createElement('div');pb.className='progress-bar';pb.innerHTML='<div></div>';document.body.prepend(pb);
 addEventListener('scroll',()=>{const h=document.documentElement;pb.firstChild.style.width=(100*h.scrollTop/Math.max(1,h.scrollHeight-h.clientHeight))+'%'},{passive:true});
 // toc
 const toc=document.querySelector('nav.toc');if(toc)document.querySelectorAll('main>section[id]>h2').forEach(h=>{const a=document.createElement('a');a.href='#'+h.parentNode.id;a.textContent=h.textContent.replace(/^\s*[۰-۹\d]+\s*/,'').trim();toc.appendChild(a)});
 // steppers: .steps.stepper reveals one step per click
 document.querySelectorAll('.steps.stepper').forEach(st=>{const steps=[...st.children].filter(x=>x.classList.contains('step'));steps.forEach((s,i)=>{if(i)s.classList.add('hidden')});if(steps.length<2)return;const b=document.createElement('button');b.className='next-step';b.textContent='گام بعد ←';b.onclick=()=>{const h=steps.find(s=>s.classList.contains('hidden'));if(h)h.classList.remove('hidden');if(!steps.some(s=>s.classList.contains('hidden')))b.remove()};const all=document.createElement('button');all.className='btn ghost';all.textContent='همه‌ی گام‌ها';all.onclick=()=>{steps.forEach(s=>s.classList.remove('hidden'));b.remove();all.remove()};st.after(b,all)});
 // header / footer nav
 if(sn){const S=window.SESSIONS;const top=document.createElement('div');top.className='topbar';top.innerHTML=`<a href="index.html">🏠 فهرست جلسه‌ها</a><span>جلسه‌ی ${fa(sn)} از ${fa(S.length)}</span>`;document.querySelector('main').prepend(top);
  const f=document.createElement('div');f.className='navfoot';const pv=S[sn-2],nx=S[sn];f.innerHTML=(pv?`<a href="session-${String(pv[0]).padStart(2,'0')}.html">→ جلسه‌ی ${fa(pv[0])}: ${pv[1]}</a>`:'<span></span>')+(nx?`<a href="session-${String(nx[0]).padStart(2,'0')}.html">جلسه‌ی ${fa(nx[0])}: ${nx[1]} ←</a>`:'<span></span>');
  const d=document.createElement('div');d.className='done-toggle';const k='alg-done-'+sn;const b=document.createElement('button');b.className='btn';const up=()=>b.textContent=localStorage.getItem(k)?'✓ این جلسه را خوانده‌ام':'این جلسه را تمام کردم';up();b.onclick=()=>{localStorage.getItem(k)?localStorage.removeItem(k):localStorage.setItem(k,'1');up()};d.appendChild(b);
  document.querySelector('main').append(d,f);}
 document.querySelectorAll('.sess[data-n]').forEach(a=>{if(localStorage.getItem('alg-done-'+a.dataset.n)){const c=document.createElement('span');c.className='chk';c.textContent='✓';a.appendChild(c)}});
 const bk=+document.body.dataset.book||0;
 if(bk){const B=window.BOOK;const top=document.createElement('div');top.className='topbar';top.innerHTML=`<a href="../index.html">🏠 فهرست درس</a><span>درس‌نامه‌ی کتاب · فصل ${fa(bk)} از ${fa(B.length)}</span>`;document.querySelector('main').prepend(top);const f=document.createElement('div');f.className='navfoot';const pv=B[bk-2],nx=B[bk];f.innerHTML=(pv?`<a href="chapter-0${pv[0]}.html">→ فصل ${fa(pv[0])}: ${pv[1]}</a>`:'<span></span>')+(nx?`<a href="chapter-0${nx[0]}.html">فصل ${fa(nx[0])}: ${nx[1]} ←</a>`:'<span></span>');document.querySelector('main').append(f);}
 if(window.PAGE_INIT)try{window.PAGE_INIT()}catch(e){console.error(e)}
 render();
});
})();
