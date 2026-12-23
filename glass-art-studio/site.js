(()=>{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],R=document.body.dataset.r,PR=window.PR;
PR['bon-cadeau']=PR['bon-cadeau']||{n:'Bon cadeau, une matinée au chalumeau',p:85,i:'i/brut-018-03-420.webp',u:0};PR['bon-canne']=PR['bon-canne']||{n:'Bon cadeau, une matinée à la canne',p:120,i:'i/brut-018-03-420.webp',u:0};
const eur=n=>n.toLocaleString('fr-FR')+'\u00a0€',calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
let c={};try{c=JSON.parse(localStorage.gas||'{}')}catch(e){}
for(const k in c)if(!PR[k])delete c[k];
const som=()=>Object.keys(c).reduce((s,k)=>s+c[k]*PR[k].p,0),d=$('#panier');
const ligne=(k,ed)=>{const p=PR[k];return `<div class="li"><img src="${R}${p.i}" alt="" width="76" height="76"><b>${p.n}</b><span>${eur(p.p*c[k])}</span>${ed?`<span class="qq">${p.u?'Pièce unique':`<button data-q="-1" data-k="${k}" aria-label="Diminuer la quantité">−</button>${c[k]}<button data-q="1" data-k="${k}" aria-label="Augmenter la quantité">+</button>`}</span><button data-ote="${k}" aria-label="Retirer ${p.n}">Retirer</button>`:`<span>Quantité : ${c[k]}</span>`}</div>`};
function maj(){try{localStorage.gas=JSON.stringify(c)}catch(e){}const ks=Object.keys(c);$$('[data-nb]').forEach(n=>n.textContent=ks.reduce((s,k)=>s+c[k],0));
$('#lignes').innerHTML=ks.length?ks.map(k=>ligne(k,1)).join(''):`<p>Votre panier attend sa première pièce.</p><a class="bt" href="${R}boutique.html">Voir la boutique</a>`;
$('#total').innerHTML=ks.length?`<p><span>Total</span><span>${eur(som())}</span></p><a class="bt" href="${R}commander.html">Commander</a>`:'';
const r=$('#recap');if(r){const lm=$('#lmail');if(ks.length){const bon=ks.every(k=>k.startsWith('bon-'));$$('[name=liv]').forEach(i=>i.closest('label').hidden=('mail'in i.dataset)!==bon);if(bon)$('input',lm).checked=true}const l=+($('[name=liv]:checked')||{value:0}).value;r.innerHTML=ks.length?ks.map(k=>ligne(k)).join('')+`<p>Réception : ${l?eur(l):'offerte'}</p><p class="tot">Total <b>${eur(som()+l)}</b></p>`:`<p>Votre panier attend sa première pièce.</p><a class="bt" href="${R}boutique.html">Voir la boutique</a>`;$('#cmdf .bt').disabled=!ks.length}}
function ouvre(){if(d.open)return;d.showModal();history.pushState({pan:1},'')}
function ferme(){if(d.open){d.close();if(history.state&&history.state.pan)history.back()}}
addEventListener('popstate',()=>d.open&&d.close());d.addEventListener('cancel',e=>{e.preventDefault();ferme()});d.addEventListener('click',e=>{if(e.target===d)ferme()});
document.addEventListener('click',e=>{const t=e.target.closest('button,a');if(!t)return;const s=t.dataset;
if('panier'in s)ouvre();if('fermer'in s)ferme();
if(s.ajout){const q=$('#qte'),k=s.ajout,n=Math.min(12,Math.max(1,q?+q.value||1:1));c[k]=PR[k].u?1:Math.min(12,(c[k]||0)+n);maj();ouvre()}
if(s.q){const v=c[s.k]+ +s.q;if(v<1)delete c[s.k];else c[s.k]=Math.min(12,v);maj();($(`[data-q="${s.q}"][data-k="${s.k}"]`)||$('[data-fermer]')).focus()}if(s.ote){delete c[s.ote];maj();$('[data-fermer]').focus()}
if('fil'in s){$$('[data-fil]').forEach(b=>b.setAttribute('aria-pressed',b===t));$$('.fam[id]').forEach(f=>f.hidden=s.fil&&f.id!==s.fil)}});
$$('[name=liv]').forEach(i=>i.onchange=()=>{const a=$('.adr');a.hidden=!+i.value;$('textarea',a).required=!!+i.value;maj()});
const tri=$('#tri');if(tri){$$('.gr').forEach(g=>g._o=[...g.children]);tri.onchange=()=>$$('.gr').forEach(g=>g.append(...(tri.value?[...g._o].sort((a,b)=>(a.dataset.p-b.dataset.p)*tri.value):g._o)))}
$$('form[data-demo]').forEach(f=>f.onsubmit=e=>{e.preventDefault();$('.ok',f).textContent=f.dataset.demo;if(f.id==='cmdf'){c={};maj()}$('.ok',f).scrollIntoView({block:'center',behavior:calme?'auto':'smooth'})});
const nb=$('#nbp');if(nb){const se=$('#sess'),da=$('#date'),an=new Date();for(let i=1;i<4;i++)for(const x of [1,3]){const q=new Date(an.getFullYear(),an.getMonth()+i,8);q.setDate(8+(8-q.getDay())%7+x);se.add(new Option(q.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'})))}
const m=()=>{const v=+$('[name=tech]:checked').value,k=v===120;$('#ldate').hidden=da.disabled=k;$('#lsess').hidden=se.disabled=!k;$('#tst').textContent=eur(v*Math.max(1,Math.min(4,nb.value||1)))};nb.oninput=m;$$('[name=tech]').forEach(i=>i.onchange=m);const j=new Date(Date.now()+864e5);$('#date').min=j.toISOString().slice(0,10)}
const b=$('.barre'),a=$('.achat');if(b&&a)new IntersectionObserver(x=>b.classList.toggle('vu',!x[0].isIntersecting&&x[0].boundingClientRect.top<0)).observe(a);
const sc=$('.scene');if(sc){const v=$$('.ved');$('.tourne').onclick=()=>{const i=v.findIndex(x=>x.classList.contains('on'));v[i].classList.remove('on');v[(i+1)%v.length].classList.add('on')};
if(!calme)$('.hero').addEventListener('pointermove',e=>{sc.style.setProperty('--x',(e.clientX/innerWidth*2-1).toFixed(2));sc.style.setProperty('--y',(e.clientY/innerHeight*2-1).toFixed(2))},{passive:true});
const t=$('.temp');let f=0;const m=()=>{f=0;const h=Math.min(1,scrollY/((document.documentElement.scrollHeight-innerHeight)*.42));t.textContent=Math.round(28+1122*Math.pow(1-h,1.6)).toLocaleString('fr-FR')+'\u00a0°C'};m();addEventListener('scroll',()=>{f||(f=requestAnimationFrame(m))},{passive:true})}
const pc=$('#piece');if(pc){try{pc.value=sessionStorage.piece||pc.value}catch(e){}}
maj()})();
