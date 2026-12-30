(() => {
  function initGuides() {
    document.querySelectorAll('.ux-evidence').forEach(section => {
      const toggle = section.querySelector('.ux-guide-toggle');
      if (!toggle) return;
      toggle.addEventListener('click', () => {
        const enabled = toggle.getAttribute('aria-pressed') !== 'true';
        toggle.setAttribute('aria-pressed', String(enabled));
        toggle.textContent = enabled ? '정렬 가이드 끄기' : '정렬 가이드 켜기';
        section.classList.toggle('has-guides', enabled);
      });
    });
  }
  function init() {
    initGuides();
    const buttons = Array.from(document.querySelectorAll('[data-screen-preview]'));
    if (!buttons.length) return;
    const viewer = document.createElement('dialog');
    viewer.className = 'screen-viewer';
    viewer.setAttribute('aria-labelledby', 'screen-viewer-title');
    viewer.innerHTML = '<header class="screen-viewer__head"><p class="screen-viewer__title" id="screen-viewer-title"></p><button class="screen-viewer__close" type="button">닫기</button></header><div class="screen-viewer__stage"><img class="screen-viewer__image" alt=""></div><footer class="screen-viewer__footer"><button class="screen-viewer__nav" data-previous type="button">이전 화면</button><span class="screen-viewer__count" aria-live="polite"></span><button class="screen-viewer__nav" data-next type="button">다음 화면</button></footer>';
    document.body.append(viewer);
    const image = viewer.querySelector('img');
    const title = viewer.querySelector('.screen-viewer__title');
    const previous = viewer.querySelector('[data-previous]');
    const next = viewer.querySelector('[data-next]');
    let index = 0;
    let previousOverflow = '';
    function show(at) {
      index = at;
      const selected = buttons[index];
      image.src = selected.dataset.screenPreview;
      image.alt = selected.dataset.screenTitle + ' 전체 화면';
      title.textContent = selected.dataset.screenTitle;
      previous.disabled = index === 0;
      next.disabled = index === buttons.length - 1;
      viewer.querySelector('.screen-viewer__count').textContent = `${index + 1} / ${buttons.length}`;
    }
    buttons.forEach((button, at) => button.addEventListener('click', () => {
      show(at);
      previousOverflow = document.documentElement.style.overflow;
      document.documentElement.style.overflow = 'hidden';
      viewer.showModal();
    }));
    viewer.querySelector('.screen-viewer__close').addEventListener('click', () => viewer.close());
    previous.addEventListener('click', () => { if (index > 0) show(index - 1); });
    next.addEventListener('click', () => { if (index < buttons.length - 1) show(index + 1); });
    viewer.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' && index > 0) { event.preventDefault(); show(index - 1); }
      if (event.key === 'ArrowRight' && index < buttons.length - 1) { event.preventDefault(); show(index + 1); }
    });
    viewer.addEventListener('click', event => {
      if (event.target !== viewer) return;
      const rect = viewer.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) viewer.close();
    });
    viewer.addEventListener('close', () => {
      document.documentElement.style.overflow = previousOverflow;
      buttons[index].focus({ preventScroll: true });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
