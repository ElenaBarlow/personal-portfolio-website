// Prerenders the app into build/index.html after `vite build`.
// Run as the final build step: the client build must already exist in ./build
// and the SSR bundle in ./build-server.
import fs from 'node:fs';
import path from 'node:path';

const { render } = await import('../build-server/entry-server.mjs');
const html = render();

const indexPath = path.resolve('build/index.html');
const template = fs.readFileSync(indexPath, 'utf8');

const marker = '<div id="root"></div>';
if (!template.includes(marker)) {
  throw new Error('prerender: <div id="root"></div> not found in build/index.html — already injected?');
}
if (!html || html.length < 1000) {
  throw new Error(`prerender: render() returned suspiciously little markup (${html?.length ?? 0} bytes)`);
}

fs.writeFileSync(indexPath, template.replace(marker, `<div id="root">${html}</div>`));
console.log(`prerendered ${(html.length / 1024).toFixed(0)}KB of markup into build/index.html`);
