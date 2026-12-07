// node build.mjs
// Turns every templates/<id>.widget into public/templates/<id>.json (the file the app imports)
// and public/templates/index.json (the list the site shows). No dependencies.
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';

const SRC = 'templates';
const OUT = 'public/templates';
const MODES = ['static', 'animated', 'live'];
const MAX_CODE = 256 * 1024; // the app refuses more

const fail = (file, msg) => { throw new Error(`${file}: ${msg}`); };

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

const all = [];
for (const file of (await readdir(SRC)).filter((f) => f.endsWith('.widget')).sort()) {
  const id = file.slice(0, -'.widget'.length);
  if (!/^[a-z0-9-]{1,40}$/.test(id)) fail(file, 'name files with lowercase letters, digits and -');

  // A .widget file: a JSON block of settings, then "=== html", "=== css" and "=== js" sections.
  const [head, ...parts] = (await readFile(`${SRC}/${file}`, 'utf8'))
    .replace(/\r\n/g, '\n')
    .split(/^=== (html|css|js)[ \t]*$/m);
  const code = { html: '', css: '', js: '' };
  for (let i = 0; i < parts.length; i += 2) code[parts[i]] = parts[i + 1].trim();

  let m;
  try { m = JSON.parse(head); } catch (e) { fail(file, `settings block is not valid JSON (${e.message})`); }

  const t = {
    format: 'zamn-template',
    version: 1,
    id,
    name: String(m.name ?? '').trim(),
    description: m.description ?? '',
    author: m.author ?? '',
    size: { cols: m.size?.cols ?? 2, rows: m.size?.rows ?? 2 },
    mode: m.mode ?? 'static',
    refreshMinutes: m.refreshMinutes ?? 30,
    frameCount: m.frameCount ?? 12,
    frameIntervalMs: m.frameIntervalMs ?? 100,
    transparentBackground: m.transparentBackground ?? true,
    allowNetwork: m.allowNetwork ?? false,
    baseUrl: m.baseUrl ?? '',
    ...code,
  };

  if (!t.name || t.name.length > 60) fail(file, 'name must be 1-60 characters');
  if (!MODES.includes(t.mode)) fail(file, `mode must be one of ${MODES.join(', ')}`);
  for (const k of ['cols', 'rows']) {
    if (!Number.isInteger(t.size[k]) || t.size[k] < 1 || t.size[k] > 4) fail(file, `size.${k} must be 1-4`);
  }
  if (t.baseUrl && !t.baseUrl.startsWith('https://')) fail(file, 'baseUrl must start with https://');
  if (t.baseUrl && !t.allowNetwork) fail(file, 'baseUrl needs allowNetwork: true');
  if (t.html.length + t.css.length + t.js.length > MAX_CODE) fail(file, 'html + css + js is over 256 KB');

  await writeFile(`${OUT}/${id}.json`, JSON.stringify(t, null, 2) + '\n');
  all.push({ order: m.order ?? 1000, t });
}

// Board order: "order" in the settings (lower first), then file name.
await writeFile(`${OUT}/index.json`, JSON.stringify(all.sort((a, b) => a.order - b.order).map((x) => x.t)));
console.log(`Built ${all.length} templates into ${OUT}/`);
