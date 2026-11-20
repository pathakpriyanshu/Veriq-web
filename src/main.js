import { WEB3FORMS_ACCESS_KEY } from './config.js';

/* ---------- Mobile menu ---------- */
const menuToggle = document.getElementById('menu-toggle');
const mobileMenu = document.getElementById('mobile-menu');

menuToggle?.addEventListener('click', () => {
  const open = mobileMenu.classList.toggle('hidden') === false;
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  menuToggle.querySelector('.icon-open').classList.toggle('hidden', open);
  menuToggle.querySelector('.icon-close').classList.toggle('hidden', !open);
});

mobileMenu?.querySelectorAll('a').forEach((link) =>
  link.addEventListener('click', () => {
    if (!mobileMenu.classList.contains('hidden')) menuToggle.click();
  }),
);

/* ---------- Desktop dropdowns (hover works by CSS; this adds click + keyboard) ---------- */
const navGroups = document.querySelectorAll('.nav-group');

function closeAllMenus(except) {
  navGroups.forEach((group) => {
    if (group === except) return;
    group.classList.remove('open');
    group.querySelector('.nav-trigger').setAttribute('aria-expanded', 'false');
  });
}

navGroups.forEach((group) => {
  const trigger = group.querySelector('.nav-trigger');
  trigger.addEventListener('click', () => {
    const open = !group.classList.contains('open');
    closeAllMenus(group);
    group.classList.toggle('open', open);
    trigger.setAttribute('aria-expanded', String(open));
  });
});

document.addEventListener('click', (e) => {
  if (!e.target.closest('.nav-group')) closeAllMenus();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeAllMenus();
    document.activeElement?.blur();
  }
});

/* ---------- Highlight the current page in the nav ---------- */
const currentPage = location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('header a[href]').forEach((link) => {
  const linkPage = link.getAttribute('href').split('#')[0].split('/').pop();
  if (linkPage && linkPage === currentPage && link.classList.contains('nav-link')) {
    link.classList.add('text-brand');
    link.setAttribute('aria-current', 'page');
  }
});
document.querySelectorAll('.nav-group').forEach((group) => {
  const onThisPage = [...group.querySelectorAll('a')].some(
    (a) => a.getAttribute('href').split('#')[0].split('/').pop() === currentPage,
  );
  if (onThisPage) group.querySelector('.nav-trigger').classList.add('text-brand');
});

/* ---------- Header shadow on scroll ---------- */
const siteHeader = document.querySelector('.site-header');
const updateHeader = () => siteHeader?.classList.toggle('is-scrolled', window.scrollY > 8);
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

/* ---------- Fade-up on scroll (elements with class "reveal") ---------- */
const revealEls = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target); // animate once only
        }
      });
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.1 },
  );
  revealEls.forEach((el) => revealObserver.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('is-visible'));
}

/* ---------- Horizontal card rows: arrow buttons + progress bar ---------- */
document.querySelectorAll('[data-rail]').forEach((wrap) => {
  const rail = wrap.querySelector('.rail');
  const prev = wrap.querySelector('[data-rail-prev]');
  const next = wrap.querySelector('[data-rail-next]');
  const bar = wrap.querySelector('[data-rail-progress]');
  const step = () => (rail.firstElementChild?.getBoundingClientRect().width || 300) + 24;

  const update = () => {
    const max = rail.scrollWidth - rail.clientWidth;
    if (prev) prev.disabled = rail.scrollLeft <= 4;
    if (next) next.disabled = rail.scrollLeft >= max - 4;
    if (bar) bar.style.width = `${max > 0 ? Math.max(12, ((rail.scrollLeft + rail.clientWidth) / rail.scrollWidth) * 100) : 100}%`;
  };
  prev?.addEventListener('click', () => rail.scrollBy({ left: -step(), behavior: 'smooth' }));
  next?.addEventListener('click', () => rail.scrollBy({ left: step(), behavior: 'smooth' }));
  rail.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
});

/* ---------- Footer year ---------- */
document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));

/* ---------- Forms ---------- */
async function sendForm(form) {
  if (!WEB3FORMS_ACCESS_KEY) {
    throw new Error('The form is not connected yet. Add your Web3Forms access key in src/config.js.');
  }
  const data = Object.fromEntries(new FormData(form));
  data.access_key = WEB3FORMS_ACCESS_KEY;

  const res = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(data),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.success) {
    throw new Error(json.message || 'Something went wrong. Please try again or email us directly.');
  }
}

function setStatus(el, message, type) {
  // Lighter colours when the form sits on the dark footer.
  const dark = Boolean(el.closest('footer'));
  const colours = dark
    ? { error: 'text-red-300', success: 'text-green-300', info: 'text-stone-400' }
    : { error: 'text-red-600', success: 'text-green-700', info: 'text-muted' };
  el.textContent = message;
  el.classList.remove(...Object.values(colours));
  el.classList.add(colours[type] || colours.info);
}

// Messages shown under each field, keyed by field name.
const fieldMessages = {
  name: 'Please enter your full name.',
  email: 'Please enter a valid work email address.',
  company: 'Please enter your company name.',
  country: 'Please choose your country.',
  service: 'Please choose the service you are interested in.',
  message: 'Please tell us a little about what you need (at least 20 characters).',
  consent: 'Please agree to the Privacy Policy so we can contact you.',
};

function validateField(field) {
  const errorEl = document.getElementById(`${field.name}-error`);
  const valid = field.checkValidity();
  field.setAttribute('aria-invalid', String(!valid));
  if (errorEl) {
    errorEl.textContent = valid ? '' : fieldMessages[field.name] || field.validationMessage;
    errorEl.classList.toggle('is-visible', !valid);
  }
  return valid;
}

/* Contact page form */
const contactForm = document.getElementById('contact-form');
if (contactForm) {
  const fields = [...contactForm.querySelectorAll('input:not([type=hidden]):not([name=botcheck]), select, textarea')];
  const status = contactForm.querySelector('.form-status');
  const submitBtn = contactForm.querySelector('button[type=submit]');

  // Re-check a field as the user fixes it, but only after it has been marked invalid.
  fields.forEach((field) =>
    field.addEventListener(field.type === 'checkbox' || field.tagName === 'SELECT' ? 'change' : 'input', () => {
      if (field.getAttribute('aria-invalid') === 'true') validateField(field);
    }),
  );

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const results = fields.map(validateField);
    if (results.includes(false)) {
      fields[results.indexOf(false)].focus();
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';
    setStatus(status, '', 'info');
    try {
      await sendForm(contactForm);
      contactForm.reset();
      setStatus(status, 'Thank you. Your message has been sent and we will get back to you within one business day.', 'success');
    } catch (err) {
      setStatus(status, err.message, 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Message';
    }
  });
}

/* Footer newsletter form */
document.querySelectorAll('.newsletter-form').forEach((form) => {
  const status = form.querySelector('.form-status');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = form.querySelector('input[type=email]');
    const consent = form.querySelector('input[name=consent]');
    if (!email.checkValidity()) return setStatus(status, 'Please enter a valid email address.', 'error');
    if (!consent.checked) return setStatus(status, 'Please tick the box to agree to the Privacy Policy.', 'error');

    setStatus(status, 'Subscribing...', 'info');
    try {
      await sendForm(form);
      form.reset();
      setStatus(status, 'Thanks for subscribing.', 'success');
    } catch (err) {
      setStatus(status, err.message, 'error');
    }
  });
});
