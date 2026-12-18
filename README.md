<p align="center">
  <img alt="SliDesk" src="https://raw.githubusercontent.com/slidesk/slidesk/main/docs/_media/icon.svg" width="160" />
</p>

<h1 align="center">SliDesk</h1>

<p align="center">
  <b>Markdown slides with native translations and file includes.<br/>One binary, no Vue project, no build step.</b>
</p>

<p align="center">
  <a href="https://slidesk.github.io/slidesk/demo/"><b>Live demo</b></a> ·
  <a href="https://slidesk.github.io/slidesk/">Documentation</a> ·
  <a href="https://github.com/slidesk/talk-slidesk">Example talk</a> ·
  <a href="https://slidesk.link">Addons hub</a> ·
  <a href="https://github.com/slidesk/slidesk/releases">Releases</a>
</p>

<p align="center">
  <img alt="A SliDesk talk: Markdown slides, then an edit that reloads live" src="https://raw.githubusercontent.com/slidesk/slidesk/main/docs/_media/demo.gif" width="720" />
</p>

---

Write your talk in Markdown, present it in the browser with a speaker view on your phone, let the audience follow it on theirs, and export it to PDF or PowerPoint. SliDesk is a single [Bun](https://bun.sh) binary: there is no `node_modules`, no front-end app to maintain, and nothing to configure before your first slide.

```markdown
# My talk

## Hello 👋

Each `##` starts a slide.

/*
Speaker notes, only visible in the speaker view.
*/

## Agenda .[#split]

!include(slides)
```

```sh
slidesk my-talk          # present at http://localhost:1337, with live reload
slidesk -l fr my-talk    # the same talk, in French
slidesk export my-talk   # my-talk.pdf (or -t pptx)
```

## Why SliDesk

- **Your audience follows on their phone.** SliDesk serves your talk live while you present: the room opens it, or scans a QR code on your first slide, and follows your slides as you change them, with links to click and code to copy. Only you drive it. In the room over the network, or from anywhere with [slidesk.link](https://slidesk.link). [How →](https://slidesk.github.io/slidesk/how-to/share-with-audience/)
- **One talk, many languages.** Slides hold `$$variables$$`, the words live in `en.lang.json`, `fr.lang.json`… and `--lang` picks one. No duplicated deck to keep in sync.
- **Includes.** Split a talk across files and directories with a single `!include(slides)`.
- **A real speaker view.** Current and next slide, notes, timers and checkpoints, drivable from your phone with a QR code, and only by you.
- **Bring your existing decks.** `slidesk import` turns a PowerPoint, Google Slides, Slidev or reveal.js deck into a SliDesk talk.
- **Your brand in one command.** `slidesk design https://your-company.com` makes a theme with the colours, fonts and logo of your website.
- **Share it everywhere.** Export to PDF, PPTX or PNG images, save a static site for GitHub or GitLab Pages, or host it on [slidesk.link](https://slidesk.link) in one command.
- **Present from a terminal.** `--telnet` serves a text version of your talk. Yes, really.
- **Extensible.** Themes, templates, components and plugins, shared on the [hub](https://slidesk.link).

| | Marp | Slidev | reveal.js | Typst | SliDesk |
| --- | --- | --- | --- | --- | --- |
| Authoring format | Markdown | Markdown + Vue | HTML / Markdown | Typst markup | Markdown |
| Install footprint | Node / CLI | Node project | Node project | single binary | **single binary** |
| Multi-language from one source | ✗ | ✗ | ✗ | ✗ (scriptable) | ✅ |
| Directory includes | ✗ | per file | per section | per file | ✅ |
| Audience follows on their own device | ✗ | on the network (`--remote`) | via plugin + server | ✗ | ✅ network or hosted |
| Speaker view with timers | limited | ✅ | ✅ | via pdfpc | ✅ |
| Import PowerPoint / Slidev / reveal.js | ✗ | ✗ | ✗ | ✗ | ✅ |
| Present from a terminal | ✗ | ✗ | ✗ | ✗ | ✅ |
| Theme generated from a website | ✗ | ✗ | ✗ | ✗ | ✅ |
| Code highlighting | ✅ | ✅ | ✅ | ✅ | ✅ plugin set up by `create` |
| Math (LaTeX) | ✅ | ✅ | ✅ | ✅ | ✅ plugin set up by `create` |
| Overview of all slides | ✗ | ✅ | ✅ | via pdfpc | ✅ |
| Draw on slides while presenting | ✗ | ✅ | via plugin | via pdfpc | ✗ |
| Live preview in the editor | ✅ | ✅ | ✗ | ✅ | ✗ (live reload in the browser) |
| Export slides as images | ✅ | ✅ | via DeckTape | ✅ | ✅ |

More in [Why SliDesk?](https://slidesk.github.io/slidesk/explanation/why-slidesk/)

## Install

```sh
curl -fsSL https://slidesk.link/install.sh | sh   # macOS / Linux
brew install gouz/tools/slidesk                   # macOS / Linux
bunx slidesk                                      # anywhere Bun runs
```

`slidesk upgrade` then gets the latest release.

Windows (`slidesk_windows.zip`), Linux and macOS binaries and a `.deb` package are attached to every [release](https://github.com/slidesk/slidesk/releases), and a Docker image is on Docker Hub as [`gouz/slidesk`](https://hub.docker.com/r/gouz/slidesk). See the [installation guide](https://slidesk.github.io/slidesk/tutorials/01-installation/).

## Get started

```sh
slidesk create my-talk   # scaffold a talk
slidesk my-talk          # present it, edits reload live
```

Then follow the [tutorial](https://slidesk.github.io/slidesk/tutorials/).

Or start from the [talk template](https://github.com/slidesk/talk-template): **Use this template**, push, and GitHub Actions publishes your slides on GitHub Pages, with a PDF per language.

### From an idea to a talk with your AI assistant

```sh
slidesk create my-talk && cd my-talk
slidesk design https://your-company.com   # a theme with your brand
slidesk skills                            # teach SliDesk to Claude Code
```

Or install the SliDesk plugin for Claude Code once, for every talk: the skill, and the [slidesk.link](https://slidesk.link) MCP server, which finds addons and turns a talk into a playground link.

```
/plugin marketplace add slidesk/slidesk
/plugin install slidesk@slidesk
```

Then ask: *"Write a 20-minute talk on our migration to Kubernetes, one file per chapter in `slides/`, with speaker notes and a French version."* Run `slidesk` to watch it appear, slide by slide, and `slidesk link host` to share it. Other assistants can read [llms.txt](https://slidesk.github.io/slidesk/llms.txt).

## Going further

- [VS Code extension](https://github.com/slidesk/vscode-sdf-language) for the `.sdf` syntax
- [Plugins and components](https://github.com/slidesk/slidesk-extras), and the [hub](https://slidesk.link) to share yours
- [Contributing](CONTRIBUTING.md) — issues and pull requests are welcome

## License

[MIT](LICENSE)
