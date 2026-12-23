(()=>{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],R=document.body.dataset.r,PR=window.PR;
PR['bon-cadeau']=PR['bon-cadeau']||{n:'Bon cadeau, une matinée au chalumeau',p:85,i:'i/brut-018-03-420.webp',u:0};PR['bon-canne']=PR['bon-canne']||{n:'Bon cadeau, une matinée à la canne',p:120,i:'i/brut-018-03-420.webp',u:0};
const eur=n=>n.toLocaleString('fr-FR')+'\u00a0€',calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
let c={};try{c=JSON.parse(localStorage.gas||'{}')}catch(e){}
for(const k in c)if(!PR[k])delete c[k];
const som=()=>Object.keys(c).reduce((s,k)=>s+c[k]*PR[k].p,0),d=$('#panier');
let bon={};try{bon=JSON.parse(localStorage.gasbon||'{}')}catch(e){}
const sur=t=>(t||'').replace(/[&<>"]/g,x=>'&#'+x.charCodeAt()+';'),mot=k=>k.startsWith('bon-')&&(bon.pour||bon.de)?`<small>${bon.pour?'Pour '+sur(bon.pour):''}${bon.pour&&bon.de?', de':bon.de?'De':''}${bon.de?' la part de '+sur(bon.de):''}</small>`:'';
const ligne=(k,ed)=>{const p=PR[k];return `<div class="li"><img src="${R}${p.i}" alt="" width="76" height="76"><b>${p.n}${mot(k)}</b><span>${eur(p.p*c[k])}</span>${ed?`<span class="qq">${p.u?'Pièce unique':`<button data-q="-1" data-k="${k}" aria-label="Diminuer la quantité">−</button>${c[k]}<button data-q="1" data-k="${k}" aria-label="Augmenter la quantité">+</button>`}</span><button data-ote="${k}" aria-label="Retirer ${p.n}">Retirer</button>`:`<span>Quantité : ${c[k]}</span>`}</div>`};
function maj(){try{localStorage.gas=JSON.stringify(c)}catch(e){}const ks=Object.keys(c);$$('[data-nb]').forEach(n=>n.textContent=ks.reduce((s,k)=>s+c[k],0));
$('#lignes').innerHTML=ks.length?ks.map(k=>ligne(k,1)).join(''):`<p>Votre panier attend sa première pièce.</p><a class="bt" href="${R}boutique.html">Voir la boutique</a>`;
$('#total').innerHTML=ks.length?`<p><span>Total</span><span>${eur(som())}</span></p><a class="bt" href="${R}commander.html">Commander</a>`:'';
const r=$('#recap');if(r){const lm=$('#lmail');if(ks.length){const bon=ks.every(k=>k.startsWith('bon-'));$$('[name=liv]').forEach(i=>i.closest('label').hidden=('mail'in i.dataset)!==bon);if(bon)$('input',lm).checked=true}const lc=$('[name=liv]:checked'),l=+(lc||{value:0}).value,mo=!!lc&&'monde'in lc.dataset;r.innerHTML=ks.length?ks.map(k=>ligne(k)).join('')+`<p>Réception : ${mo?'tarif envoyé par mail':l?eur(l):'offerte'}</p><p class="tot">Total <b>${eur(som()+l)}</b></p>`:`<p>Votre panier attend sa première pièce.</p><a class="bt" href="${R}boutique.html">Voir la boutique</a>`;const bp=$('#cmdf .bt');bp.disabled=!ks.length;bp.textContent=mo?"Demander mon tarif d'envoi":ks.length?'Payer '+eur(som()+l):'Payer ma commande';$('.rass span').hidden=mo}}
function ouvre(){if(d.open)return;d.showModal();history.pushState({pan:1},'')}
function ferme(){if(d.open){d.close();if(history.state&&history.state.pan)history.back()}}
addEventListener('popstate',()=>d.open&&d.close());d.addEventListener('cancel',e=>{e.preventDefault();ferme()});d.addEventListener('click',e=>{if(e.target===d)ferme()});
document.addEventListener('click',e=>{const t=e.target.closest('button,a');if(!t)return;const s=t.dataset;
if('panier'in s)ouvre();if('fermer'in s)ferme();
if(s.ajout){const q=$('#qte'),k=s.ajout,n=Math.min(12,Math.max(1,q?+q.value||1:1));c[k]=PR[k].u?1:Math.min(12,(c[k]||0)+n);maj();ouvre()}
if(s.q){const v=c[s.k]+ +s.q;if(v<1)delete c[s.k];else c[s.k]=Math.min(12,v);maj();($(`[data-q="${s.q}"][data-k="${s.k}"]`)||$('[data-fermer]')).focus()}if(s.ote){delete c[s.ote];maj();$('[data-fermer]').focus()}
if('fil'in s){$$('[data-fil]').forEach(b=>b.setAttribute('aria-pressed',b===t));range(s.fil)}});
$$('[name=liv]').forEach(i=>i.onchange=()=>{const a=$('.adr'),w=!!+i.value||'monde'in i.dataset;a.hidden=!w;$('textarea',a).required=w;maj()});
const tri=$('#tri'),fa=$$('.fam[id]').filter(f=>f.id!=='toutes');let choix='';
function range(f=choix){choix=f;if(!tri)return;const une=tri.value||f==='cadeau',to=$('#toutes'),g=$('.gr',to);fa.forEach(x=>{const o=$('.gr',x);o._o=o._o||[...o.children];o.append(...o._o);x.hidden=!!une||!!f&&x.id!==f});to.hidden=!une;
if(une){const l=fa.filter(x=>!f||f==='cadeau'||x.id===f).flatMap(x=>$('.gr',x)._o).filter(t=>f!=='cadeau'||t.dataset.p<=60);if(tri.value)l.sort((a,b)=>(a.dataset.p-b.dataset.p)*tri.value);g.append(...l);$('h2',to).textContent=f==='cadeau'?"Idées cadeaux jusqu'à 60\u00a0€":f?$('#'+f+' h2').textContent:'Toutes les pièces'}}
if(tri)tri.onchange=()=>range();
$$('form[data-demo]').forEach(f=>f.onsubmit=e=>{e.preventDefault();const lo=$('[data-monde]',f);$('.ok',f).textContent=lo&&lo.checked?f.dataset.demoMonde:f.dataset.demo;if(f.id==='cmdf'){c={};maj()}$('.ok',f).scrollIntoView({block:'center',behavior:calme?'auto':'smooth'})});
const nb=$('#nbp');if(nb){const se=$('#sess'),da=$('#date'),an=new Date();for(let i=1;i<4;i++)for(const x of [1,3]){const q=new Date(an.getFullYear(),an.getMonth()+i,8);q.setDate(8+(8-q.getDay())%7+x);se.add(new Option(q.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'})))}
const m=()=>{const v=+$('[name=tech]:checked').value,k=v===120;$('#ldate').hidden=da.disabled=k;$('#lsess').hidden=se.disabled=!k;$('#tst').textContent=eur(v*Math.max(1,Math.min(4,nb.value||1)))};nb.oninput=m;$$('[name=tech]').forEach(i=>i.onchange=m);const j=new Date(Date.now()+864e5);$('#date').min=j.toISOString().slice(0,10)}
const b=$('.barre'),a=$('.achat .bt');if(b&&a)new IntersectionObserver(x=>b.classList.toggle('vu',!x[0].isIntersecting),{rootMargin:'0px 0px -62px 0px'}).observe(a);
/* bon cadeau : l'aperçu se remplit pendant la saisie */
for(const k of ['pour','de','mot']){const i=$('#b'+k);if(!i)break;const o=$(`[data-b=${k}]`),v=o.textContent,m=()=>{o.textContent=i.value.trim()||v;bon[k]=i.value.trim();try{localStorage.gasbon=JSON.stringify(bon)}catch(e){}};i.value=bon[k]||'';m();i.oninput=()=>{m();maj()}}
/* lampe UV du serpent */
const la=$('.lampe');if(la)la.onclick=()=>{const f=la.closest('figure'),o=f.classList.toggle('nuit');la.setAttribute('aria-pressed',o);$('span',la).textContent=o?'Revenir au jour':'Allumer la lampe UV'};
/* loupe du collectionneur : survol à la souris, appui prolongé au doigt */
const lg=$('[data-loupe]');if(lg){const l=document.createElement('i');l.className='loupe';l.setAttribute('aria-hidden','true');document.body.append(l);let on=0,h,x0,y0;const Z=2.2,D=170,cache=()=>{clearTimeout(h);on=0;l.classList.remove('vu')};
const pose=(x,y,t)=>{const im=document.elementsFromPoint(x,y).find(n=>n.tagName==='IMG'&&lg.contains(n));if(!im||!im.naturalWidth)return cache();const r=im.getBoundingClientRect(),couvre=getComputedStyle(im).objectFit==='cover',w=im.naturalWidth,H=im.naturalHeight,s=Math[couvre?'max':'min'](r.width/w,r.height/H),px=x-r.left-(r.width-w*s)/2,py=y-r.top-(r.height-H*s)/2;if(px<0||py<0||px>w*s||py>H*s)return cache();
const u=im.srcset?im.srcset.split(',').pop().trim().split(' ')[0]:im.src;on=1;l.style.cssText=`left:${x-D/2}px;top:${t?Math.max(8,y-D-26):y-D/2}px;background-image:url("${new URL(u,location)}");background-size:${w*s*Z}px ${H*s*Z}px;background-position:${D/2-px*Z}px ${D/2-py*Z}px`;l.classList.add('vu')};
lg.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){e.target.closest('.lampe')?cache():pose(e.clientX,e.clientY)}});lg.addEventListener('pointerleave',e=>e.pointerType==='mouse'&&cache());
lg.addEventListener('touchstart',e=>{if(e.touches.length>1||e.target.closest('.lampe'))return cache();const t=e.touches[0];x0=t.clientX;y0=t.clientY;h=setTimeout(()=>pose(x0,y0,1),280)},{passive:true});
lg.addEventListener('touchmove',e=>{const t=e.touches[0];if(on){e.preventDefault();pose(t.clientX,t.clientY,1)}else if(Math.hypot(t.clientX-x0,t.clientY-y0)>10)clearTimeout(h)},{passive:false});for(const k of ['touchend','touchcancel'])lg.addEventListener(k,cache);lg.addEventListener('contextmenu',e=>{if(matchMedia('(pointer:coarse)').matches)e.preventDefault()});addEventListener('scroll',()=>on&&cache(),{passive:true})}
const sc=$('.scene');if(sc){const v=$$('.ved');$('.tourne').onclick=()=>{const i=v.findIndex(x=>x.classList.contains('on'));v[i].classList.remove('on');v[(i+1)%v.length].classList.add('on')};
for(const x of v){const m=$('.verre img',x),r=$('.reflet',x),p=()=>{r.style.maskImage=r.style.webkitMaskImage=`url("${m.currentSrc}")`;r.classList.add('pret')};m.complete&&m.currentSrc?p():m.addEventListener('load',p)}
const DO=window.DeviceOrientationEvent;if(!calme&&DO&&!DO.requestPermission&&matchMedia('(pointer:coarse)').matches)addEventListener('deviceorientation',e=>{if(e.gamma==null||scrollY>innerHeight)return;const k=n=>Math.max(-1,Math.min(1,n)).toFixed(2);sc.style.setProperty('--x',k(e.gamma/30));sc.style.setProperty('--y',k((e.beta-45)/35))},{passive:true});
if(!calme)$('.hero').addEventListener('pointermove',e=>{sc.style.setProperty('--x',(e.clientX/innerWidth*2-1).toFixed(2));sc.style.setProperty('--y',(e.clientY/innerHeight*2-1).toFixed(2))},{passive:true});
const t=$('.temp');t.innerHTML='<b></b><i></i>';const tb=$('b',t),ti=$('i',t),PAL=[[1080,'le four'],[850,'il se façonne'],[550,"il s'assouplit"],[200,'le feu prend'],[0,'le lagon']];let f=0;const m=()=>{f=0;const h=Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight));const d=Math.round(28+1122*h);tb.textContent=d.toLocaleString('fr-FR')+'\u00a0°C';ti.textContent=PAL.find(x=>d>=x[0])[1]};m();addEventListener('scroll',()=>{f||(f=requestAnimationFrame(m))},{passive:true})}
const pc=$('#piece');if(pc){try{pc.value=sessionStorage.piece||pc.value}catch(e){}}
maj()})();
