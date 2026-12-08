# Broadframe Consulting Group website

Plain HTML + Tailwind CSS + a little JavaScript, built with Vite. No framework, no backend.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in dist/, upload anywhere (Netlify, Vercel, Cloudflare Pages, cPanel)
```

## Where things live

| What | File |
|---|---|
| Pages | `index.html`, `services.html`, `clients.html`, `about.html`, `insights.html`, `careers.html`, `contact.html`, `privacy.html`, `terms.html` |
| Shared header / footer / CTA band | `partials/header.html`, `partials/footer.html`, `partials/cta.html` (pulled into every page with `<!-- @include name.html -->`) |
| Colours and fonts | `src/style.css` (the `@theme` block) |
| Menu, dropdowns, form logic | `src/main.js` |
| Form email key | `src/config.js` |
| Images | `public/images/` |
| Hero film and footage credits | `public/media/`, with playback in `src/hero-film.js` |

## Before going live, replace

- [ ] Logo: `public/images/logo.svg` and `favicon.svg`
- [ ] Company name "Broadframe Consulting Group" (search all files)
- [ ] Key Highlights numbers on the home page (40+, 94%, 175+)
- [ ] Certification / award badges on the home page
- [ ] Leadership and advisory board names and photos (`about.html`)
- [ ] Address, email and phone (`partials/footer.html`, `contact.html`)
- [ ] Legal disclaimer at the bottom of `partials/footer.html`
- [ ] Privacy Policy and Terms (have them reviewed by a legal adviser)
- [ ] Insights articles, webinars, case studies, open roles
- [ ] Web3Forms access key in `src/config.js` (free at web3forms.com, sends form submissions to your email)
