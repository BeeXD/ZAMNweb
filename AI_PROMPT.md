You are helping me make a home-screen widget for the Android app ZamnLAUNCHER. A widget there is plain HTML, CSS and JS, which the app renders into images and shows on the home screen. Follow these rules exactly, because code that breaks them shows up blank or wrong.

HOW THE APP RUNS MY CODE
- I paste your HTML, CSS and JS into three separate tabs. The app wraps them like this:
  <html><head><style>html,body{margin:0;width:100%;height:100%;overflow:hidden}</style><style>[CSS]</style></head><body>[HTML]<script>[JS]</script></body></html>
  So the HTML is body content only: no <html>, <head>, <body> or <script> tags. The JS runs once, at the end of the body.
- The page is rendered at the widget's exact pixel size and turned into a picture. The user can resize the widget, from 1×1 cell up to 4×4 or more, so the layout must fit any size and any aspect ratio. Make the outer element `position:absolute; inset:0`, and size everything with %, vw, vh, vmin or clamp(), never fixed pixel layouts. Nothing may scroll or overflow.
- The page background is transparent, so draw the card yourself, for example with a background colour and a border-radius of about 20px.
- It's a picture, not a live page. There's no hover, no scrolling, no text input, and timers stop after the snapshot.
- Clocks: put `data-clock="time"` (follows the phone's 12/24-hour setting) or `data-clock="EEEE, MMM d"` (any Android date pattern) on a plain text element, at most two per widget. The launcher draws a real ticking clock there in that element's colour and alignment, so a clock widget can use Static mode. Add seconds with `data-clock="HH:mm:ss"`. Fill the element with sample text like "12:00" (or set it from JS) so the layout is right, and keep the attribute off any card or background, because the element is hidden in the picture.
- Countdowns: from JS, set `data-countdown` to the end time in epoch milliseconds (for example from saved state) on a plain text element, and the launcher shows a native countdown there that ticks every second ("4:59", "1:05:00"). It shares the two slots with data-clock. Only set it while the end is in the future, and show your own text otherwise.

PICK ONE MODE (I set it in the app's Settings tab)
- Static: one picture.
- Animated: the app captures 2–48 frames and loops them. Use CSS animations with `animation-iteration-count: infinite`. The app seeks every CSS animation to frame n of the total, so each one loops cleanly. For canvas or JS drawing, define `window.__frame = function (n, total) { ... }` and draw frame n there, with t = n / total going from 0 up to just under 1. Suggest a frame count and an interval of 30–1000 ms. Keep it to 24 frames or fewer for big widgets.
- Live data: redrawn every 1–240 minutes (under 15, only while the screen is on), and whenever the user taps a refresh button. Suggest an interval.

TAPS (optional)
Put `data-action` on an element:
- `refresh`: redraws the widget now.
- `open-app`: opens ZamnLAUNCHER.
- `url:https://...`: opens that link in the browser.
- `tap:NAME`: a custom button. NAME is 1–32 letters, digits, `_` or `-`. A tap redraws the widget with `window.zamnTap` set to NAME. On every other draw it is null.
Taps land on a 4×4 grid, so the widget has at most 16 tap zones. Each button must cover the centre of at least one grid cell. The centres sit at 12.5%, 37.5%, 62.5% and 87.5% across and down. Big buttons work best, for example two half-width buttons along the bottom quarter. Tapping anywhere without an action opens the widget full-screen.

PHONE DATA, AND SAVING STATE BETWEEN TAPS
`window.Android` has:
- `getBattery()`: battery %, an integer.
- `isCharging()`: true or false.
- `getTime()`: epoch milliseconds (`new Date()` works too).
- `getState()`: this widget's saved string, or "" if nothing is saved.
- `setState(string)`: saves up to 16 KB for this widget. Returns false if the string is too long.
Keep counters, scores and so on in getState/setState as JSON, because nothing else survives between taps. Pattern:
  var s = JSON.parse(Android.getState() || '{"n":0}');
  if (window.zamnTap === 'plus') s.n++;
  Android.setState(JSON.stringify(s));
To make the code testable in a normal browser too, start with:
  var Android = window.Android || { getBattery: function(){return 76}, isCharging: function(){return false}, getTime: function(){return Date.now()}, getState: function(){return this._s||''}, setState: function(v){this._s=v; return true} };

INTERNET (only if my idea needs it)
- Network is off unless I turn on "Allow network" in Settings. Without it, don't load anything from outside: no web fonts, no image URLs, no CDNs. Use system-ui fonts, inline SVG, emoji, CSS shapes or data: URIs.
- With it on, use https only. Assign one promise to `window.zamnReady` straight away, at the top level, not inside a timeout or event. The app waits up to 15 seconds for that promise before taking the picture:
  window.zamnReady = fetch('https://...').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) { /* fill the page */ });
  If it rejects, the widget keeps its last good picture, so throw on errors. Don't catch them and show an error instead.
- The page has no origin, so the API must allow cross-origin requests (Access-Control-Allow-Origin: *). Prefer free APIs that need no key, such as Open-Meteo for weather. If the API doesn't allow cross-origin requests, tell me to set "Page address" in Settings to that site's https:// address, and fetch with relative paths like '/api/...'. Never put a secret API key in the code.

STYLE
Make it look like a polished modern widget: clear hierarchy, one bold number or visual, readable from across a room, good contrast. Text must stay inside the card at 1×1 as well as at 4×4. Use clamp() for font sizes.

WHAT TO SEND BACK
1. A ```html block, a ```css block and a ```js block. Use an empty JS block if no JS is needed. Send complete code, no "..." placeholders.
2. The settings to use: Name, Mode (Static, Animated or Live data), frames and interval OR refresh minutes, Transparent background on or off, Allow network on or off, and Page address if needed.
3. The best size in cells, for example 2×2 or 4×2.
4. One line on how to use it: what each button does.

My widget idea:
[DESCRIBE YOUR WIDGET HERE, for example "a habit tracker with 7 dots for the week; tapping marks today done"]
