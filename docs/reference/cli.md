# CLI overview

```
slidesk [options] [arguments]

Subcommands:
  create      scaffold a new talk
  plugin      plugin management
  component   component management
  link        interact with slidesk.link
  template    template management
  theme       theme management
  design      create a theme from a website
  update      update the addons installed from slidesk.link
  install     install the addons listed in slidesk.toml
  deploy      create CI/CD deploy files
  save        export presentation as HTML + assets
  export      export presentation as a pdf or a pptx file
  import      turn a pptx, Google Slides, slidev or reveal.js deck into a talk
  present     serve your presentation (default)
  skills      add AI skills for your presentations
  upgrade     upgrade SliDesk to its latest release

Options:
  -h, --help                show help
  -v, --version             show version
  --slidesk-link-url <url>  custom hub URL (default: https://slidesk.link)

Arguments:
  talk  directory of your talk
```

The `talk` argument is a directory containing `main.sdf` or `main.md`. If omitted, SliDesk uses the current directory.

A command that fails prints the reason and exits with code `1`.

`present` is the default subcommand — you can omit it:

```sh
slidesk my-talk              # same as: slidesk present my-talk
slidesk -tn my-talk          # present with telnet + notes
```
