# install

Install the addons listed in the `[addons]` section of [`slidesk.toml`](../configuration.md#addons).

```sh
slidesk install              # the talk in the current directory
slidesk install my-talk
slidesk install -c tnt.slidesk.toml
```

```toml
[addons]
plugins = ["@gouz/steps", "git@github.com:someone/my-plugin.git"]
themes = ["@someone/my-theme"]
```

Only the addons missing from the talk are installed: those already there are left as they are, [`update`](update.md) updates them. A name like `@gouz/steps` comes from [slidesk.link](https://slidesk.link), a git url (`https://…`, `git@…`, with an optional `#ref`) is [cloned](../../how-to/manage-addons.md#install-from-a-git-repository).

| Option | Description |
| --- | --- |
| `-c, --conf <file>` | read a specific `slidesk.toml` |

An addon that cannot be installed is reported, the others are installed anyway, and the command then exits with an error.

`present` and `export` install the missing addons too: `install` gets a talk ready beforehand, after a clone or in a CI job.
