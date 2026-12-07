# create

Scaffold a new talk directory.

```sh
slidesk create mytalk
```

Prompts for a title, then scaffolds the talk directory and installs from the hub:

- the `@gouz/split` template, for multi-column layouts;
- the `@gouz/shiki` plugin, to highlight code blocks (it loads Shiki from esm.sh: online only);
- the `@gouz/maths` plugin, for LaTeX formulas with KaTeX (`$…$` inline, `$$…$$` as a block).

When the hub cannot be reached, the talk is still created and the command says how to install each addon later. Remove one you do not need with `slidesk plugin remove @gouz/shiki`.

Pressing `Ctrl-C` at the prompt aborts: nothing is created and the command exits with code `1`.

## Generated structure

```
mytalk/
├── main.md            # your slides in Markdown
├── slidesk.toml       # optional config file
├── slides/            # slide fragments (referenced via !include)
├── plugins/           # @gouz__shiki and @gouz__maths
├── themes/
│   └── default/
│       └── theme.css
└── templates/         # .sdt template files
```
