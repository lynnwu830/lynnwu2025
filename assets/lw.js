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

/* ---------- prototype player ---------- */
(function(){
  var els=document.querySelectorAll('.proto'); if(!els.length) return;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SHEET=515;
  function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
  function mk(tag,cls){var e=document.createElement(tag); if(cls) e.className=cls; return e}
  els.forEach(function(el){
    var steps=JSON.parse(el.getAttribute('data-proto')), base=el.getAttribute('data-base')||'', W=+el.getAttribute('data-w')||393, H=+el.getAttribute('data-h')||852;
    var fig=el.closest('figure'), scr=el.querySelector('.proto-screen');
    var cap=fig.querySelector('.proto-cap'), dotsW=fig.querySelector('.proto-dots'), btn=fig.querySelector('.proto-play');
    var tap=mk('span','proto-tap'); tap.setAttribute('aria-hidden','true'); scr.appendChild(tap);
    steps.forEach(function(s){ var im=new Image(); im.src=base+s.src; });
    var dots=steps.map(function(s,k){ var d=mk('i'); dotsW.appendChild(d); return d; });
    var i=0, vis=false, paused=false, busy=false, cur=layer(steps[0].src);
    scr.insertBefore(cur,tap);
    function layer(src){ var im=mk('img','proto-img'); im.src=base+src; im.alt=''; return im; }
    function setCap(k){ var s=steps[k]; cap.innerHTML='<span class="zh">'+s.zh+'</span><span class="en">'+s.en+'</span>';
      dots.forEach(function(d,j){ d.className=j===k?'on':''; }); }
    function anim(node,kf,ms){ if(reduce) ms=1; return node.animate(kf,{duration:ms,easing:'cubic-bezier(.2,.7,.2,1)',fill:'forwards'}).finished; }
    async function go(k){
      var s=steps[k], type=reduce?'fade':(s.in||'fade'), nx=layer(s.src), old=cur;
      await new Promise(function(r){ if(nx.complete) r(); else { nx.onload=r; nx.onerror=r; } });
      if(type==='push'){ scr.insertBefore(nx,tap);
        await Promise.all([anim(nx,[{transform:'translateX(100%)'},{transform:'none'}],380), anim(old,[{transform:'none'},{transform:'translateX(-30%)'}],380)]);
      } else if(type==='pop'){ scr.insertBefore(nx,old);
        await Promise.all([anim(old,[{transform:'none'},{transform:'translateX(100%)'}],380), anim(nx,[{transform:'translateX(-30%)'},{transform:'none'}],380)]);
      } else if(type==='sheet'){ var dim=mk('span','proto-dim'); scr.insertBefore(dim,tap);
        var sh=layer(s.src); sh.style.clipPath='inset('+(SHEET/H*100)+'% 0 0 0)'; scr.insertBefore(sh,tap);
        await Promise.all([anim(dim,[{opacity:0},{opacity:1}],300), anim(sh,[{transform:'translateY('+((H-SHEET)/H*100)+'%)'},{transform:'none'}],360)]);
        scr.insertBefore(nx,dim); dim.remove(); sh.remove();
      } else if(type==='unsheet'){ scr.insertBefore(nx,old); var dim2=mk('span','proto-dim'); scr.insertBefore(dim2,old);
        old.style.clipPath='inset('+(SHEET/H*100)+'% 0 0 0)';
        await Promise.all([anim(dim2,[{opacity:1},{opacity:0}],300), anim(old,[{transform:'none'},{transform:'translateY('+((H-SHEET)/H*100)+'%)'}],340)]);
        dim2.remove();
      } else { nx.style.opacity=0; scr.insertBefore(nx,tap); await anim(nx,[{opacity:0},{opacity:1}],300); nx.style.opacity=''; }
      old.remove(); nx.getAnimations().forEach(function(a){a.cancel()}); cur=nx; i=k; setCap(k);
    }
    async function wait(){ while(!vis||paused||document.hidden) await sleep(250); }
    async function loop(){
      setCap(0);
      for(;;){
        await wait(); await sleep(steps[i].wait||1800); await wait();
        var s=steps[i];
        if(s.tap&&!reduce){ tap.style.left=(s.tap[0]/W*100)+'%'; tap.style.top=(s.tap[1]/H*100)+'%';
          tap.classList.remove('go'); void tap.offsetWidth; tap.classList.add('go'); await sleep(650); }
        await go((i+1)%steps.length);
      }
    }
    if(btn){ btn.addEventListener('click',function(){ paused=!paused; btn.setAttribute('aria-pressed',paused?'true':'false'); fig.classList.toggle('paused',paused); }); }
    new IntersectionObserver(function(es){ vis=es[0].isIntersecting; },{threshold:.35}).observe(el);
    loop();
  });
})();

/* hero cat: pupils follow the pointer (mouse / trackpad only) */
(function(){
  var cat=document.querySelector('.deco-cat'); if(!cat||!window.matchMedia||!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  var pupils=[].slice.call(cat.querySelectorAll('.pupil')), MAX=5, x=null, y=null, raf=0;
  function draw(){
    raf=0; var r=cat.getBoundingClientRect(), k=r.width/220;
    pupils.forEach(function(p){
      var dx=0, dy=0;
      if(x!==null){
        var ex=r.left+(+p.dataset.cx)*k, ey=r.top+(+p.dataset.cy)*k, vx=x-ex, vy=y-ey, d=Math.sqrt(vx*vx+vy*vy)||1, m=Math.min(d/120,1)*MAX;
        dx=vx/d*m; dy=vy/d*m;
      }
      p.style.transform='translate('+dx.toFixed(2)+'px,'+dy.toFixed(2)+'px)';
    });
  }
  window.addEventListener('pointermove',function(e){ x=e.clientX; y=e.clientY; if(!raf) raf=requestAnimationFrame(draw); },{passive:true});
  document.documentElement.addEventListener('pointerleave',function(){ x=y=null; if(!raf) raf=requestAnimationFrame(draw); });
})();
