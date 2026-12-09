# Write a talk with Claude

The SliDesk plugin for [Claude Code](https://claude.com/claude-code) teaches
Claude SliDesk, in every project: it writes your talks, finds the addons they
need and shows you the slides as a link.

## Install the plugin

In Claude Code:

```
/plugin marketplace add slidesk/slidesk
/plugin install slidesk@slidesk
```

The plugin follows the `main` branch of SliDesk: `/plugin` updates it.

## What it brings

- **The SliDesk skill**: the syntax, the CLI, `slidesk.toml`, themes,
  templates, components, plugins, speaker notes, translations. Claude reads
  it when you work on a talk.
- **The slidesk.link MCP server** (`https://slidesk.link/mcp`), with its tools:

| Tool | What Claude does with it |
|---|---|
| `search_addons`, `get_addon` | finds plugins, themes, templates and components on the [hub](use-hub-slidesk-link.md) |
| `get_install_command`, `install_addon` | gives you the `slidesk <kind> install @user/name` command to run |
| `preview_talk` | turns the files of a talk into a link to the [playground](https://slidesk.link/playground): the slides, editable, in your browser |
| `render_link` | gives the link that shows a talk of a public GitHub, GitLab or Codeberg repository |

## Write a talk

Ask, for instance:

> Write a 20-minute talk on our migration to Kubernetes, one file per
> chapter in `slides/`, with speaker notes and a French version.

Claude writes `main.md`, the chapters and the `.lang.json` files. Run
`slidesk` in the directory to watch the talk with live reload, or ask
Claude for a preview link: it opens the talk in the playground, nothing to
install. The files travel in the link itself, nothing is stored on
slidesk.link.

Your talk is in a public repository? Ask for its link: it looks like
[slidesk.link/render/github.com/slidesk/talk-slidesk](https://slidesk.link/render/github.com/slidesk/talk-slidesk).

## Without the plugin

- **In one project only**: [`slidesk skills`](../reference/commands/skills.md)
  writes the skills in `.claude/skills/` of the current directory.
- **The MCP server alone**, in Claude Code:
  `claude mcp add --transport http slidesk-addons https://slidesk.link/mcp`.
  Other MCP clients take the same URL.
- **Other assistants** can read [llms.txt](https://slidesk.github.io/slidesk/llms.txt)
  and the [skill](https://raw.githubusercontent.com/slidesk/slidesk/main/SKILL.md).
