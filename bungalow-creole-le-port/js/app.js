(function(){
  var V=window.VILLA, $=function(s,c){return (c||document).querySelector(s)}, $$=function(s,c){return [].slice.call((c||document).querySelectorAll(s))};
  var salut='Bonjour'+(V.hotes?' '+V.hotes:'')+', ', fr=function(x){return x.split('-').reverse().join('/')};
  $$('[data-wa]').forEach(function(a){a.href='https://wa.me/'+V.whatsapp+'?text='+encodeURIComponent(salut+'je souhaite des informations sur '+V.nom+'.')});
  $$('[data-tel]').forEach(function(a){a.href='tel:+'+V.whatsapp; if(a.hasAttribute('data-aff')) a.textContent=V.telAffiche});
  $$('[data-annonce]').forEach(function(a){a.href=V.annonce});
  var n=$('#numero'); if(n) n.textContent=V.numeroEnregistrement||'à renseigner dès l’ouverture du téléservice national (attendu en 2027)';
  if(!V.whatsapp)$$('[data-wa],[data-tel]').forEach(function(a){a.hidden=true});
  // barre collante mobile
  var bar=$('#barre'),hero=$('.hero');
  if(bar&&'IntersectionObserver' in window){new IntersectionObserver(function(es){bar.classList.toggle('on',!es[0].isIntersecting)}).observe(hero)}
  // lightbox
  var lb=$('#lb'),lbi=$('#lb img'),imgs=$$('.galerie a'),cur=0;
  function show(i){cur=(i+imgs.length)%imgs.length;lbi.src=imgs[cur].href;lbi.alt=imgs[cur].querySelector('img').alt;lb.classList.add('on');document.body.style.overflow='hidden'}
  function hide(){lb.classList.remove('on');document.body.style.overflow=''}
  imgs.forEach(function(a,i){a.addEventListener('click',function(e){e.preventDefault();show(i)})});
  $('#lb .x').onclick=hide;$('#lb .p').onclick=function(){show(cur-1)};$('#lb .s').onclick=function(){show(cur+1)};
  lb.addEventListener('click',function(e){if(e.target===lb)hide()});
  document.addEventListener('keydown',function(e){if(!lb.classList.contains('on'))return;if(e.key==='Escape')hide();if(e.key==='ArrowLeft')show(cur-1);if(e.key==='ArrowRight')show(cur+1)});
  // formulaire : démonstration, message prêt pour WhatsApp
  var f=$('#demande');
  f.addEventListener('submit',function(e){
    e.preventDefault();
    var d=new FormData(f),t=salut+'demande de réservation pour '+V.nom+' :\n'+
      '• Arrivée : '+fr(d.get('arrivee'))+'\n• Départ : '+fr(d.get('depart'))+'\n• Voyageurs : '+d.get('voyageurs')+'\n• Nom : '+d.get('nom')+'\n• Contact : '+d.get('contact')+(d.get('message')?'\n• Message : '+d.get('message'):'');
    var ok=$('#ok');ok.hidden=false;ok.querySelector('a').href=V.whatsapp?'https://wa.me/'+V.whatsapp+'?text='+encodeURIComponent(t):V.email?'mailto:'+V.email+'?body='+encodeURIComponent(t):V.annonce;ok.scrollIntoView({behavior:'smooth',block:'nearest'});
  });
  var a=$('[name=arrivee]'),dp=$('[name=depart]'),today=new Date().toISOString().slice(0,10);a.min=today;dp.min=today;
  a.addEventListener('change',function(){dp.min=a.value||today;if(dp.value&&dp.value<=a.value)dp.value=''});
})();
