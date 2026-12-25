# Changelog

All notable changes to SliDesk. Each release on GitHub takes its notes from the matching section below.

## Unreleased

### 🐛 Fixes

- `slidesk plugin search`, like `theme`, `template` and `component search`, prints the addons it found, one per line, when it runs without a terminal (a script, a CI job, an AI assistant). It showed its selection prompt there, which nobody could answer, and ran forever at full CPU.

## 2.30.0

### ✨ Features

- The GitHub and GitLab files of `slidesk deploy` install the addons listed in `slidesk.toml` and publish the PDF of the talk next to the site, `talk.pdf`, one per language. Run `slidesk deploy -t github --force` to update a talk already deployed: it overwrites the file, with your changes to it. See [Deploy to GitHub Pages](https://slidesk.github.io/slidesk/how-to/deploy-github-pages/).

### 🐛 Fixes

- `slidesk -n my-talk` and `slidesk -tn my-talk` open the talk with its speaker view: `my-talk` was read as the name of the speaker view, and the talk was not found.
- `slidesk save` no longer fails now and then on Windows (`EBUSY`) for a talk with its own `favicon.svg`: the file was written twice at the same time.
- Two builds of a talk with components that overlap no longer leave SliDesk in the directory of the talk.

### 📝 Documentation

- `slidesk save` and `slidesk link host` are no longer documented with `-n`, which they refuse: they always write the speaker view. The [static site](https://slidesk.github.io/slidesk/how-to/export-static-site/) page says that your notes are published with it.

## 2.29.0

### ✨ Features

- `slidesk install` installs the addons listed in the `[addons]` section of `slidesk.toml` that the talk lacks, ahead of time: after a clone, in a CI job. `slidesk install my-talk -c tnt.slidesk.toml` for another talk or configuration file. See [the command](https://slidesk.github.io/slidesk/reference/commands/install/).
- `slidesk export` installs the missing addons too before exporting, and does not export when one cannot be installed.

### 🐛 Fixes

- An addon of `[addons]` that cannot be installed no longer stops the others: each failure is reported, the other addons are installed, then the command fails.

## 2.28.0

### ✨ Features

- `slidesk.toml` lists the addons of a talk in an `[addons]` section, one key per kind: `plugins`, `themes`, `components`, `templates`, from slidesk.link (`@gouz/steps`) or git (`git@github.com:someone/my-plugin.git`). `slidesk present` installs the missing ones at launch and when the talk is reloaded, and leaves the installed ones alone. See [the configuration](https://slidesk.github.io/slidesk/reference/configuration/#addons).
- The Claude Code plugin has an icon.

## 2.27.2

### ✨ Features

- A plugin for Claude Code: `/plugin marketplace add slidesk/slidesk`, then `/plugin install slidesk@slidesk`. It brings the SliDesk skill and the slidesk.link MCP server, which finds addons and turns a talk into a playground link.
- The skill tells how to show a talk without installing anything: a playground link, a `/render` link to a repository, `slidesk/render` and `slidesk/render/browser`. It read Markdown with markdown-it, it is Bun.markdown.

## 2.27.1

### ✨ Features

- `slidesk/render/browser` builds a talk in a web page, the same site as `slidesk/render` byte for byte: Markdown is read by the parser of Bun compiled to WebAssembly, components run in QuickJS. See [the render API](https://slidesk.github.io/slidesk/reference/render-api/#in-the-browser).

## 2.27.0

### ✨ Features

- `slidesk/render` runs the components of a talk (its `components/` and those of its themes) in QuickJS, compiled to WebAssembly: no file, network nor process, no import, and 32 MB of memory. It refused them until now. See [the component API](https://slidesk.github.io/slidesk/reference/component-api/#rendered-by-someone-else).

## 2.26.4

### 🐛 Fixes

- `slidesk link host` and the publication of an addon send their files again: since 2.25.2, every file of the archive was empty, and a hosted talk showed a blank page.

## 2.26.3

### 🐛 Fixes

- The binaries in the release archives (`slidesk_mac.tar.gz`, `slidesk_linux-amd.tar.gz`…) are executable: no more `chmod +x` after extracting them.

## 2.26.2

### 🐛 Fixes

- A presentation shown where `localStorage` is refused (a sandboxed iframe such as the [playground](https://slidesk.link/playground) preview, some private windows) changes slides again: saving the state for the speaker view threw, and stopped the slide change.

### 🧰 Internals

- The macOS binaries are built on Linux, then signed ad hoc with `rcodesign`: a release no longer waits for a macOS runner, which GitHub cancelled after 15 minutes (the Intel one of 2.26.1 had to be built again).

## 2.26.1

### 🔒 Security

- A plugin can no longer name a file outside of the talk in `addHTMLFromFiles`, `addWS` or `addRoutes` (`../../.ssh/id_rsa`, an absolute path): such a plugin is skipped with a warning. A plugin from the hub could put any file of the speaker in the talk, then online when it is saved or hosted; `slidesk/render` could read the files of the server rendering it.

### 🐛 Fixes

- A talk built by `slidesk/render` is a static site like one saved with `slidesk save`: the keyboard drives it.

### 📝 Documentation

- [Install in one line](https://slidesk.github.io/slidesk/tutorials/01-installation/) on macOS and Linux: `curl -fsSL https://slidesk.link/install.sh | sh` puts the binary of the latest release in `~/.local/bin`.

## 2.26.0

### ✨ Features

- **[Overview of the slides](https://slidesk.github.io/slidesk/reference/commands/present/)**: press `o` while presenting to see every slide in a grid, click one to go to it; `o` or Esc closes it. `window.slidesk.overview()` opens it from a plugin.
- **[Export as images](https://slidesk.github.io/slidesk/how-to/export-pdf-pptx/)**: `slidesk export -t png` writes one 1920x1080 image per slide, and per step it reveals, into a directory named after the talk (`01.png`, `02.png`, `02-2.png`…): for a thumbnail, a social post or a blog article.
- **Code and maths from the first slide**: [`slidesk create`](https://slidesk.github.io/slidesk/reference/commands/create/) installs the `@gouz/shiki` and `@gouz/maths` plugins next to the `@gouz/split` template, and its starter talk has a slide of formulas. Remove one with `slidesk plugin remove`.
- **[`slidesk/render`](https://slidesk.github.io/slidesk/reference/render-api/)**: builds a talk given as its files and returns its static site, for a server rendering talks such as an online editor. Made for talks written by others: paths outside the talk, components and `COMMON_DIR` are refused, and the build runs in a process of its own, with no environment and a timeout.
- **[llms.txt](https://slidesk.github.io/slidesk/llms.txt)** on the documentation site, for AI assistants, and a README section to go from an idea to a talk with one.

### 🐛 Fixes

- Presentations are readable on phones: in portrait, the "rotate your device" message shows upright instead of rotating the page under it; tapping a link, a button or a field in a slide works again; the page no longer reloads when the mobile address bar shows or hides, only when the width changes.

### 📝 Documentation

- The [`slidesk skills`](https://slidesk.github.io/slidesk/reference/commands/skills/) page is in the menu of the site, the plugin hooks page says a hook that throws does not stop the others, and managing addons says which archives from the hub are refused.

### 🧰 Internals

- The documentation site is deployed in a job of its own, after the build: the deploy ran right after the upload and did not always find the site yet. It can also be deployed again by hand, without a commit.
- The smoke test of a page reconnecting to a restarted `present` waits for the page to load before checking its slide: on a slow runner (Windows), it read the slide before the page restored it from the URL.

## 2.25.2

### 🔒 Security

- Addons from the hub and `slidesk upgrade` are unpacked by Bun itself instead of the `tar` package: an archive holding a symbolic or hard link, an absolute path or a `..` is refused, and nothing outside the target directory is written.

## 2.25.1

### 🐛 Fixes

- A plugin hook that throws (`onSlideChange`, `onSpeakerViewSlideChange`) no longer stops the hooks of the other plugins, nor the touch and resize listeners: each hook runs on its own and logs its error with the plugin name.
- The speaker view loads the `addSpeakerScripts` / `addSpeakerStyles` of a plugin installed from the hub or bundled in a theme: they were requested at the wrong path (404).
- `slidesk theme remove` and `slidesk template remove` delete a theme or a template pushed without its `theme.json` / `template.json`, instead of answering "not found".
- The npm package only ships the built CLI, without the development files.

## 2.25.0

### ✨ Features

- **[Exports unroll the steps](https://slidesk.github.io/slidesk/reference/commands/export/#what-you-get)**: `slidesk export` goes through the talk like a speaker pressing "next", so a slide using a step-by-step plugin (`@gouz/steps`, `@gouz/sbs`) gives one page per revealed item, in the PDF as in the PPTX, instead of a single page. In the PPTX, the notes of a slide go with each of its steps.
- **[Speaker notes in the PDF](https://slidesk.github.io/slidesk/how-to/export-pdf-pptx/#speaker-notes)**: `slidesk export -n` adds, after the last step of each slide, a page with its `/* ... */` notes, formatting kept.
- **[Export without Chromium on macOS](https://slidesk.github.io/slidesk/reference/commands/export/#requirements)**: when no Chromium-based browser is found, `slidesk export` uses the WebKit of macOS. The PPTX is the same; the PDF is made of one image per page, without selectable text, links or bookmarks. Elsewhere, the error gives the lightest browser to install: `bunx playwright install chromium-headless-shell`.
- **Bookmarks in the PDF**: each slide title is a bookmark, to jump to a slide from the side panel of the reader.

### 🐛 Fixes

- An exported PPTX showed none of the items of a step-by-step slide: they were captured before being revealed.

## 2.24.0

### ✨ Features

- **[`--theme`](https://slidesk.github.io/slidesk/reference/options/theme/)** picks the theme to use when a talk has several in `themes/`: `slidesk -T dark my-talk`. Only `themes/dark/` is then loaded (styles, scripts, templates, components, plugins and translations), on `present`, `export`, `save` and `link host`; `save` copies no other theme, and `deploy -T dark` writes a GitHub or GitLab file that builds with it. An unknown theme stops the command and lists the available ones. Without `--theme`, every theme is loaded, as before.
- **Deploy every language**: the GitHub and GitLab Pages files generated by `slidesk deploy` install SliDesk and export the talk once per `XX.lang.json`, in its sub-folder (`…/fr/`), next to the default language at the root. They have a step, with an optional token, to install the addons from git that are not committed with the talk ([GitHub Pages](https://slidesk.github.io/slidesk/how-to/deploy-github-pages/), [GitLab Pages](https://slidesk.github.io/slidesk/how-to/deploy-gitlab-pages/)).
- **Freeze an addon installed from git**: `slidesk theme install <url>#v1.2.0` installs a branch, a tag or a commit, and its updates keep that ref ([install from a git repository](https://slidesk.github.io/slidesk/how-to/manage-addons/#install-from-a-git-repository)).
- **Templates in `COMMON_DIR`**: its `templates/*.sdt` are available to the talk, which, with its themes, overrides a template of the same name ([COMMON_DIR](https://slidesk.github.io/slidesk/reference/configuration/#common_dir)).
- **The tab is named in the language of the talk**: a `$$key$$` in `TITLE` is translated, and a talk without a `#` title is named after its first slide instead of "SliDesk".
- **The speaker view is marked with the language of the talk**, for screen readers and hyphenation.

### 🐛 Fixes

- The styles and scripts of a theme plugin are linked relatively: an export opened from disk or published in a sub-folder (GitHub Pages of a project) now loads them.
- `!include(…)` is read on the first line of a file: a `main.md` holding only `!include(slides)` no longer shows a slide titled with the directive.
- No false "image not found" warning on `save` for an image path holding a `$$key$$`, such as `assets/map-$$lang$$.png`.
- A `++KEY++` of the `[slidesk]` section of `slidesk.toml` is read, as documented, after the root of the file. The TLS settings are never written in the slides.

### ⚠️ Behaviour changes

- The deploy files no longer use an external action or CI component: run `slidesk deploy -t github --force` (or `-t gitlab`) to replace an existing one and publish every language.

## 2.23.1

### 🐛 Fixes

- **`slidesk --help`** lists the options and the `talk` argument of `present`, the command run when no other is given: it only showed `--help` and `--version`.

## 2.23.0

### ✨ Features

- **[`slidesk upgrade`](https://slidesk.github.io/slidesk/reference/commands/upgrade/)** upgrades SliDesk to its latest release, the way it was installed: `brew upgrade` for Homebrew, or it replaces the Linux or macOS binary (`.deb` included, with `sudo` when it is not writable). The out-of-date warning points to it. On Windows and with `bunx`, it says what to do instead.
- **Install an addon from its git repository**: `slidesk theme install https://github.com/someone/my-theme.git`, for plugins, components, templates and themes, with your own `git` (private repositories work). The clone keeps its `.git`: `slidesk theme update my-theme` and `slidesk update` force-pull it, dropping local changes ([manage addons](https://slidesk.github.io/slidesk/how-to/manage-addons/#install-from-a-git-repository)).
- **A theme translates its own templates**: its `XX.lang.json` files, in `themes/<theme>/`, are used in the language of the talk, or else in the theme's default one. The talk overrides a key of its theme, and `--lang` accepts the languages of the talk and of its themes ([translations of a theme](https://slidesk.github.io/slidesk/reference/syntax/internationalisation/#translations-of-a-theme)).
- **The speaker notes are translated**: a `$$key$$` in the notes follows the language of the slides.
- **Formatting in a translation**: a sentence is translated as a whole, its bold, italic, inline code and links written in Markdown in the value ([formatting in a translation](https://slidesk.github.io/slidesk/reference/syntax/internationalisation/#formatting-in-a-translation)).

### ⚠️ Behaviour changes

- A translation is rendered as inline Markdown: its `*`, `_`, `` ` `` and `[…](…)` become formatting, and `&` and `<` are escaped. A value that would become a list, a heading or several paragraphs (`1. Introduction`, `# Title`) is inserted as written, and HTML in a value is kept.

### 🔒 Security

- `slidesk <kind> push` leaves the `.git` of an addon out of what it sends to slidesk.link: its `.git/config` may hold a token.

### 🐛 Fixes

- **An unknown option** (`slidesk --foo`) printed a stack trace: it prints `unknown option --foo, see "slidesk present --help"` and exits with 1.
- **`slidesk generate-completion`** failed with `writeFileSync is not a function`: it writes the completion script and sources it from `.zshrc` or `.bashrc` again.
- The tab title is the text of the first heading: a formatted one showed its tags, `Mon <em>talk</em>`.

### 📝 Documentation

- [Host your own slidesk.link](https://slidesk.github.io/slidesk/how-to/self-host-slidesk-link/): the GitHub OAuth app, the environment, the Docker image or Bun, and `--slidesk-link-url`.
- The installation guide says how to upgrade, for each way SliDesk is installed.

## 2.22.3

### 🐛 Fixes

- **The speaker view opens the presentation again**: its button opened `http://index.html/`, taking the page for a domain, since 2.16.0. It opens the presentation next to the speaker view, with `present`, on slidesk.link and from a saved site.

### 📝 Documentation

- [Share with the audience](https://slidesk.github.io/slidesk/how-to/share-with-audience/): the room follows the talk on their own phone, over the network or on slidesk.link, and only the speaker drives it.

## 2.22.2

### 🔒 Security

- **The `PASSPHRASE` of the TLS key no longer reaches the pages**: `slidesk.js` carries the configuration of the talk to every viewer of `present`, and into the site `save` exports, and the passphrase went with it, as did the paths of `KEY` and `CERT`. Only the server reads them now. A talk exported before keeps its passphrase: export it again, and change the passphrase if the site was public.

## 2.22.1

### 🔒 Security

- **A plugin's `addWS` handler can tell the speaker's messages apart**: any viewer can write to the websocket, and a message for a plugin reached its handler whoever sent it. The handler now gets `{ canSend }` as its third argument, `true` only for the speaker ([create plugins](https://slidesk.github.io/slidesk/how-to/create-plugins/)). A handler that acts on the speaker's behalf, such as one running a command, checks it.

## 2.22.0

### ✨ Features

- **[`slidesk design <url>`](https://slidesk.github.io/slidesk/reference/commands/design/)** creates a theme from a website: its background, text and primary colours (headings take the primary one), its fonts and its logo as a watermark at the bottom right of the slides. `--local` downloads the fonts into the theme, so it works offline.

### 📝 Documentation

- [Maths](https://slidesk.github.io/slidesk/reference/syntax/maths/): LaTeX formulas with the new `@gouz/maths` plugin (KaTeX, offline), and the comparison tables say so.

### 🧰 Internals

- The release finds the Homebrew formula pull request right after its creation: it looked it up through GitHub's search, which missed it for 2.20.2 and 2.21.0, and the formula had to be merged by hand.

## 2.21.0

### ✨ Features

- **`slidesk update`** updates every addon of the talk installed from slidesk.link; `slidesk update plugins` (or `components`, `themes`, `templates`) one kind only. An addon that fails is reported and the others are updated anyway.
- **Keyboard**: Space, Page Up / Page Down, Home / End (first / last slide) and `b` or `.` (black screen) join the arrows and `f`. In the speaker view, the same keys drive the talk and ↑ / ↓ scroll the notes. The keyboard plugin can take over any of them with its `keyboard.json`.

### ⚠️ Behaviour changes

- **Components are installed as `components/user__name.mjs`**, so that `slidesk update` knows where they come from. A component installed by an older SliDesk (`components/name.mjs`) is left alone by `update`: install it again once with `slidesk component install user/name`, which also removes the old copy.
- `slidesk create` refuses a directory that is not empty, instead of overwriting its `main.md` and slides.
- In telnet, a slide is reached with its number **then Enter**, as the docs said: a digit used to jump at once, so slides 10 and up could not be reached.
- An image path containing `)` is no longer read whole: `!image(...)` stops at the first `)`, so that two images on one line stay two images.

### 🔒 Security

- **`present` no longer serves private files of the talk** to the network: hidden files and directories (`.git`, `.env`, `.npmrc`…), `.toml` files (with `PASSPHRASE`), `.pem` and `.key` files, and the `KEY` / `CERT` files answer 404.
- **`save` no longer exports them** either, nor `link.yml`: a deploy published `.env.local`, `.npmrc`, TLS keys or `.github/`. If a talk was deployed before, deploy it again, and revoke any secret it held.
- `slidesk link login` only accepts the token of the login it started: a page open at the same time could log the CLI in to another account. This needs slidesk.link to hand back the login state; `--with-token` works in any case.
- The speaker notes are no longer printed on the audience's telnet terminal.

### 🐛 Fixes

- **Fullscreen**: `f` left fullscreen at once, the page reloading on the resize it caused.
- Keys typed in a field, a contenteditable or the xterm plugin, and Cmd / Ctrl / Alt shortcuts (Cmd+F…) are left alone; a held key moves one slide only.
- A link to a slide that no longer exists (one removed while presenting) or an old `#slug` link showed no slide at all: the closest slide is shown.
- Speaker view: ↑ / ↓ scroll the notes from where they are, a new slide shows its notes from the top, and a corrupted `localStorage` no longer stops it.
- **Windows**: `present --open` and `link login` could not open the browser (`start` is not a program); without any browser, the URL is printed instead. `!include` inside an included directory finds its files.
- `link login` says what it does: the URL to open, "already logged in", "logged in".
- Requests to slidesk.link give up after 60 s instead of hanging; an update whose download is broken keeps the installed addon; a search with `#`, `?` or `/` works.
- `save` with a relative path runs the components of the talk; components run from the talk directory.
- `slidesk create "My Talk"` puts the split template into `my-talk/` instead of a stray `My Talk/`, keeps the letters of accented names (`Démo` → `demo`, not `dmo`), and keeps the talk when slidesk.link cannot be reached.
- `!image(...)`: `$$` and `$&` kept as written, two images on one line, quotes in the alt text.
- In telnet, Enter sent as `\r\0` (macOS and BSD telnet) is understood.

### 📝 Documentation

- The keyboard shortcuts, `window.slidesk` (`first()`, `last()`, `black()`, `keys`, `ignoreKey()`), the telnet keys and the websocket actions match the code; a page for `slidesk update`.

### 🧰 Internals

- The tests no longer depend on the order of their files (the console spy is preloaded), and the smoke test waits for the page instead of fixed delays.

## 2.20.3

### 🐛 Fixes

- **A `$$` in a slide is kept as written**: `$$E = mc^2$$` (LaTeX math with a KaTeX or MathJax plugin), `echo $$` or `$&` were turned into `$E = mc^2$`, `$` and `#SECTIONS#`. Titles, template blocks, translations and plugin html had the same problem.
- A `$$key$$` without translation stays visible as written, instead of becoming `$key$`.

### 📝 Documentation

- [An online demo](https://slidesk.github.io/slidesk/demo/), itself a SliDesk talk, in English and [in French](https://slidesk.github.io/slidesk/demo/fr/) from the same source.
- The comparison tables include Typst.

### 🧰 Internals

- The release merges the Homebrew formula pull request with retries: merging it right after its creation failed for 2.20.2.

## 2.20.2

### 🐛 Fixes

- **Code blocks are shown as written**: a `## ` inside a fenced code block no longer starts a new slide, and `!include(...)`, `/* notes */` and `!image(...)` inside it are no longer run. Showing SliDesk syntax on a slide used to split it or break the build.
- A talk given as an absolute path, or outside the working directory (`../talk`), works with every command: `present` and `export` did not find it, and `save` dropped its included slides.
- `slidesk skills` writes nothing unless both skills could be downloaded.
- A `++section++` variable that points to a whole section of `slidesk.toml` is shown as json instead of `[object Object]`.

### 📝 Documentation

- A new README, with a demo GIF, an example, the comparison with Marp, Slidev and reveal.js, and install instructions for every platform.
- The npm package has a description, keywords and a homepage.

### 🧰 Internals

- SliDesk is clean on SonarCloud: every promise is handled, values coming from the network are sanitized before being logged, regexes without risky backtracking, smaller functions in the import scanner, and independent loading (plugins, included files…) runs in parallel.
- `bun run demo:gif` records the README demo.

## 2.20.1

### ⚠️ Behaviour changes

- `save` and `link host` follow the `[slidesk]` section of `slidesk.toml` again (title, transition, `COMMON_DIR`…): since 2.16.0, exported and hosted talks ignored it.
- A `--conf` file that does not exist, an invalid `slidesk.toml` and a `--lang` without its `.lang.json` are errors (exit code 1), instead of being silently ignored.
- A `++KEY++` missing from the configuration stays visible on the slide, with a warning, instead of disappearing.

### 🔒 Security

- `import` refuses an archive that expands beyond 500 MB: a 1 MB crafted `.pptx` used to take 2 GB of memory.
- `import` keeps only the file name of a `.pptx` media, so a crafted name cannot write outside the talk on Windows.
- Websocket messages only call functions defined on `window.slidesk`.

### 🐛 Fixes

- **Windows**: talks saved with CRLF line endings no longer merge an included slide into the previous one.
- `++KEY++` variables: a line with two `++` that are not a variable (`C++ vs C++`, `i++; j++` in code) lost the text between them.
- `present --telnet` crashed the whole talk when `HTTPS` was on; the telnet version now follows each rebuild too, and prints a TLS client command when `KEY` / `CERT` are set, since a plain `telnet` cannot connect then.
- A page that cannot reach its websocket (an export served over http, or a page left open after `present` quit) no longer polls every 5 ms forever: each slide change used to add three endless loops.
- Pages reconnect when `present` is restarted, and reload to show the new build.
- `present` reads `slidesk.toml` again on every change: editing the title, the transition or the timers no longer needs a restart.
- `COMMON_DIR` works as an absolute path, as documented; the files of its plugins (`addHTMLFromFiles`, `addRoutes`, `addWS`) are looked up in it, and `save` exports its files and plugins, which were missing.
- The PDF export no longer adds pages after the slides for the html that plugins inject.
- An invalid `slidesk.toml` is reported in one line naming the file, instead of a stack trace.
- An `!image(...)` whose file does not exist is reported with a warning instead of becoming a broken image without notice.

### 🧰 Internals

- The smoke tests drive a headless browser too (an exported page served over http, a page left open while `present` restarts) and count the pages of a PDF export.
- A flaky watcher test is stabilized, and the plugin loaders no longer import each other.

## 2.20.0

### ⚠️ Behaviour changes

- A command that fails now prints why and **exits with code 1** (it used to exit with 0 in many cases): unknown addon, unreachable hub, broken talk, existing deploy file…
- `save`, `export` and `link host` **fail on a broken talk** (missing or looping `!include`, …) instead of producing an "ERROR" presentation. `present` still shows that page while you fix the talk.
- `save` refuses a target that is the talk or one of its parents, and a non-empty directory that is not a previous export (no `index.html`).
- `deploy` keeps an existing `.github/workflows/slidesk.yml`, `.gitlab-ci.yml` or `link.yml`; pass `--force` to replace it.
- `slidesk skills` installs `.claude/skills/slidesk/SKILL.md` and `.claude/skills/slidesk-addons/SKILL.md`, where Claude Code loads them. The `.claude/skills/slidesk.md` and `slidesk.link.md` files of older versions can be deleted.
- Addon messages are lowercase (`plugin @gouz/steps installed`) and `push` takes a `name` argument for every kind.

### 🔒 Security and data safety

- `save -t ..` (or any parent of the talk) deleted that whole directory, the talk included. Fixed.
- The slidesk.link token (`~/.slidesk`) is stored readable by its owner only; tokens stored by older versions are tightened on their next use.
- Only the speaker (same machine, or the speaker token) can drive a talk over the websocket; `link host` prints separate audience and speaker urls.
- Addon names are validated, so an install or a removal cannot escape its directory.
- `push` and `link host` pack into a temporary directory: a `link.tgz` of yours is no longer overwritten, and nothing is left behind on failure.
- The served files are resolved from the url path, and websocket messages that are not json are ignored.

### ✨ Features

- **Windows**: a `slidesk_windows.zip` binary is published with each release.
- `addRoutes` and `addWS` plugin hooks are reloaded while presenting, like the slides and components.
- `deploy --force`.
- `link login` works even when port 1337 is taken (by a running presentation, for instance).

### 🐛 Fixes

- On Windows, `!include` read no file and every talk came out empty.
- `present` quits on `q`, Ctrl-C and Ctrl-D, and frees its port; Ctrl-C used to leave the server running.
- `present` no longer crashes on a `plugin.json` being written (empty, half-typed, or naming a file that does not exist yet): the plugin is skipped with a warning until it is valid.
- An `!include` loop (e.g. `!include(.)` in `main.md`) is reported instead of hanging, and a missing include is named.
- One save triggers one rebuild, a slow build no longer replaces a newer one, and edited components are reloaded.
- `update` keeps the installed addon when the new version cannot be downloaded, and `install` reports hub errors instead of extracting an error page.
- `component remove @author/name` finds the component.
- `link host` reports a failing hub instead of printing its error page as an url.
- An unreachable hub is reported in one line instead of a stack trace.
- `save` no longer copies `components/` into the export, and its source filters no longer drop files such as `digit`.
- `slidesk create` aborts cleanly when its prompt is interrupted.
- The out-of-date notice is a sentence, and the check for it no longer delays the command.

### 🧰 Internals

- Plugins, themes, templates and components share one implementation of install, remove, update, search and push.
- Type-checking, then smoke tests of the compiled binary on Linux, macOS and Windows, run in CI.

## Earlier versions

See the [GitHub releases](https://github.com/slidesk/slidesk/releases).
