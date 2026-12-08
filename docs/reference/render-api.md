# Render API

`slidesk/render` builds a talk from its files, without a CLI: for a server that
renders talks, such as an online editor.

```ts
import render from "slidesk/render";

const site = await render(
  {
    "main.md": "## $$hello$$\n\n!include(slides)",
    "slides/01-intro.md": "## Intro",
    "en.lang.json": '{ "default": true, "translations": { "hello": "Hello" } }',
    "fr.lang.json": '{ "translations": { "hello": "Bonjour" } }',
  },
  { lang: "fr" },
);

site["index.html"]; // Uint8Array
```

It returns, by path, the static site [`slidesk save`](commands/save.md) would
write: `index.html`, `slidesk.css`, `slidesk.js`, `notes.html`, and the files of
the talk's themes and plugins. It runs on [Bun](https://bun.sh), like SliDesk.

## Options

| Option | Default | |
|---|---|---|
| `lang` | the default language | the `XX` of an `XX.lang.json` |
| `theme` | every theme | use only `themes/<theme>/` |
| `timeout` | `10000` | milliseconds before the build is stopped |

## A talk written by someone else

`render` is meant for talks you did not write:

- every path must stay in the talk: no absolute path, no `..`;
- components (`.mjs`) run in QuickJS: no file, network nor process, no import;
- a `COMMON_DIR` in `slidesk.toml` is refused, it would be read from your machine;
- the build runs in a process of its own, started in the talk with no
  environment variable: an `!include` cannot read the files of your server nor
  its secrets, and the build is stopped after `timeout`.

A refused or broken talk rejects with an `Error` that says why.

The raw HTML and the scripts of the talk are kept, as in a presentation: show
the result in an `<iframe sandbox="allow-scripts">`, without
`allow-same-origin`, or from a domain of its own, never from the origin of your
application.

Limit the size of what you accept and how often: `render` does not.

## In the browser

`slidesk/render/browser` is the same build for a web page: the same files in,
the same site out, byte for byte. Markdown is read by the parser of Bun,
compiled to WebAssembly, and components run in QuickJS.

```ts
// render.worker.ts
import render from "slidesk/render/browser";

onmessage = async ({ data }) => postMessage(await render(data.files, { lang: data.lang }));
```

Call it in a Web Worker: it compiles WebAssembly synchronously, which browsers
allow only there. It has no `timeout`: stop a talk that never ends with
`worker.terminate()`. The talk is read from the files given, nothing else: an
`!include` reads no other file.
