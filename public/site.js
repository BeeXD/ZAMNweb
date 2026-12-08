const $ = (id) => document.getElementById(id);
const sheet = $('sheet');
const isAndroid = /Android/i.test(navigator.userAgent);
let current = null; // template open in the sheet

function facts(t) {
  const taps = [...new Set([...t.html.matchAll(/data-action\s*=\s*["']\s*tap:([A-Za-z0-9_-]{1,32})/g)].map((m) => m[1]))];
  const updates = {
    live: `Every ${t.refreshMinutes} minutes`,
    animated: `Animated, ${t.frameCount} frames`,
    static: taps.length ? 'When you press its buttons' : 'Stays as it is',
  }[t.mode];
  const rows = [
    ['Size', `${t.size.cols} × ${t.size.rows} cells`],
    ['Updates', updates],
    ['Buttons', taps.length ? taps.join(', ') : 'None'],
    ['Internet', t.allowNetwork ? 'Uses the internet' : 'Works offline'],
  ];
  if (t.baseUrl) rows.push(['Runs as', new URL(t.baseUrl).host]);
  rows.push(['Made by', t.author ? '@' + t.author : 'ZamnLAUNCHER']);
  return rows;
}

function open(t) {
  current = t;
  $('sheet-title').textContent = t.name;
  $('sheet-desc').textContent = t.description;
  $('facts').replaceChildren(...facts(t).flatMap(([k, v]) => {
    const dt = document.createElement('dt');
    const dd = document.createElement('dd');
    dt.textContent = k;
    if (k === 'Made by' && t.author) { // link to the contributor's GitHub profile
      const a = document.createElement('a');
      a.href = `https://github.com/${encodeURIComponent(t.author)}`;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = v;
      dd.append(a);
    } else dd.textContent = v;
    return [dt, dd];
  }));
  $('warn').hidden = !t.baseUrl;
  if (t.baseUrl) {
    $('warn').textContent = `This widget runs as ${new URL(t.baseUrl).host}, so it can read that site's data. Add it only if you trust that site.`;
  }

  const src = new URL(`templates/${t.id}.json`, location.href).href;
  $('add').href = `zamnlauncher://import?src=${encodeURIComponent(src)}`;
  $('add').hidden = !isAndroid;
  $('hint').textContent = isAndroid
    ? 'Opens ZamnLAUNCHER, which asks before adding anything.'
    : 'To add it, open this page on your Android phone with ZamnLAUNCHER installed.';

  for (const k of ['html', 'css', 'js']) {
    const d = $(`code-${k}`);
    d.hidden = !t[k];
    d.open = false;
    d.querySelector('code').textContent = t[k];
  }

  const f = mount(t, true);
  const stage = $('stage');
  stage.style.setProperty('--c', t.size.cols);
  stage.style.setProperty('--r', t.size.rows);
  stage.replaceChildren(f.frame);
  run(f);
  sheet.showModal();
}

onWidgetOpen = open;

sheet.addEventListener('close', () => {
  frames.splice(0, frames.length, ...frames.filter((x) => !x.inSheet));
  $('stage').replaceChildren();
  current = null;
});
sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); }); // backdrop

document.querySelectorAll('[data-copy]').forEach((btn) => btn.addEventListener('click', () => {
  navigator.clipboard.writeText(current[btn.dataset.copy]).then(
    () => { btn.textContent = 'Copied'; },
    () => { btn.textContent = 'Select the code to copy it'; },
  );
  setTimeout(() => { btn.textContent = 'Copy'; }, 1800);
}));

const tick = () => { $('clock').textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); };
tick();
setInterval(tick, 15000);

// Search: words match name, description or username; "@name" matches the username only.
// The query lives in ?q= so a search (say, one person's widgets) can be shared as a link.
const slots = []; // { li, t }
function matches(t, q) {
  if (q.startsWith('@')) return t.author.toLowerCase().includes(q.slice(1));
  return `${t.name} ${t.description} ${t.author}`.toLowerCase().includes(q);
}
function search() {
  const raw = $('q').value.trim();
  const q = raw.toLowerCase();
  let shown = 0;
  for (const { li, t } of slots) shown += !(li.hidden = !!q && !matches(t, q));
  const msg = $('board-msg');
  msg.hidden = shown > 0 || !slots.length;
  if (!msg.hidden) msg.textContent = `No widgets match “${raw}”.`;
  const url = new URL(location.href);
  if (raw) url.searchParams.set('q', raw); else url.searchParams.delete('q');
  history.replaceState(null, '', url);
}
$('q').value = new URLSearchParams(location.search).get('q') || '';
$('q').addEventListener('input', search);

fetch('templates/index.json')
  .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then((list) => {
    for (const t of list) {
      const li = document.createElement('li');
      li.className = 'slot';
      li.style.setProperty('--c', t.size.cols);
      li.style.setProperty('--r', t.size.rows);
      const label = document.createElement('button');
      label.className = 'label';
      label.textContent = t.name;
      label.addEventListener('click', () => open(t));
      const f = mount(t, false);
      li.append(f.frame, label);
      $('board').append(li);
      slots.push({ li, t });
      run(f);
    }
    search();
    // ?t=<id> opens that widget's details: a link to share one widget.
    const linked = list.find((t) => t.id === new URLSearchParams(location.search).get('t'));
    if (linked) open(linked);
  })
  .catch(() => {
    $('board-msg').hidden = false;
    $('board-msg').textContent = "The widgets didn't load. Refresh the page to try again.";
  });
