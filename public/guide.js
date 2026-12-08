// Live examples in the guide. Each <figure class="demo"> holds its widget's code in
// <script type="text/plain" data-part="html|css|js"> tags. This runs that code with runtime.js at
// every size in data-sizes, and prints the same code underneath, so what you read is what runs.
// data-grid draws the app's 4x4 tap grid over the first preview.

document.querySelectorAll('.demo').forEach((fig, i) => {
  const part = (k) => (fig.querySelector(`script[data-part="${k}"]`)?.textContent || '').trim();
  const t = { id: fig.dataset.id || `demo-${i}`, name: fig.dataset.name || 'Example', html: part('html'), css: part('css'), js: part('js') };

  const stage = document.createElement('div');
  stage.className = 'demo-stage';
  (fig.dataset.sizes || '2x2').split(' ').forEach((size, n) => {
    const [c, r] = size.split('x').map(Number);
    const box = document.createElement('div');
    box.className = 'demo-size';
    box.style.setProperty('--c', c);
    box.style.setProperty('--r', r);
    const f = mount(t, true); // true: taps outside buttons don't open anything here
    const holder = document.createElement('div');
    holder.className = 'demo-frame';
    holder.append(f.frame);
    if (n === 0 && 'grid' in fig.dataset) {
      const grid = document.createElement('div');
      grid.className = 'tap-grid';
      grid.setAttribute('aria-hidden', 'true');
      for (let k = 0; k < 16; k++) grid.append(document.createElement('i'));
      holder.append(grid);
    }
    const cap = document.createElement('span');
    cap.textContent = `${c} × ${r}`;
    box.append(holder, cap);
    stage.append(box);
    run(f);
  });

  const code = document.createElement('div');
  code.className = 'demo-code';
  for (const k of ['html', 'css', 'js']) {
    if (!t[k]) continue;
    const d = document.createElement('details');
    d.open = k !== 'css' || !t.js; // CSS starts closed when there's JS to read
    const s = document.createElement('summary');
    s.textContent = k.toUpperCase();
    const pre = document.createElement('pre');
    const c = document.createElement('code');
    c.textContent = t[k];
    pre.append(c);
    d.append(s, pre);
    code.append(d);
  }
  fig.prepend(stage);
  fig.append(code);
});

// Grid toggle for the tap-grid figure.
document.querySelectorAll('[data-toggle-grid]').forEach((b) => b.addEventListener('click', () => {
  const on = document.body.classList.toggle('hide-grid');
  b.textContent = on ? 'Show tap grid' : 'Hide tap grid';
}));
