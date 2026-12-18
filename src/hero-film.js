const hero = document.querySelector('.finance-hero');
const film = hero.querySelector('.hero-film');
const toggle = hero.querySelector('.film-toggle');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const portrait = matchMedia('(max-width: 767px) and (orientation: portrait)');

if (film.canPlayType('video/mp4')) {
  const events = new AbortController();
  const options = { signal: events.signal };
  let wantsPlayback = !motion.matches && !navigator.connection?.saveData;
  let visible = false;
  let resumeAt = 0;
  let attempt = 0;

  function showState() {
    const playing = !film.paused;
    toggle.dataset.playing = String(playing);
    toggle.setAttribute('aria-label', playing ? 'Pause film' : 'Play film');
  }

  function syncPlayback() {
    const request = ++attempt;
    if (!visible || document.hidden || !wantsPlayback) {
      film.pause();
      return;
    }
    const source = portrait.matches ? '/media/finance-film-portrait.mp4' : '/media/finance-film.mp4';
    if (film.getAttribute('src') !== source) {
      resumeAt = film.currentTime;
      film.classList.remove('has-frame');
      film.src = source;
    }
    film.play().catch(() => {
      // A browser may require a gesture for autoplay. Leave the poster and play control available.
      if (request !== attempt) return;
      wantsPlayback = false;
      showState();
    });
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncPlayback();
  });
  function dispose() {
    ++attempt;
    observer.disconnect();
    events.abort();
    film.pause();
    film.removeAttribute('src');
    film.load();
    film.classList.remove('has-frame');
    toggle.hidden = true;
  }
  film.addEventListener('loadedmetadata', () => {
    if (resumeAt > 0 && resumeAt < film.duration) film.currentTime = resumeAt;
    resumeAt = 0;
  }, options);
  // Each desktop panel displays its own shot of the three-scene film.
  function positionScene() {
    const t = film.currentTime;
    const scene = t < 6.25 ? 'city' : t < 12.5 ? 'work' : 'team';
    if (film.dataset.scene !== scene) film.dataset.scene = scene;
  }
  film.addEventListener('timeupdate', positionScene, options);
  film.addEventListener('playing', () => {
    positionScene();
    film.classList.add('has-frame');
    showState();
  }, options);
  film.addEventListener('pause', showState, options);
  film.addEventListener('error', dispose, options);
  toggle.addEventListener('click', () => {
    wantsPlayback = film.paused;
    syncPlayback();
  }, options);
  motion.addEventListener('change', () => {
    wantsPlayback = !motion.matches && !navigator.connection?.saveData;
    syncPlayback();
  }, options);
  portrait.addEventListener('change', syncPlayback, options);
  document.addEventListener('visibilitychange', syncPlayback, options);
  window.addEventListener('pagehide', event => { if (!event.persisted) dispose(); }, options);
  if (import.meta.hot) import.meta.hot.dispose(dispose);
  showState();
  toggle.hidden = false;
  observer.observe(film.closest('.hero-media'));
}
