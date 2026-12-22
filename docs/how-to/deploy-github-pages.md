# Deploy to GitHub Pages

Generate the workflow, then in the settings of the repository, choose **GitHub Actions** as the source of **Pages**:

```sh
slidesk deploy -t github my-talk
```

It writes `.github/workflows/slidesk.yml`, which installs SliDesk and the addons of the talk, saves it, exports its PDF and publishes both on each push to `main`: the PDF is at `https://<user>.github.io/<repo>/talk.pdf`.

To start from a talk already set up this way, use the [talk template](https://github.com/slidesk/talk-template): **Use this template**, then pick **GitHub Actions** as the source of **Pages**.

## A talk in several languages

The talk is published in its default language at the root of the site, and once per `XX.lang.json` in a sub-folder: `https://<user>.github.io/<repo>/en/`, `…/fr/`. Each sub-folder has its own `talk.pdf`.

## A talk with several themes

Pick the theme to publish when generating the workflow:

```sh
slidesk deploy -t github -T dark my-talk
```

Each `slidesk save` and `slidesk export` of the workflow then uses only `themes/dark/`, see [`--theme`](../reference/options/theme.md).

## Addons

The addons listed in the [`[addons]` section](../reference/configuration.md#addons) of `slidesk.toml` need not be committed with the talk: the workflow installs the missing ones with [`slidesk install`](../reference/commands/install.md) before the build.

For an addon in a private git repository, create a token that can read it (a fine-grained token with **Contents: read**), save it as the `ADDONS_TOKEN` secret of the talk's repository, and uncomment the **Read the private addons** step:

```yaml
      - name: Read the private addons
        run: git config --global url."https://x-access-token:${{ secrets.ADDONS_TOKEN }}@github.com/".insteadOf "https://github.com/"
```
