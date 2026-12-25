(() => {
  const film = document.querySelector('#action .feiyue-cover-film video');
  if (!film) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  function sync() {
    if (!visible || document.hidden || reduce.matches) {
      film.pause();
      if (reduce.matches) film.classList.remove('is-playing');
      return;
    }
    if (!film.getAttribute('src')) film.src = film.dataset.motion;
    film.muted = true;
    film.play().catch(() => film.classList.remove('is-playing'));
  }
  film.addEventListener('playing', () => film.classList.toggle('is-playing', !reduce.matches));
  film.addEventListener('error', () => film.classList.remove('is-playing'));
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }, {threshold: 0.15});
  observer.observe(film.parentElement);
  document.addEventListener('visibilitychange', sync);
  if (reduce.addEventListener) reduce.addEventListener('change', sync);
  else reduce.addListener(sync);
})();
