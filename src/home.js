import { initSoftwareCarousels } from './software-carousel.js';
import { initHeroWordRotation } from './hero-word-rotation.js';
import './home.css';

initSoftwareCarousels();
initHeroWordRotation();

// Load the 3D feature only when it approaches the viewport.
const visual = document.querySelector('[data-security-visual]');
if (visual) {
  const loadModel = async () => {
    try {
      const { initSecurityModel } = await import('./security-model.js');
      await initSecurityModel(visual);
    } catch {
      // The inline shield stays visible when WebGL or the module is unavailable.
    }
  };
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        loadModel();
      }
    }, { rootMargin: '200px' });
    observer.observe(visual);
  } else loadModel();
}
