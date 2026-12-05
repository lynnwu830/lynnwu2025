/* Language toggle: ?lang=en|zh  >  saved choice  >  English */
(function(){
  var root=document.documentElement, KEY='lw-lang';
  function pick(){
    var q=new URLSearchParams(location.search).get('lang');
    if(q==='en'||q==='zh') return q;
    try{var s=localStorage.getItem(KEY); if(s) return s;}catch(e){}
    return 'en';
  }
  function apply(l){
    root.lang = l==='en' ? 'en' : 'zh-Hant';
    document.querySelectorAll('.lang button').forEach(function(b){
      b.setAttribute('aria-pressed', String(b.dataset.lang===l));
    });
    var t=document.querySelector('meta[name="title-'+l+'"]');
    if(t) document.title=t.content;
    var d=document.querySelector('meta[name="desc-'+l+'"]'), m=document.querySelector('meta[name="description"]');
    if(d&&m) m.content=d.content;
  }
  apply(pick());
  document.addEventListener('click',function(e){
    var b=e.target.closest('.lang button'); if(!b) return;
    var l=b.dataset.lang; apply(l);
    try{localStorage.setItem(KEY,l);}catch(err){}
    var u=new URL(location.href); u.searchParams.delete('lang'); history.replaceState(null,'',u);
  });
  var nav=document.querySelector('.nav');
  if(nav){ var f=function(){nav.classList.toggle('scrolled',scrollY>8)}; f(); addEventListener('scroll',f,{passive:true}); }
  var y=document.querySelector('[data-year]'); if(y) y.textContent=new Date().getFullYear();
})();
/* live size readout on the hero selection frame */
(function(){
  var f=document.querySelector('.frame'), t=document.querySelector('[data-size]');
  if(!f||!t) return;
  function u(){var r=f.getBoundingClientRect(); t.textContent=Math.round(r.width)+' × '+Math.round(r.height);}
  u(); addEventListener('resize',u);
  document.addEventListener('click',function(e){ if(e.target.closest('.lang button')) requestAnimationFrame(u); });
  if(document.fonts) document.fonts.ready.then(u);
})();
/* case study: section nav (sidebar + mobile chips) + lightbox */
(function(){
  var toc=document.querySelector('.toc ol'), cs=document.querySelector('.cs');
  if(toc && cs && !document.querySelector('.chipnav')){
    var chip=document.createElement('nav'); chip.className='chipnav';
    chip.setAttribute('aria-label', document.documentElement.lang==='en'?'Jump to section':'跳至段落');
    chip.appendChild(toc.cloneNode(true)); cs.parentNode.insertBefore(chip, cs);
  }
  /* mobile tabs: only show once the first section (Overview) reaches the top */
  var tabs=document.querySelector('.chipnav'), first=document.querySelector('.cs-body section');
  if(tabs && first){
    var st=function(){ tabs.classList.toggle('show', first.getBoundingClientRect().top <= 64 + tabs.offsetHeight); };
    st(); addEventListener('scroll',st,{passive:true}); addEventListener('resize',st);
  }
  var links=[].slice.call(document.querySelectorAll('.toc a, .chipnav a'));
  if(links.length && 'IntersectionObserver' in window){
    var map={}; links.forEach(function(a){var id=a.getAttribute('href').slice(1);(map[id]=map[id]||[]).push(a)});
    var bar=document.querySelector('.chipnav ol');
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){ if(!e.isIntersecting) return;
        links.forEach(function(a){a.classList.remove('on'); a.removeAttribute('aria-current')});
        (map[e.target.id]||[]).forEach(function(a){
          a.classList.add('on'); a.setAttribute('aria-current','true');
          if(bar && bar.contains(a) && bar.offsetParent){ /* keep active chip in view */
            var li=a.parentNode; bar.scrollTo({left:li.offsetLeft - (bar.clientWidth - li.offsetWidth)/2, behavior:'smooth'});
          }
        });
      });
    },{rootMargin:'-30% 0px -60% 0px'});
    Object.keys(map).forEach(function(id){var s=document.getElementById(id); if(s) io.observe(s);});
  }
  var zs=document.querySelectorAll('.zoom'); if(!zs.length) return;
  var lb=document.createElement('div'); lb.className='lb'; lb.setAttribute('role','dialog'); lb.setAttribute('aria-modal','true');
  lb.innerHTML='<button type="button" aria-label="關閉 / Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><img alt="">';
  document.body.appendChild(lb);
  var img=lb.querySelector('img'), last=null;
  function close(){lb.classList.remove('open'); document.body.style.overflow=''; if(last) last.focus();}
  zs.forEach(function(z){ z.addEventListener('click',function(){
    var i=z.querySelector('img'); img.src=i.dataset.full||i.src; img.alt=i.alt; last=z;
    lb.classList.add('open'); document.body.style.overflow='hidden'; lb.scrollTop=0; lb.querySelector('button').focus();
  });});
  lb.addEventListener('click',close);
  addEventListener('keydown',function(e){ if(e.key==='Escape'&&lb.classList.contains('open')) close(); });
})();

/* FAB: back to top — appears while scrolling down, hides when scrolling up */
(function(){
  var b=document.createElement('button'); b.type='button'; b.className='fab';
  b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg><span class="zh" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">回到頂端</span><span class="en" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Back to top</span>';
  b.setAttribute('tabindex','-1');
  document.body.appendChild(b);
  var lastY=scrollY, ticking=false, MIN=400, DELTA=6;
  function set(on){ b.classList.toggle('show',on); b.setAttribute('tabindex',on?'0':'-1'); }
  function update(){
    var y=scrollY, d=y-lastY;
    if(y<MIN) set(false);
    else if(d>DELTA) set(true);
    else if(d<-DELTA) set(false);
    if(Math.abs(d)>DELTA) lastY=y;
    ticking=false;
  }
  addEventListener('scroll',function(){ if(!ticking){ticking=true; requestAnimationFrame(update);} },{passive:true});
  b.addEventListener('click',function(){
    var smooth=!matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({top:0,behavior:smooth?'smooth':'auto'});
    set(false);
    var t=document.querySelector('.brand'); if(t) t.focus({preventScroll:true});
  });
})();
