# Deploy to GitLab Pages

Generate the pipeline:

```sh
slidesk deploy -t gitlab my-talk
```

It writes `.gitlab-ci.yml`, whose `pages` job installs SliDesk and the addons of the talk, saves it, exports its PDF (`talk.pdf`, at the root of the site) and publishes both on each push to the default branch. After the job completes, your slides are available under `Deploy > Pages` in your GitLab project.

## A talk in several languages

The talk is published in its default language at the root of the site, and once per `XX.lang.json` in a sub-folder: `…/en/`, `…/fr/`. Each sub-folder has its own `talk.pdf`.

## A talk with several themes

Pick the theme to publish when generating the pipeline:

```sh
slidesk deploy -t gitlab -T dark my-talk
```

Each `slidesk save` and `slidesk export` of the pipeline then uses only `themes/dark/`, see [`--theme`](../reference/options/theme.md).

## Addons

The addons listed in the [`[addons]` section](../reference/configuration.md#addons) of `slidesk.toml` need not be committed with the talk: the job installs the missing ones with [`slidesk install`](../reference/commands/install.md) before the build, and git for those installed from a repository.

For an addon in a private repository, create a token that can read it (a project or personal access token with `read_repository`), save it as the masked `ADDONS_TOKEN` CI/CD variable of the talk's project, and uncomment the line:

```yaml
    - git config --global url."https://oauth2:${ADDONS_TOKEN}@gitlab.com/".insteadOf "https://gitlab.com/"
```
