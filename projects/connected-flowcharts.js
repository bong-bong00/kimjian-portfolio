(() => {
  const stages = [...document.querySelectorAll('[data-connected-chart] .ux-unified-chart')];
  const widest = Math.max(1, ...stages.map(stage => stage.querySelector('svg').viewBox.baseVal.width));
  const tallest = Math.max(1, ...stages.map(stage => stage.querySelector('svg').viewBox.baseVal.height));
  function enableZoom(stage) {
    const svg = stage.querySelector('svg');
    const viewBox = svg.viewBox.baseVal;
    // Use one drawing scale per app; narrow charts must not be enlarged alone.
    const baseScale = () => Math.min(1, stage.clientWidth / widest, 420 / tallest) * viewBox.width / stage.clientWidth;
    let initialScale = baseScale();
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
      window.scrollBy({ top: deltaY, left: 0, behavior: 'instant' });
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
    let previousWidth = stage.clientWidth;
    new ResizeObserver(() => {
      if (stage.clientWidth === previousWidth) return;
      const zoomRatio = scale / initialScale;
      previousWidth = stage.clientWidth;
      initialScale = baseScale();
      scale = Math.min(6, initialScale * zoomRatio);
      stage.style.setProperty('--chart-width', `${scale * 100}%`);
    }).observe(stage);
  }
  for (const stage of stages) {
    enableZoom(stage);
  }
})();
