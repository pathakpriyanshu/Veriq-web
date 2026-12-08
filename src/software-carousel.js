/** Seamless, filterable carousel. The original HTML list also works without JS. */
export function initSoftwareCarousels() {
  document.querySelectorAll('[data-software-carousel]').forEach((root) => {
    const viewport = root.querySelector('[data-software-viewport]');
    const track = root.querySelector('[data-software-track]');
    const cards = [...track.children];
    const filters = [...root.querySelectorAll('[data-software-filter]')];
    const status = root.querySelector('[data-software-status]');
    const indicator = root.querySelector('[data-software-indicator]');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let offset = 0;
    let cycleWidth = 0;
    let frame = 0;
    let lastTime = 0;
    let visible = false;
    let hovered = false;
    let focused = false;
    let paused = motion.matches;
    let filter = 'all';
    let movement = null;
    let drag = null;
    let resizeWidth = 0;
    let speed = 0;
    let resumeAt = 0;
    let filterTimer;

    const smoothStep = (t) => t * t * t * (t * (t * 6 - 15) + 10);

    function updateIndicator() {
      const selected = filters.find((button) => button.getAttribute('aria-pressed') === 'true');
      indicator.style.width = `${selected.offsetWidth}px`;
      indicator.style.transform = `translateX(${selected.offsetLeft}px)`;
    }

    function clone(card) {
      const copy = card.cloneNode(true);
      copy.dataset.clone = '';
      copy.setAttribute('aria-hidden', 'true');
      track.append(copy);
      return copy;
    }

    function draw() {
      if (!cycleWidth) return;
      offset = ((offset % cycleWidth) + cycleWidth) % cycleWidth;
      track.style.transform = `translate3d(${-offset}px, 0, 0)`;
    }

    function build() {
      track.querySelectorAll('[data-clone]').forEach((card) => card.remove());
      cards.forEach((card) => { card.hidden = filter !== 'all' && card.dataset.category !== filter; });
      const active = cards.filter((card) => !card.hidden);
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      const width = active.reduce((sum, card) => sum + card.getBoundingClientRect().width + gap, 0);
      if (!width) return;
      const repetitions = Math.max(1, Math.ceil(viewport.clientWidth / width));
      const cycle = [...active];
      for (let i = 1; i < repetitions; i++) active.forEach((card) => cycle.push(clone(card)));
      cycle.forEach(clone);
      cycleWidth = width * repetitions;
      offset = 0;
      movement = null;
      draw();
      status.textContent = `${active.length} familiar tools`;
      updateIndicator();
    }

    function tick(now) {
      frame = 0;
      if (!visible || document.hidden) return;
      const delta = Math.min((now - lastTime) / 1000 || 0, 0.05);
      lastTime = now;
      if (movement) {
        const t = Math.min((now - movement.start) / 720, 1);
        const eased = smoothStep(t);
        offset += (eased - movement.progress) * movement.distance;
        movement.progress = eased;
        if (t === 1) movement = null;
      } else if (!drag) {
        const targetSpeed = !paused && !hovered && !focused && !motion.matches && now >= resumeAt ? 24 : 0;
        // Ease into and out of autoplay instead of abruptly stopping under the pointer.
        speed += (targetSpeed - speed) * (1 - Math.exp(-delta * 6));
        if (Math.abs(speed) < 0.05) speed = 0;
        offset += delta * speed;
      }
      draw();
      if (movement || speed || (!paused && !hovered && !focused && !drag && !motion.matches)) start();
    }

    function start() {
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick);
    }

    function move(direction) {
      const first = cards.find((card) => !card.hidden);
      const step = first.getBoundingClientRect().width + (parseFloat(getComputedStyle(track).columnGap) || 0);
      const remaining = movement ? movement.distance * (1 - movement.progress) : 0;
      const distance = step * direction + remaining;
      if (motion.matches) { offset += distance; draw(); return; }
      speed = 0;
      resumeAt = performance.now() + 2400;
      movement = { distance, progress: 0, start: performance.now() };
      start();
    }

    filters.forEach((button) => button.addEventListener('click', () => {
      filter = button.dataset.softwareFilter;
      filters.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
      updateIndicator();
      clearTimeout(filterTimer);
      speed = 0;
      movement = null;
      viewport.classList.add('is-switching');
      filterTimer = setTimeout(() => {
        build();
        viewport.classList.remove('is-switching');
        resumeAt = performance.now() + 450;
        start();
      }, motion.matches ? 0 : 180);
    }));
    root.querySelector('[data-software-prev]').addEventListener('click', () => move(-1));
    root.querySelector('[data-software-next]').addEventListener('click', () => move(1));
    viewport.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? -1 : 1);
    });
    viewport.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') hovered = true; });
    viewport.addEventListener('pointerleave', () => { hovered = false; start(); });
    viewport.addEventListener('focusin', () => { focused = true; });
    viewport.addEventListener('focusout', () => { focused = false; start(); });
    viewport.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;
      drag = { x: event.clientX };
      movement = null;
      speed = 0;
      viewport.classList.add('is-dragging');
      viewport.setPointerCapture(event.pointerId);
    });
    viewport.addEventListener('pointermove', (event) => {
      if (!drag) return;
      offset += drag.x - event.clientX;
      drag.x = event.clientX;
      draw();
    });
    const endDrag = () => {
      drag = null;
      resumeAt = performance.now() + 1400;
      viewport.classList.remove('is-dragging');
      start();
    };
    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);
    viewport.addEventListener('lostpointercapture', endDrag);
    document.addEventListener('visibilitychange', () => { lastTime = performance.now(); start(); });
    motion.addEventListener('change', () => {
      paused = motion.matches;
      if (motion.matches) { speed = 0; movement = null; }
      start();
    });
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      lastTime = performance.now();
      start();
    });
    observer.observe(viewport);
    new ResizeObserver(([entry]) => {
      if (entry.contentRect.width === resizeWidth) return;
      resizeWidth = entry.contentRect.width;
      build();
      start();
    }).observe(viewport);
    root.classList.add('is-enhanced');
    build();
    start();
    document.fonts.ready.then(updateIndicator);
  });
}
