import { resolve } from "node:path";
import { Clipse } from "clipse";
import { ensureAddons } from "../../utils/addon";
import loadEnv from "../../utils/loadEnv";

const { log } = console;

const installCmd = new Clipse(
  "install",
  "install the addons listed in slidesk.toml",
);
installCmd
  .addGlobalOptions({
    "slidesk-link-url": { type: "string", default: "https://slidesk.link" },
  })
  .addArguments([
    { name: "talk", description: "name of your talk/directory (default: .)" },
  ])
  .addOptions({
    conf: {
      short: "c",
      type: "string",
      description: "use a specific slidesk.toml file",
      default: "",
      optional: true,
    },
  })
  .action(
    async (args, opts: { conf?: string; "slidesk-link-url"?: string }) => {
      const talkdir = resolve(args.talk ?? ".");
      const env = await loadEnv(talkdir, { conf: opts.conf ?? "" });
      const installed = await ensureAddons(
        env.addons,
        talkdir,
        opts["slidesk-link-url"],
      );
      if (!installed) log("nothing to install");
    },
  );

export default installCmd;
