// Click tracking labels (CCB-16). Writes a data-track name onto every link, button, accordion
// (<summary>) and form control in every page, made of page, section and label, for example
// home-hero-book-your-ai-assessment. Also gives every link to a HubSpot meetings page
// utm_source=website, utm_medium=site and utm_content=<its data-track name>, keeping any utm
// value a link already has. Safe to run again: existing names are kept.
//
//   node scripts/build-nav.mjs && node scripts/build-track.mjs
//
// Run it after build-nav.mjs (that script rewrites the menus) and after adding a page or a button.
// Elements created by scripts in the browser (the calculator, the webinar banner) are named by
// /track.js at click time with the same pattern. /track.js also sends the click events.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const MEETINGS = 'meetings-na2.hubspot.com';

function walk(dir, out = []) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    if (f.name.startsWith('.') || f.name === 'node_modules' || f.name === 'scripts') continue;
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p, out);
    else if (f.name.endsWith('.html')) out.push(path.relative(root, p).replace(/\\/g, '/'));
  }
  return out;
}

const slug = (s, words = 4) => s.toLowerCase()
  .replace(/&amp;/g, ' and ').replace(/&[a-z#0-9]+;/g, ' ').replace(/['’]/g, '')
  .replace(/[^a-z0-9]+/g, ' ').trim().split(/\s+/).filter(Boolean).slice(0, words).join('-');

export const pageKey = file => {
  const p = file.replace(/\.html$/, '').replace(/\/index$/, '');
  return p === 'index' ? 'home' : slug(p.replace(/\//g, ' '), 8);
};

const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i'));
  return m ? (m[2] ?? m[3]) : null;
};

function sectionKey(stack) {
  for (let i = stack.length - 1; i >= 0; i--) {
    const { name, id, cls } = stack[i];
    if (name === 'section' || name === 'article' || name === 'aside') {
      if (id) return slug(id, 3);
      if (cls) return slug(cls.split(/\s+/)[0], 3);
      return name;
    }
    if (name === 'nav') {
      if (/mobile/.test(cls || '') || /mobile/i.test(attr(stack[i].tag, 'aria-label') || '')) return 'mnav';
      if (stack.some(s => s.name === 'footer')) continue;
      return 'nav';
    }
    if (name === 'header') return 'header';
    if (name === 'footer') return 'footer';
  }
  return 'page';
}

function withUtm(href, track) {
  const raw = href.replace(/&amp;/g, '&');
  let u;
  try { u = new URL(raw); } catch { return href; }
  const want = { utm_source: 'website', utm_medium: 'site', utm_content: track };
  for (const [k, v] of Object.entries(want)) if (!u.searchParams.get(k)) u.searchParams.set(k, v);
  return u.toString().replace(/&/g, '&amp;');
}

const TRACKED = new Set(['a', 'button', 'summary', 'input', 'select', 'textarea']);
const SECTIONS = new Set(['section', 'header', 'footer', 'nav', 'aside', 'article']);

function label(html, file) {
  const page = pageKey(file);
  const used = new Map();
  const stack = [];
  const re = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)\b[^>]*>/g;
  let out = '', last = 0, m, count = 0, utms = 0;
  while ((m = re.exec(html))) {
    const [tag, close, rawName] = m; const name = rawName.toLowerCase();
    if (!close && (name === 'script' || name === 'style')) {
      const end = html.toLowerCase().indexOf(`</${name}>`, re.lastIndex);
      re.lastIndex = end < 0 ? html.length : end + name.length + 3;
      continue;
    }
    if (SECTIONS.has(name)) {
      if (close) { for (let i = stack.length - 1; i >= 0; i--) if (stack[i].name === name) { stack.splice(i, 1); break; } }
      else stack.push({ name, id: attr(tag, 'id'), cls: attr(tag, 'class'), tag });
      continue;
    }
    if (close || !TRACKED.has(name)) continue;
    if (name === 'input' && /^(hidden)$/i.test(attr(tag, 'type') || '')) continue;

    let track = attr(tag, 'data-track');
    let newTag = tag;
    if (!track) {
      let text = attr(tag, 'aria-label') || '';
      if (!text && (name === 'a' || name === 'button' || name === 'summary')) {
        const end = html.indexOf(`</${name}>`, re.lastIndex);
        text = html.slice(re.lastIndex, end < 0 ? re.lastIndex : end).replace(/<[^>]+>/g, ' ');
      }
      if (!slug(text)) text = attr(tag, 'title') || attr(tag, 'placeholder') || attr(tag, 'name') || attr(tag, 'id') || '';
      if (!slug(text) && name === 'a') text = (attr(tag, 'href') || '').replace(/^https?:\/\/[^/]+/, '').replace(/[?#].*$/, '') || 'link';
      if (!slug(text)) text = name;
      const base = `${page}-${sectionKey(stack)}-${slug(text)}`;
      const n = (used.get(base) || 0) + 1; used.set(base, n);
      track = n === 1 ? base : `${base}-${n}`;
      newTag = tag.replace(new RegExp(`^<${rawName}`), `<${rawName} data-track="${track}"`);
      count++;
    } else {
      used.set(track, (used.get(track) || 0) + 1);
    }
    const href = attr(newTag, 'href');
    if (name === 'a' && href && href.includes(MEETINGS)) {
      const next = withUtm(href, track);
      if (next !== href) { newTag = newTag.replace(`href="${href}"`, `href="${next}"`); utms++; }
    }
    if (newTag !== tag) { out += html.slice(last, m.index) + newTag; last = m.index + tag.length; }
  }
  return { html: out + html.slice(last), count, utms };
}

const report = [];
for (const file of walk(root)) {
  const full = path.join(root, file);
  let html = fs.readFileSync(full, 'utf8');
  const r = label(html, file);
  html = r.html;
  if (!html.includes('/track.js')) html = html.replace('</body>', '<script src="/track.js" defer></script>\n</body>');
  fs.writeFileSync(full, html);
  report.push([file, r.count, r.utms]);
}
console.log('page'.padEnd(60), 'new names'.padEnd(10), 'utm links');
for (const [f, c, u] of report) console.log(f.padEnd(60), String(c).padEnd(10), u);
