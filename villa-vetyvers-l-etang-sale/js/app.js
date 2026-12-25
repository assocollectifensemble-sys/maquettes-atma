(function(){
  var V=window.VILLA,$=function(s,c){return (c||document).querySelector(s)},$$=function(s,c){return [].slice.call((c||document).querySelectorAll(s))};
  var wa=function(t){return 'https://wa.me/'+V.whatsapp+'?text='+encodeURIComponent(t)};
  $$('[data-wa]').forEach(function(a){a.href=wa('Bonjour '+V.hotes+', je souhaite des informations sur '+V.nom+'.')});
  $$('[data-tel]').forEach(function(a){a.href='tel:+'+V.whatsapp;a.textContent=V.telAffiche});
  $$('[data-annonce]').forEach(function(a){a.href=V.annonce});
  if(V.numeroEnregistrement)$('#numero').textContent=V.numeroEnregistrement;
  // révélation douce, avec filet de sécurité
  var tout=function(){$$('.rev').forEach(function(e){e.classList.add('vu')})};
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('vu');io.unobserve(e.target)}})},{threshold:.1});
    $$('.rev').forEach(function(e){io.observe(e)});setTimeout(tout,2500);
    var bar=$('#barre');
    var vus={},cibles=[$('.hero'),$('#reserver')];
    var ib=new IntersectionObserver(function(es){es.forEach(function(e){vus[e.target.id||'hero']=e.isIntersecting});bar.classList.toggle('on',!vus.hero&&!vus.reserver)});
    cibles.forEach(function(c){ib.observe(c)});
  }else tout();
  // visionneuse
  var lb=$('#lb'),lbi=document.createElement('img'),imgs=$$('.galerie a'),cur=0,avant=null;
  function show(i){cur=(i+imgs.length)%imgs.length;lbi.src=imgs[cur].href;lbi.alt=$('img',imgs[cur]).alt;if(!lbi.parentNode)lb.insertBefore(lbi,$('.s',lb))}
  function open(i){avant=document.activeElement;show(i);lb.hidden=false;document.body.style.overflow='hidden';$('#lb .x').focus()}
  function hide(){lb.hidden=true;document.body.style.overflow='';if(avant)avant.focus()}
  imgs.forEach(function(a,i){a.addEventListener('click',function(e){e.preventDefault();open(i)})});
  $('#lb .x').onclick=hide;$('#lb .p').onclick=function(){show(cur-1)};$('#lb .s').onclick=function(){show(cur+1)};
  lb.addEventListener('click',function(e){if(e.target===lb)hide()});
  document.addEventListener('keydown',function(e){if(lb.hidden)return;
    if(e.key==='Escape')hide();if(e.key==='ArrowLeft')show(cur-1);if(e.key==='ArrowRight')show(cur+1);
    if(e.key==='Tab'){var b=$$('button',lb),k=b.indexOf(document.activeElement);e.preventDefault();b[(k+(e.shiftKey?-1:1)+b.length)%b.length].focus()}});
  // demande de dates : message WhatsApp prêt à envoyer
  var f=$('#demande'),a=$('[name=arrivee]'),d=$('[name=depart]'),j=function(x){return x.getFullYear()+'-'+('0'+(x.getMonth()+1)).slice(-2)+'-'+('0'+x.getDate()).slice(-2)};
  var auj=j(new Date());a.min=auj;d.min=auj;
  a.addEventListener('change',function(){if(!a.value)return;var n=new Date(a.value+'T12:00');n.setDate(n.getDate()+1);d.min=j(n);if(d.value&&d.value<d.min)d.value=''});
  var fr=function(s){return s.split('-').reverse().join('/')};
  f.addEventListener('submit',function(e){
    e.preventDefault();if(!f.reportValidity())return;
    var q=new FormData(f),m=q.get('message');
    var t='Bonjour '+V.hotes+', je souhaite réserver '+V.nom+' :\n• Arrivée : '+fr(q.get('arrivee'))+'\n• Départ : '+fr(q.get('depart'))+'\n• Voyageurs : '+q.get('voyageurs')+'\n• Nom : '+q.get('nom')+'\n• Contact : '+q.get('contact')+(m?'\n• Message : '+m:'');
    var ok=$('#ok');ok.hidden=false;$('a',ok).href=wa(t);ok.scrollIntoView({block:'nearest'});$('a',ok).focus();
  });
  f.addEventListener('input',function(){$('#ok').hidden=true});
})();
