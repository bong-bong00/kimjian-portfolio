(() => {
  for (const board of document.querySelectorAll('[data-connected-chart]')) {
    const stage = board.querySelector('.ux-unified-chart');
    const svg = stage.querySelector('svg');
    let scale = 1;
    const zoom = (next, point) => {
      next = Math.min(6, Math.max(.5, next));
      if (Math.abs(next - scale) < .001) return;
      const before = svg.getBoundingClientRect();
      const anchor = point || {
        x: Math.max(before.left, 0) + Math.min(stage.clientWidth, before.width) / 2,
        y: Math.max(before.top, 80) + Math.max(0, Math.min(before.bottom, window.innerHeight) - Math.max(before.top, 80)) / 2,
      };
      const x = Math.max(0, Math.min(1, (anchor.x - before.left) / before.width));
      const y = Math.max(0, Math.min(1, (anchor.y - before.top) / before.height));
      scale = next;
      stage.style.setProperty('--chart-width', `${scale * 100}%`);
      const after = svg.getBoundingClientRect();
      stage.scrollLeft += after.left + x * after.width - anchor.x;
      window.scrollBy({ top: after.top + y * after.height - anchor.y, left: 0, behavior: 'instant' });
    };
    board.closest('.ux-connected-flow').addEventListener('click', event => {
      const control = event.target.closest('[data-chart-action]');
      if (!control) return;
      if (control.dataset.chartAction === 'fit') {
        const rect = stage.getBoundingClientRect();
        zoom(1, { x: rect.left + stage.clientWidth / 2, y: rect.top });
        stage.scrollLeft = 0;
      }
    });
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
})();
