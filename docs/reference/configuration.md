# Configuration

SliDesk uses a `slidesk.toml` file for presentation-level configuration. Values are accessible in plugins via `window.slidesk.env.KEY`, in slide content via `++KEY++`, and by SliDesk itself via the `[slidesk]` section.

```toml
[slidesk]
HTTPS=true
KEY="path/to/key.pem"
CERT="path/to/cert.pem"
PASSPHRASE="optional-passphrase"
WIDTH=1920
TITLE="My Presentation"
DOMAIN="slides.example.com"
PORT=1337
TRANSITION=300
WATCH=true
TELNET_PORT=2323
COMMON_DIR="path/to/common"
```

## HTTPS

Enable HTTPS. Requires `KEY` and `CERT`.

```toml
[slidesk]
HTTPS=true
KEY="./certs/key.pem"
CERT="./certs/cert.pem"
```

## KEY

Path to the TLS certificate key file.

## CERT

Path to the TLS certificate file.

## PASSPHRASE

Passphrase for the TLS key (if required).

## WIDTH

Used for responsive image resizing. Images are scaled relative to this original presentation width.

```toml
[slidesk]
WIDTH=1920
```

## TITLE

Content of the HTML `<title>` tag.

```toml
[slidesk]
TITLE="My Conference Talk"
```

A `$$key$$` is translated in the language of the talk (`TITLE="$$cover_title$$"`).
Without `TITLE`, the tab is named after the first `#` heading, or else the first `##`.

## DOMAIN

Override the domain used in server URLs. Default: `localhost`.

```toml
[slidesk]
DOMAIN="192.168.1.42"
```

## PORT

HTTP server port. Default: `1337`.

```toml
[slidesk]
PORT=8080
```

## TRANSITION

Slide transition animation duration in milliseconds. Default: `300`. Set to `0` to disable.

```toml
[slidesk]
TRANSITION=500
```

## WATCH

Enable or disable the file watcher. When enabled (default), editing a file triggers an automatic browser refresh.

```toml
[slidesk]
WATCH=false
```

## TELNET_PORT

Port for the telnet server. Default: `2323`.

```toml
[slidesk]
TELNET_PORT=2323
```

## COMMON_DIR

Path to a shared directory for reusing themes, plugins, templates, components, and assets across multiple presentations. It can be absolute, or relative to the talk.

Templates placed in `COMMON_DIR/templates/` (`.sdt`) are available to the talk; a template of the same name in the talk or one of its themes wins.

Plugins placed in `COMMON_DIR/plugins/` are automatically loaded alongside local plugins. The paths in their `plugin.json` (`plugins/<name>/…`) are looked up in `COMMON_DIR`, then in the talk.

`slidesk save` copies the files of `COMMON_DIR` into the export, under `-=[COMMON]=-/`, and its plugins under `plugins/`.

```toml
[slidesk]
COMMON_DIR="/home/user/slidesk-common"
```

Files in `COMMON_DIR` can be referenced with the `-=[COMMON]=-` prefix:

```
/::
add_styles: -=[COMMON]=-/theme/custom.css
::/

!image(-=[COMMON]=-/assets/logo.png)
```

## Addons

The `[addons]` section lists the addons the talk needs, one key per kind: `plugins`, `themes`, `components`, `templates`. A name like `@gouz/steps` comes from slidesk.link, a git url (`https://…`, `git@…`, with an optional `#ref`) is cloned. `slidesk install`, `slidesk present` (at launch and whenever the talk is reloaded) and `slidesk export` install those missing from the talk and leave the installed ones alone: `slidesk <kind> update` updates them.

```toml
[addons]
plugins = ["@gouz/steps", "git@github.com:someone/my-plugin.git"]
themes = ["@someone/my-theme"]
```

## Custom keys

Any key under `[slidesk]` is accessible as an environment variable:

```toml
[slidesk]
MY_CUSTOM_KEY="hello-world"
```

In slide content: `++MY_CUSTOM_KEY++` renders as `hello-world`.
In plugins: `window.slidesk.env.slidesk.MY_CUSTOM_KEY` returns `"hello-world"`.

A key at the root of `slidesk.toml` (above `[slidesk]`) is read the same way, and wins
over a key of the same name under `[slidesk]`. A key of another section is read with
its section: `++section.KEY++`.
