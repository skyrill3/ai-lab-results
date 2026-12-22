(() => {
  'use strict';
  const slides = Array.from(document.querySelectorAll('.deck-slide'));
  const prev = document.querySelector('#deck-prev');
  const next = document.querySelector('#deck-next');
  const select = document.querySelector('#deck-select');
  const count = document.querySelector('#deck-count');
  const full = document.querySelector('#deck-full');
  if (!slides.length || !prev || !next || !select || !count || !full) return;
  const desktop = window.matchMedia('(min-width:900px) and (min-aspect-ratio:4/3)');
  const reduce = window.matchMedia('(prefers-reduced-motion:reduce)');
  let current = 0;
  let lockUntil = 0;
  let observer;
  function fromHash() {
    if (!location.hash) return 0;
    const node = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    const slide = node && node.closest('.deck-slide');
    const index = slides.indexOf(slide);
    return index < 0 ? 0 : index;
  }
  function hashFor(i) { return i === 0 ? '#hero' : '#' + slides[i].id; }
  function syncButtons() {
    prev.disabled = current === 0;
    next.disabled = current === slides.length - 1;
    select.value = String(current);
    count.textContent = (current + 1) + ' / ' + slides.length;
    slides.forEach((slide,i) => {
      slide.classList.toggle('is-current',i===current);
      if (desktop.matches) slide.setAttribute('aria-hidden', String(i!==current));
      else slide.removeAttribute('aria-hidden');
    });
  }
  function show(index, options = {}) {
    const i = Math.max(0, Math.min(slides.length - 1,index));
    if (i !== current) {
      const opened = slides[current].querySelector('.deck-game-screen details[open]');
      if (opened) opened.open = false;
    }
    current = i;
    syncButtons();
    if (options.hash !== false && location.hash !== hashFor(current)) {
      history.replaceState(null, '', hashFor(current));
    }
    if (desktop.matches) {
      window.scrollTo(0, 0);
    } else if (options.scroll !== false) {
      lockUntil = Date.now()+800;
      slides[current].scrollIntoView({behavior:reduce.matches?'instant':'smooth',block:'start'});
    }
  }
  function layout() {
    document.documentElement.classList.toggle('deck-mode', desktop.matches);
    if(observer) observer.disconnect();
    syncButtons();
    if (!desktop.matches) {
      observer = new IntersectionObserver(entries => {
        if (Date.now() < lockUntil) return;
        const best = entries.filter(e => e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];
        if(best) {
          const i=slides.indexOf(best.target);
          if(i>=0) { current=i;syncButtons(); }
        }
      }, {rootMargin:'-20% 0px -45% 0px',threshold:[0,.2,.5]});
      slides.forEach(s=>observer.observe(s));
    }
  }
  slides.forEach((slide,i)=>{
    const opt=document.createElement('option');
    opt.value=String(i);
    opt.textContent=(i+1)+'. '+slide.dataset.title;
    select.appendChild(opt);
  });
  prev.addEventListener('click',()=>show(current-1));
  next.addEventListener('click',()=>show(current+1));
  select.addEventListener('change',()=>show(Number(select.value)));
  full.disabled = !document.documentElement.requestFullscreen;
  full.addEventListener('click', async () => {
    try {
      if(document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch (_) { /* browser may restrict fullscreen; F11 remains available */ }
  });
  document.addEventListener('fullscreenchange',()=> {
    full.setAttribute('aria-label',document.fullscreenElement?'Выйти из полноэкранного режима':'На весь экран');
  });
  window.addEventListener('keydown', e => {
    if(!desktop.matches || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
    const target=e.target;
    if(target instanceof HTMLElement && target.closest('input,textarea,select,[contenteditable],iframe'))return;
    if (e.key===' ' && target instanceof HTMLElement && target.closest('a,button,summary')) return;
    const delta = ['ArrowRight','ArrowDown','PageDown',' '].includes(e.key)?1:['ArrowLeft','ArrowUp','PageUp'].includes(e.key)?-1:0;
    if(delta){e.preventDefault();show(current+delta);}
    else if(e.key==='Home'){e.preventDefault();show(0);}
    else if(e.key==='End'){e.preventDefault();show(slides.length-1);}
  });
  let wheelAt=0;
  window.addEventListener('wheel',e=>{
    if(!desktop.matches || e.ctrlKey || Math.abs(e.deltaY)<22) return;
    if(e.target instanceof HTMLElement && e.target.closest('select,textarea,iframe'))return;
    e.preventDefault();
    const now=Date.now();
    if(now-wheelAt<700)return;
    wheelAt=now;show(current+(e.deltaY>0?1:-1));
  },{passive:false});
  slides.forEach(slide => {
    const det=slide.querySelector('.deck-game-screen details');
    if (!det) return;
    const frame=det.querySelector('iframe[data-src]');
    if(!frame)return;
    det.addEventListener('toggle',()=>{
      if(det.open && !frame.hasAttribute('src')) frame.setAttribute('src',frame.dataset.src);
      if(!det.open) frame.removeAttribute('src');
    });
  });
  window.addEventListener('hashchange',()=>show(fromHash(),{hash:false}));
  if(desktop.addEventListener)desktop.addEventListener('change',()=>{layout();show(current,{hash:false});});
  else desktop.addListener(()=>{layout();show(current,{hash:false});});
  current=fromHash();
  layout();
  show(current,{hash:false,scroll:!!location.hash});
})();

