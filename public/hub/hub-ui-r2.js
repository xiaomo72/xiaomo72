(() => {
  'use strict';
  const lib = document.getElementById('library');
  const shelf = document.querySelector('#library .shelf');
  if (!lib || !shelf) return;

  // 1. PS5-style dynamic ambient lighting on card hover/focus
  const items = [...shelf.querySelectorAll('[data-theme]')];
  let resetTimer = 0;
  function setTheme(theme) {
    clearTimeout(resetTimer);
    if (theme) lib.dataset.focusTheme = theme;
    else delete lib.dataset.focusTheme;
  }
  for (const el of items) {
    const theme = el.dataset.theme;
    el.addEventListener('pointerenter', () => setTheme(theme));
    el.addEventListener('focusin', () => setTheme(theme));
    el.addEventListener('pointerleave', () => {
      resetTimer = setTimeout(() => setTheme(''), 180);
    });
    el.addEventListener('focusout', () => {
      resetTimer = setTimeout(() => setTheme(''), 180);
    });
  }

  // 2. Category filter pills (全部 / 动作射击 / 策略肉鸽 / 放置冒险)
  const filterBar = document.getElementById('hub-filters');
  const countEl = document.getElementById('hub-visible-count');
  const cards = [...shelf.children].filter(el => el.hasAttribute('data-cats'));
  if (filterBar && cards.length) {
    const btns = [...filterBar.querySelectorAll('button[data-cat]')];
    function applyFilter(cat) {
      let shown = 0;
      for (const btn of btns) {
        btn.setAttribute('aria-pressed', String(btn.dataset.cat === cat));
      }
      for (const card of cards) {
        const list = (card.dataset.cats || 'all').split(/\s+/);
        const match = cat === 'all' || list.includes(cat);
        card.hidden = !match;
        if (match) shown++;
      }
      shelf.dataset.filter = cat;
      shelf.dataset.count = String(shown);
      if (countEl) countEl.textContent = shown + ' 款在线';
    }
    for (const btn of btns) {
      btn.addEventListener('click', () => applyFilter(btn.dataset.cat || 'all'));
    }
    applyFilter('all');
  }

  // 3. Back-to-top button in platform footer
  const topBtn = document.getElementById('hub-top-btn');
  if (topBtn) {
    topBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    });
  }
})();
