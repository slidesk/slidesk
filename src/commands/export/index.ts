import { resolve } from "node:path";
import { Clipse } from "clipse";
import exportTalk from "../../core/export";
import { CliError } from "../../utils/cliError";

const TYPES = ["pdf", "pptx", "png"];

const exportCmd = new Clipse(
  "export",
  "export your presentation as a pdf, a pptx or png images",
);
exportCmd
  .addArguments([
    { name: "talk", description: "name of your talk/directory (default: .)" },
  ])
  .addOptions({
    type: {
      short: "t",
      type: "string",
      description: `export format: ${TYPES.join(", ")}`,
      default: "pdf",
      optional: true,
    },
    output: {
      short: "o",
      type: "string",
      description:
        "output file, or directory for png (default: the slugified title of your talk)",
      default: "",
      optional: true,
    },
    conf: {
      short: "c",
      type: "string",
      description: "use a specific slidesk.toml file",
      default: "",
      optional: true,
    },
    lang: {
      short: "l",
      type: "string",
      description:
        "specify the language version (per default, it will use the .lang.json file with default information)",
      default: "",
      optional: true,
    },
    notes: {
      short: "n",
      type: "boolean",
      description: "add a page with the speaker notes after each slide (pdf)",
      default: false,
      optional: true,
    },
    theme: {
      short: "T",
      type: "string",
      description: "use only this theme, when the talk has several",
      default: "",
      optional: true,
    },
  })
  .action(async (args, options) => {
    const type = options.type || "pdf";
    if (!TYPES.includes(type))
      throw new CliError(
        `${type} is not a valid export type (${TYPES.join(", ")})`,
      );
    try {
      await exportTalk(resolve(args.talk ?? ""), { ...options, type });
    } catch (e) {
      throw new CliError(e instanceof Error ? e.message : String(e));
    }
  });

export default exportCmd;
