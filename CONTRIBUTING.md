# Add your widget

Anyone can add a widget to the gallery. It shows up on https://beexd.github.io/ZAMNweb/ and in the
ZamnLAUNCHER app's Template gallery, credited to your GitHub username, and people can find it by
searching `@yourname`.

## 1. Make the file

Fork this repo and add one file:

```
templates/community/<your-github-username>/<widget-name>.widget
```

- The folder must be your GitHub username exactly (for example `templates/community/octocat/`).
  A check on your pull request makes sure the folder matches the account that opened it, so nobody
  can publish under your name and you can't publish under someone else's.
- The file name is lowercase letters, digits and `-`, for example `habit-dots.widget`.
- Put as many widgets in your folder as you like.

A `.widget` file is a JSON block of settings, then the code:

```
{
  "name": "Habit dots",
  "description": "Seven dots for the week. Tap to mark today done.",
  "size": { "cols": 2, "rows": 1 },
  "mode": "static"
}
=== html
<div class="w" data-action="tap:done">…</div>
=== css
.w{position:absolute;inset:0;border-radius:22px;background:#222;color:#fff}
=== js
var s = JSON.parse(Android.getState() || '{"days":[]}');
```

The settings are listed in the [README](README.md#adding-a-template). `author` and `order` are set
for you: the author is your folder name, and community widgets are listed after the official ones.

## 2. Build it the way the app does

The [developer guide](https://beexd.github.io/ZAMNweb/guide.html) explains everything below with live examples.

- Make it fit any size: the outer element is `position:absolute; inset:0`, and sizes use `%`,
  `vmin` or `clamp()`. Users resize widgets from 1×1 up.
- Tap actions, saved state, live clocks (`data-clock`), countdowns (`data-countdown`), animation
  and live data are all explained in [AI_PROMPT.md](AI_PROMPT.md), the same rules the app follows.
  Pasting that file into an AI chat and describing your widget at the end is a fast way to get a
  working first version.
- No outside files unless `"allowNetwork": true`, and then https only. Never put an API key in the code.

## 3. Test it

Needs Node 18 or later, nothing to install:

```
node build.mjs     # checks every file and stops with the file name if something is wrong
node serve.mjs     # http://localhost:8080 shows your widget running, next to the others
```

Click its name to see the details sheet. Press its buttons. Resize the browser.

## 4. Open a pull request

Open a pull request to `main` with just your folder. The check runs the build and the username
rule. A maintainer then reviews the code and merges it. Once it's merged, the site updates in about a
minute, and the app shows it the next time someone opens the Template gallery.

## What gets merged

Widgets have to be useful or fun, work offline unless they really need the internet, and be your own
work. They can't track people, mine anything, load ads, send data anywhere the description doesn't
mention, or copy someone else's design or brand. Maintainers can ask for changes, or remove a widget
later if it breaks or misbehaves.

To change or remove your widget, open another pull request that edits or deletes your file.
