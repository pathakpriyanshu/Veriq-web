/** Vertical word rolls using the browser's native Web Animations API. */
export function initHeroWordRotation() {
  const hero = document.querySelector('.finance-hero');
  if (!hero) return;

  const sequences = {
    smarter: ['Finance.', 'Strategies.', 'Numbers.'],
    stronger: ['Businesses.', 'Foundations.', 'Financials.'],
  };
  const rows = [...hero.querySelectorAll('[data-hero-word]')].map((element) => ({
    element,
    next: element.parentElement.querySelector('.hero-word-next'),
    words: sequences[element.dataset.heroWord],
  }));
  if (!rows.length || rows.some(({ element, next }) => !element.animate || !next)) return;

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let timer;
  let animations = [];
  let visible = true;
  let pageActive = true;
  let wordIndex = 0;
  let blue = false;

  // Commit the selected words before cancelling, including when paused mid-roll.
  function settle() {
    rows.forEach(({ element, next, words }) => {
      element.textContent = words[wordIndex];
      element.dataset.tone = blue ? 'blue' : 'black';
      next.textContent = '';
    });
    animations.forEach((animation) => animation.cancel());
    animations = [];
  }

  function pause() {
    clearTimeout(timer);
    timer = undefined;
    settle();
  }

  function schedule(callback, delay) {
    if (timer !== undefined || motion.matches || document.hidden || !visible || !pageActive) return;
    timer = setTimeout(() => { timer = undefined; callback(); }, delay);
  }

  function rotate() {
    wordIndex = (wordIndex + 1) % rows[0].words.length;
    blue = !blue;
    rows.forEach(({ element, next, words }, index) => {
      next.textContent = words[wordIndex];
      next.dataset.tone = blue ? 'blue' : 'black';
      const timing = {
        duration: 650,
        delay: index * 90,
        easing: 'cubic-bezier(.22, 1, .36, 1)',
        fill: 'forwards',
      };
      animations.push(
        element.animate([
          { transform: 'translateY(0)', opacity: 1, filter: 'blur(0px)' },
          { transform: 'translateY(-110%)', opacity: 0, filter: 'blur(5px)' },
        ], timing),
        next.animate([
          { transform: 'translateY(110%)', opacity: 0, filter: 'blur(5px)' },
          { transform: 'translateY(0)', opacity: 1, filter: 'blur(0px)' },
        ], timing),
      );
    });
    schedule(() => {
      settle();
      schedule(rotate, 2800);
    }, 650 + (rows.length - 1) * 90);
  }

  function resume() {
    pause();
    if (motion.matches) {
      wordIndex = 0;
      blue = false;
      settle();
    } else schedule(rotate, 2800);
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      resume();
    }).observe(hero);
  }
  document.addEventListener('visibilitychange', resume);
  motion.addEventListener('change', resume);
  window.addEventListener('pagehide', () => { pageActive = false; pause(); });
  window.addEventListener('pageshow', () => { pageActive = true; resume(); });
  resume();
}
