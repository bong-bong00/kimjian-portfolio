(() => {
  for (const section of document.querySelectorAll('.pv-visual')) {
    for (const button of section.querySelectorAll('[data-rule]')) {
      button.addEventListener('click', () => {
        const current = button.getAttribute('aria-pressed') === 'true' ? null : button.dataset.rule;
        for (const other of section.querySelectorAll('[data-rule]')) other.setAttribute('aria-pressed', String(other.dataset.rule === current));
        section.classList.toggle('pv-selected', current !== null);
        for (const zone of section.querySelectorAll('[data-zone]')) zone.classList.toggle('pv-active', zone.dataset.zone === current);
      });
    }
  }
})();
