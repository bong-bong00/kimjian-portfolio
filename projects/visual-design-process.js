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
