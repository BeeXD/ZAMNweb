# ZamnLAUNCHER templates

A static website listing widget templates. Every widget on it runs live in the browser. **Add to
ZamnLAUNCHER** opens the app on an Android phone, and the app asks before adding the widget as a new
project. The site has no backend and no dependencies, only Node 18 or later to build it.

```
node build.mjs        # templates/*.widget -> public/templates/*.json
node serve.mjs        # http://localhost:8080 (emulator: http://10.0.2.2:8080)
```

## Developer guide

`public/guide.html` (https://beexd.github.io/ZAMNweb/guide.html) is the official guide to building
widgets. Its examples are live: each `<figure class="demo">` holds its widget's code in
`<script type="text/plain" data-part="html|css|js">` tags, which `guide.js` runs at the sizes in
`data-sizes` and prints underneath, so the code shown is the code running. `runtime.js` runs widget
code the way the app does, for both the gallery and the guide. When the app's behaviour changes,
update the guide and `AI_PROMPT.md` with it.

## Community widgets

Anyone can add widgets with a pull request: see [CONTRIBUTING.md](CONTRIBUTING.md). They live in
`templates/community/<github-username>/<name>.widget`. The build sets `author` to the folder name
(ignoring any `author` in the file), gives them the id `<username>--<name>`, and lists them after
the official templates (their `order` is ignored). `.github/workflows/check.yml` runs on every pull
request: it builds, and it fails if anyone but that user adds or changes files in a user's folder.
Review the code before merging: templates run on the site (in a sandboxed iframe) and in the app.

The site's search box matches name, description and username; `@name` matches the username only,
and `?q=@name` links to one person's widgets. The app's gallery has the same search.

## Adding a template

Make `templates/<id>.widget`. The file name is the id: lowercase letters, digits and `-`. The file
starts with a JSON block of settings, followed by the code sections:

```
{
  "order": 10,
  "name": "My widget",
  "description": "One sentence shown in the details.",
  "size": { "cols": 2, "rows": 2 },
  "mode": "static"
}
=== html
<div class="w" data-action="tap:plus">+</div>
=== css
.w{position:absolute;inset:0;display:grid;place-items:center}
=== js
var s = JSON.parse(Android.getState() || '{"n":0}');
```

Then run `node build.mjs`. If a setting is wrong, the build stops and names the file.

| Setting | Default | |
|---|---|---|
| `name` | required | 1–60 characters |
| `description` | `""` | shown in the details |
| `author` | `""` | set by the build: the community folder name, or empty for official templates |
| `order` | 1000 | position on the board, lowest first (not exported) |
| `size` | 2 × 2 | cells, 1–4 each way; the board shows it at this span |
| `mode` | `static` | `static`, `animated` or `live` |
| `refreshMinutes` | 30 | `live` only; the app clamps it to 1–240 (under 15, it refreshes only while the screen is on) |
| `frameCount`, `frameIntervalMs` | 12, 100 | `animated` only; the app clamps them to 2–48 and 30–1000 |
| `transparentBackground` | `true` | |
| `allowNetwork` | `false` | lets the widget use the internet |
| `baseUrl` | `""` | an https page address the widget runs as; needs `allowNetwork` |

The code runs exactly as in the app: the same page wrapper, `data-action` values, `window.zamnTap`
and `Android.getState/setState`. See [AI_PROMPT.md](AI_PROMPT.md). In the browser, `Android.getBattery()`
returns 76 and saved state lasts until the page is reloaded.

## Hosting

Live at **https://beexd.github.io/ZAMNweb/**. Every push to `main` runs
`.github/workflows/pages.yml`, which builds the templates and publishes `public/`, so the built
`public/templates/` folder is not committed.

To host somewhere else instead, upload `public/` to any static host that serves https, such as
Cloudflare Pages or
Netlify. Run the build first, because the site and the app both read the generated `.json` files.
The app imports only from `https://` links. Debug builds can also use `http://10.0.2.2` and
`localhost`, for testing against `serve.mjs`.

## How import works

The button opens `zamnlauncher://import?src=<template URL>`. The app then does the following:

1. It downloads the file: https only, 10 s timeout, 512 KB at most.
2. It checks the file. It needs `"format": "zamn-template"` and a `version` the app knows. Numbers
   are clamped to the editor's ranges, and code can be 256 KB at most.
3. It shows the name, the source site, and whether the widget uses the internet or runs as another
   site.
4. On **Add**, it saves the widget as a new project and opens it in the editor.

A link to one widget's details: `https://<your site>/?t=<id>`.

### Template file (version 1)

`public/templates/<id>.json` holds the settings above, without `order`, plus:

```json
{ "format": "zamn-template", "version": 1, "id": "dice", "html": "…", "css": "…", "js": "…" }
```

An app that gets a higher `version` than it knows asks the user to update.
