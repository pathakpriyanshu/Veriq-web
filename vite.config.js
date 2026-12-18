import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const root = import.meta.dirname;
const partialsDir = resolve(root, 'partials');

// Every .html file in the project root is a page.
const pages = Object.fromEntries(
  readdirSync(root)
    .filter((f) => f.endsWith('.html'))
    .map((f) => [f.replace('.html', ''), resolve(root, f)]),
);

for (const directory of ['services', 'about']) {
  for (const entry of readdirSync(resolve(root, directory), { withFileTypes: true })) {
    if (entry.isDirectory()) {
      pages[directory + '/' + entry.name] = resolve(root, directory, entry.name, 'index.html');
    }
  }
}

// Replaces <!-- @include header.html --> with the contents of partials/header.html,
// so the header and footer live in one place but every built page is plain HTML.
function htmlPartials() {
  const include = (html) =>
    html.replace(/<!--\s*@include\s+([\w.-]+)\s*-->/g, (_, name) =>
      include(readFileSync(resolve(partialsDir, name), 'utf8')),
    );

  return {
    name: 'html-partials',
    transformIndexHtml: { order: 'pre', handler: include },
    handleHotUpdate({ file, server }) {
      if (file.replace(/\\/g, '/').includes('/partials/')) server.ws.send({ type: 'full-reload' });
    },
  };
}

export default defineConfig({
  plugins: [htmlPartials(), tailwindcss()],
  server: {
    // Allow ngrok tunnel URLs (free random and static domains) to reach the dev server.
    allowedHosts: ['.ngrok-free.dev', '.ngrok-free.app', '.ngrok.app'],
  },
  build: {
    rolldownOptions: { input: pages },
  },
});
