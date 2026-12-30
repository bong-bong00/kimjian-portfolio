(() => {
  for (const board of document.querySelectorAll('[data-connected-chart]')) {
    const stage = board.querySelector('.ux-unified-chart');
    const output = board.querySelector('[data-chart-scale]');
    let scale = 1;
    board.addEventListener('click', event => {
      const control = event.target.closest('[data-chart-action]');
      if (!control) return;
      if (control.dataset.chartAction === 'in') scale = Math.min(4, scale * 1.25);
      if (control.dataset.chartAction === 'out') scale = Math.max(.5, scale / 1.25);
      if (control.dataset.chartAction === 'fit') scale = 1;
      stage.style.setProperty('--chart-width', `${scale * 100}%`);
      output.value = `${Math.round(scale * 100)}%`;
      output.textContent = output.value;
      if (scale <= 1) stage.scrollLeft = 0;
    });
  }
})();
