(() => {
  for (const section of document.querySelectorAll('.pv-visual')) {
    const select = id => {
      const active = section.querySelector(`[data-rule="${id}"]`);
      const current = active?.getAttribute('aria-pressed') === 'true' ? null : id;
      section.classList.toggle('pv-selected', current !== null);
      for (const button of section.querySelectorAll('[data-rule]')) button.setAttribute('aria-pressed', String(button.dataset.rule === current));
      for (const zone of section.querySelectorAll('[data-zone]')) {
        const selected = zone.dataset.zone === current;
        zone.classList.toggle('pv-active', selected);
        zone.querySelector('[data-marker]')?.setAttribute('aria-pressed', String(selected));
        if (selected) {
          const container = zone.closest('.pv-applied-scroll');
          const bounds = zone.getBoundingClientRect();
          const viewport = container.getBoundingClientRect();
          if (bounds.top < viewport.top || bounds.bottom > viewport.bottom) container.scrollTop += bounds.top - viewport.top - 30;
        }
      }
    };
    for (const button of section.querySelectorAll('[data-rule]')) button.addEventListener('click', () => select(button.dataset.rule));
    for (const zone of section.querySelectorAll('[data-marker]')) {
      zone.addEventListener('click', () => select(zone.dataset.marker));
      zone.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); select(zone.dataset.marker); }
      });
    }
  }
})();

// Connect the matching changed regions across the three comparison stages.
(() => {
  const ns = 'http://www.w3.org/2000/svg';
  document.querySelectorAll('.revision-stages').forEach((group, index) => {
    const overlay = group.querySelector('.revision-arrows');
    const stages = [...group.querySelectorAll('.revision-stage')];
    if (!overlay || stages.length !== 3) return;
    const markerId = `revision-arrow-${index}`;
    const draw = () => {
      const origin = group.getBoundingClientRect();
      overlay.setAttribute('viewBox', `0 0 ${origin.width} ${origin.height}`);
      overlay.innerHTML = `<defs><marker id="${markerId}" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><polygon points="0 0,7 3.5,0 7"/></marker></defs>`;
      const endpoint = (stage, number, outgoing, vertical) => {
        const image = stage.querySelector('.revision-polished');
        const viewport = stage.querySelector('.revision-viewport').getBoundingClientRect();
        if (!image.complete || !image.naturalWidth) return null;
        const bounds = image.getBoundingClientRect();
        const [x,y,w,h] = JSON.parse(stage.dataset.changeBoxes)[number];
        const left = bounds.left + x*bounds.width;
        const right = left + w*bounds.width;
        const top = bounds.top + y*bounds.height;
        const bottom = top + h*bounds.height;
        if (top > viewport.bottom || bottom < viewport.top) return null;
        return vertical ? {x:(left+right)/2-origin.left,y:(outgoing?Math.min(bottom,viewport.bottom):Math.max(top,viewport.top))-origin.top}
          : {x:(outgoing?right:left)-origin.left,y:(Math.max(top,viewport.top)+Math.min(bottom,viewport.bottom))/2-origin.top};
      };
      for (let i=0;i<2;i++) {
        const vertical = Math.abs(stages[i].getBoundingClientRect().left-stages[i+1].getBoundingClientRect().left)<10;
        // On stacked layouts one connector is enough to preserve reading order.
        for (let region=0;region<(vertical?1:2);region++) {
          const a=endpoint(stages[i],region,true,vertical), b=endpoint(stages[i+1],region,false,vertical);
          if (!a || !b) continue;
          const path=document.createElementNS(ns,'path');
          const middle=vertical?(a.y+b.y)/2:(a.x+b.x)/2;
          path.setAttribute('d',vertical?`M${a.x},${a.y} C${a.x},${middle} ${b.x},${middle} ${b.x},${b.y}`:`M${a.x},${a.y} C${middle},${a.y} ${middle},${b.y} ${b.x},${b.y}`);
          path.setAttribute('marker-end',`url(#${markerId})`);
          overlay.append(path);
        }
      }
    };
    group.querySelectorAll('img').forEach(image=>image.addEventListener('load',draw));
    group.querySelectorAll('.revision-viewport').forEach(view=>view.addEventListener('scroll',draw,{passive:true}));
    new ResizeObserver(draw).observe(group);
    draw();
  });
})();

// Present landscape desktop comparisons at a readable size with a next-slide peek.
(() => {
  document.querySelectorAll('.revision-desktop').forEach(section => {
    const viewport=section.querySelector('.revision-carousel');
    if (!viewport) return;
    const track=viewport.querySelector('.revision-stages');
    const slides=[...track.querySelectorAll('.revision-stage')];
    const buttons=[...section.querySelectorAll('[data-slide]')];
    const play=section.querySelector('.revision-play');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let current=0, timer, visible=false, hover=false, paused=reduced;
    const position=() => {
      const step=slides[1].offsetLeft-slides[0].offsetLeft;
      track.style.transform=`translateX(${-current*step}px)`;
      buttons.forEach((button,index)=>button.setAttribute('aria-pressed',String(index===current)));
      slides.forEach((slide,index)=>slide.setAttribute('aria-current',String(index===current)));
    };
    const schedule=() => {
      clearTimeout(timer);
      if (paused || !visible || hover || document.hidden) return;
      timer=setTimeout(()=>{ current=(current+1)%slides.length;position();schedule(); },5500);
    };
    buttons.forEach(button=>button.addEventListener('click',()=>{current=Number(button.dataset.slide);position();schedule();}));
    play.textContent=paused?'자동 넘김':'일시정지';
    play.setAttribute('aria-label',paused?'자동 넘김 재생':'자동 넘김 일시정지');
    play.addEventListener('click',()=>{paused=!paused;play.textContent=paused?'자동 넘김':'일시정지';play.setAttribute('aria-label',paused?'자동 넘김 재생':'자동 넘김 일시정지');schedule();});
    viewport.addEventListener('mouseenter',()=>{hover=true;schedule();});
    viewport.addEventListener('mouseleave',()=>{hover=false;schedule();});
    viewport.addEventListener('focusin',()=>{hover=true;schedule();});
    viewport.addEventListener('focusout',()=>{hover=false;schedule();});
    viewport.addEventListener('keydown',event=>{
      if(event.key!=='ArrowRight'&&event.key!=='ArrowLeft')return;
      event.preventDefault();current=Math.max(0,Math.min(2,current+(event.key==='ArrowRight'?1:-1)));position();schedule();
    });
    document.addEventListener('visibilitychange',schedule);
    new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;schedule();},{threshold:.35}).observe(viewport);
    new ResizeObserver(position).observe(viewport);
    position();
  });
})();
