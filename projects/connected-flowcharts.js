(() => {
  function enableZoom(stage, initialScale = 1, popup = false) {
    const svg = stage.querySelector('svg');
    let scale = initialScale;
    stage.style.setProperty('--chart-width', `${scale * 100}%`);
    const zoom = (next, point) => {
      next = Math.min(6, Math.max(initialScale, next));
      if (Math.abs(next - scale) < .001) return;
      const before = svg.getBoundingClientRect();
      const anchor = point || { x: before.left + before.width / 2, y: before.top };
      const x = Math.max(0, Math.min(1, (anchor.x - before.left) / before.width));
      const y = Math.max(0, Math.min(1, (anchor.y - before.top) / before.height));
      scale = next;
      stage.style.setProperty('--chart-width', `${scale * 100}%`);
      const after = svg.getBoundingClientRect();
      stage.scrollLeft += after.left + x * after.width - anchor.x;
      const deltaY = after.top + y * after.height - anchor.y;
      if (popup) stage.scrollTop += deltaY;
      else window.scrollBy({ top: deltaY, left: 0, behavior: 'instant' });
    };
    stage.addEventListener('wheel', event => {
      if (!event.target.closest('svg') || !event.deltaY) return;
      event.preventDefault();
      const ratio = Math.max(.57, Math.min(1.75, Math.exp(-event.deltaY * .0045)));
      zoom(scale * ratio, { x: event.clientX, y: event.clientY });
    }, { passive: false });
    stage.addEventListener('click', event => {
      if (!event.target.closest('svg')) return;
      zoom(scale * (event.altKey || event.shiftKey ? 1 / 1.7 : 1.7), { x: event.clientX, y: event.clientY });
    });
    stage.addEventListener('pointermove', event => {
      stage.style.cursor = event.altKey || event.shiftKey ? 'zoom-out' : 'zoom-in';
    });
    stage.title = '휠로 원하는 위치 확대·축소 · 클릭으로 확대';
  }
  for (const board of document.querySelectorAll('[data-connected-chart]')) {
    const stage = board.querySelector('.ux-unified-chart');
    enableZoom(stage);
    const button = board.closest('.ux-connected-flow').querySelector('.ux-chart-fit');
    button.addEventListener('click', () => {
      if (document.querySelector('.ux-chart-dialog')) return;
      const dialog = document.createElement('dialog');
      dialog.className = 'ux-evidence ux-chart-dialog';
      dialog.setAttribute('aria-label', `${board.closest('.ux-connected-flow').querySelector('h4').textContent} 크게 보기`);
      const header = document.createElement('header');
      header.className = 'ux-chart-dialog__head';
      const title = document.createElement('h3');
      title.textContent = board.closest('.ux-connected-flow').querySelector('h4').textContent;
      const close = document.createElement('button');
      close.type = 'button';
      close.textContent = '닫기';
      close.setAttribute('aria-label', '플로우차트 팝업 닫기');
      header.append(title, close);
      const expanded = document.createElement('div');
      expanded.className = 'ux-unified-chart';
      expanded.tabIndex = 0;
      expanded.setAttribute('aria-label', '확대된 전체 앱 흐름');
      const copy = stage.querySelector('svg').cloneNode(true);
      for (const el of [copy, ...copy.querySelectorAll('[id]')]) if (el.id) el.id = `popup-${el.id}`;
      const labelledBy = copy.getAttribute('aria-labelledby');
      if (labelledBy) copy.setAttribute('aria-labelledby', `popup-${labelledBy}`);
      expanded.append(copy);
      dialog.append(header, expanded);
      const previousOverflow = document.body.style.overflow;
      document.body.append(dialog);
      document.body.style.overflow = 'hidden';
      close.addEventListener('click', () => dialog.close());
      dialog.addEventListener('click', event => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
      });
      dialog.addEventListener('close', () => {
        document.body.style.overflow = previousOverflow;
        dialog.remove();
        button.focus({ preventScroll: true });
      }, { once: true });
      dialog.showModal();
      const viewBox = copy.viewBox.baseVal;
      const fitWidth = (expanded.clientWidth - 24) / expanded.clientWidth;
      const fitHeight = (expanded.clientHeight - 24) * viewBox.width / (expanded.clientWidth * viewBox.height);
      const fittedScale = Math.max(.01, Math.min(fitWidth, fitHeight));
      enableZoom(expanded, fittedScale, true);
      close.focus({ preventScroll: true });
    });
  }
})();
