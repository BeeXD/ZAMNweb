// Runs widget code in the browser the way the app does (HtmlDocument.build in the app), with
// window.Android stubbed. Shared by the gallery (site.js) and the developer guide (guide.js):
// classic scripts, so these top-level names are visible to the script loaded after this one.

let onWidgetOpen = null; // called with the template when a preview is tapped outside any button
const TAP_NAME = /^[A-Za-z0-9_-]{1,32}$/;

const state = {}; // template id -> its saved string; all previews of a template share it, like one widget
const frames = []; // every preview: { frame, t, inSheet }

// JSON string literal that is safe inside a <script> element.
const literal = (s) => JSON.stringify(s).replace(/</g, '\\u003c');

// The page a template runs as: the same document the app builds (HtmlDocument.build), with
// window.Android stubbed. Clicks behave like on the home screen: tap: buttons and refresh re-run
// the page, anything else opens the details.
function page(t, tap) {
  const bridge = `
var __state = ${literal(state[t.id] || '')};
window.Android = {
  getBattery: function () { return 76; },
  isCharging: function () { return false; },
  getTime: function () { return Date.now(); },
  getState: function () { return __state; },
  setState: function (s) {
    s = String(s);
    if (s.length > 16384) return false;
    __state = s;
    parent.postMessage({ zamn: 'state', value: s }, '*');
    return true;
  },
  tap: function (n) { parent.postMessage({ zamn: 'tap', name: String(n) }, '*'); }
};
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('[data-action]');
  var v = a ? a.getAttribute('data-action').trim() : '';
  e.preventDefault();
  if (v.indexOf('tap:') === 0) Android.tap(v.slice(4).trim());
  else parent.postMessage({ zamn: v === 'refresh' ? 'refresh' : 'open' }, '*');
}, true);`;
  return '<!DOCTYPE html><html><head><meta charset="utf-8">\n' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">\n' +
    '<style>html,body{margin:0;width:100%;height:100%;overflow:hidden}' +
    '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-play-state:paused!important}}</style>\n' +
    '<style>\n' + t.css + '\n</style>\n</head><body>\n' + t.html + '\n' +
    '<script>\nwindow.zamnTap = ' + (tap ? `'${tap}'` : 'null') + ';\n' + bridge + '\n</script>\n' +
    '<script>\n' + t.js + '\n</script>\n</body></html>';
}

const run = (f, tap = null) => { f.frame.srcdoc = page(f.t, tap); };

function mount(t, inSheet) {
  const frame = document.createElement('iframe');
  frame.sandbox = 'allow-scripts'; // own origin: a template can't touch this page
  frame.title = `${t.name} widget`;
  const f = { frame, t, inSheet };
  frames.push(f);
  return f;
}

addEventListener('message', (e) => {
  const f = frames.find((x) => x.frame.contentWindow === e.source);
  const msg = e.data || {};
  if (!f) return;
  if (msg.zamn === 'tap' && TAP_NAME.test(msg.name)) run(f, msg.name);
  else if (msg.zamn === 'refresh') run(f);
  else if (msg.zamn === 'open' && !f.inSheet && onWidgetOpen) onWidgetOpen(f.t);
  else if (msg.zamn === 'state' && typeof msg.value === 'string' && state[f.t.id] !== msg.value) {
    state[f.t.id] = msg.value;
    frames.filter((x) => x.t.id === f.t.id && x !== f).forEach((x) => run(x));
  }
});
