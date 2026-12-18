# veriQ consultancy website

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

- [ ] Key Highlights numbers on the home page (40+, 94%, 175+)
- [ ] Leadership and advisory board names and photos (`about.html`)
- [ ] Address, email and phone (`partials/footer.html`, `contact.html`)
- [ ] Legal disclaimer at the bottom of `partials/footer.html`
- [ ] Privacy Policy and Terms (have them reviewed by a legal adviser)
- [ ] Insights articles, webinars, case studies, open roles
- [ ] Web3Forms access key in `src/config.js` (free at web3forms.com, sends form submissions to your email)

## Homepage modules

The homepage follows Hero → Why veriQ → Key Highlights → What We Do → Software → Founders → Data Security → Contact. Shared sections live in `partials/why-veriq.html`, `partials/what-we-do.html`, `partials/software.html`, `partials/founders.html`, and `partials/data-security.html`. Homepage styling is in `src/home.css`; the services overview uses `src/what-we-do.css` and a staggered two-column directory that stacks on mobile. Each heading links to a page under `services/`.

The Data Security section links to the article at `/about/data-security/`, also accessible through the desktop/mobile About Us menu, the About page and the footer. Its inline SVG illustration and article styles live in `src/data-security.css`. The copy follows the existing NDA, controlled-access and client-system commitments; review it against your actual engagement procedures when those change.

- Replace `public/images/team/founder.png` and `cofounder.png` with the real portraits; update names in `partials/founders.html`. Stock photos are placeholders, with sources in the adjacent `CREDITS.txt`.
- Edit the software list and its category attributes in `partials/software.html`. Wordmarks are text so they stay local and render without third-party image requests. Carousel behavior is in `src/software-carousel.js`. It supports filters, arrows, touch dragging, keyboard navigation and reduced motion; automatic scrolling pauses on hover or keyboard focus.
- The original Three.js shield in `src/security-model.js` loads near the viewport and pauses offscreen. An inline SVG stays visible if WebGL is unavailable. No external model files are needed.
- Display fonts: IBM Plex Serif; body: IBM Plex Sans, with system fallbacks. WOFF2 files and their license live in `public/fonts/`; font declarations live in `src/fonts.css`. Brand colors remain in `src/style.css`.
- Shared SVG arrows live in `partials/icon-arrow-*.html`. Software filters use an animated underline; the carousel fades on category changes and eases between manual navigation and autoplay. All motion respects the reduced-motion preference.

The Why veriQ section uses its own Inter typography and layout in `src/why-veriq.css`. Its copy and three principles live in `partials/why-veriq.html`; the shield model remains independent. The section font and license are bundled locally.
