import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { isAbsolute, join, relative } from "node:path";
import { TOML } from "bun";
import type { SliDeskEnv } from "./types";
import { CliError } from "./utils/cliError";
import save from "./utils/save";

export type RenderFiles = Record<string, string | Uint8Array>;

export type RenderOptions = {
  /** the XX of an XX.lang.json of the talk */
  lang?: string;
  /** use only themes/<theme>/, when the talk has several */
  theme?: string;
  /** milliseconds before the build is stopped (default: 10 000) */
  timeout?: number;
};

/** Why a talk sent by someone else is refused, or undefined when it can be built. */
const refusal = (files: RenderFiles) => {
  for (const name of Object.keys(files)) {
    const segments = name.split("/");
    if (
      isAbsolute(name) ||
      name.includes("\\") ||
      segments.some((s) => s === "" || s === "." || s === "..")
    )
      return `${name}: a path relative to the talk is expected`;
    // a component runs in QuickJS; any other module would be imported
    if (
      /\.mjs$/i.test(name) &&
      !/^(themes\/[^/]+\/)?components\/[^/]+$/.test(name)
    )
      return `${name}: only the .mjs of components/ can be rendered here`;
  }
  const toml = files["slidesk.toml"];
  if (toml !== undefined) {
    let env: SliDeskEnv;
    try {
      env = TOML.parse(
        typeof toml === "string" ? toml : new TextDecoder().decode(toml),
      ) as SliDeskEnv;
    } catch {
      return "slidesk.toml cannot be read";
    }
    // the shared directory would be read from the machine that renders
    if (env.slidesk?.COMMON_DIR) return "COMMON_DIR cannot be rendered here";
  }
  return undefined;
};

const readTree = async (dir: string) => {
  const result: Record<string, Uint8Array> = {};
  const entries = await readdir(dir, { recursive: true, withFileTypes: true });
  await Promise.all(
    entries
      .filter((e) => e.isFile())
      .map(async (e) => {
        const full = join(e.parentPath, e.name);
        result[relative(dir, full).split("\\").join("/")] =
          await Bun.file(full).bytes();
      }),
  );
  return result;
};

/**
 * Builds a talk given as its files (`{ "main.md": "## Hello" }`) and returns
 * the static site `slidesk save` would write: `index.html`, `slidesk.css`…
 *
 * Meant for a server rendering talks it did not write: the paths must stay in
 * the talk, `COMMON_DIR` and any `.mjs` but a component are refused, the
 * components run in QuickJS (no file, network nor process, no import), and
 * the build runs in a process of its own, started in the talk with no
 * environment, so an `!include` cannot reach the files of the server and the
 * build is stopped after `timeout`. Raw HTML and scripts of the talk are kept:
 * show the result in a sandboxed iframe or from another domain.
 */
const render = async (files: RenderFiles, options: RenderOptions = {}) => {
  const refused = refusal(files);
  if (refused) throw new Error(refused);
  if (!("main.md" in files || "main.sdf" in files))
    throw new Error("main.md (or main.sdf) is missing");
  const root = await mkdtemp(join(tmpdir(), "slidesk-render-"));
  const talk = join(root, "talk");
  const out = join(root, "out");
  try {
    await Promise.all(
      Object.entries(files).map(([name, data]) =>
        Bun.write(join(talk, name), data, { createPath: true }),
      ),
    );
    const proc = Bun.spawn(
      [
        process.execPath,
        import.meta.path,
        out,
        options.lang ?? "",
        options.theme ?? "",
      ],
      {
        cwd: talk,
        env: { PATH: process.env.PATH ?? "" },
        stdin: "ignore",
        stdout: "ignore",
        stderr: "pipe",
        timeout: options.timeout ?? 10_000,
      },
    );
    const [code, stderr] = await Promise.all([
      proc.exited,
      new Response(proc.stderr).text(),
    ]);
    if (proc.signalCode) throw new Error("the talk took too long to render");
    if (code !== 0)
      throw new Error(stderr.trim() || "the talk cannot be built");
    return await readTree(out);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
};

// the process render starts: builds the talk of the current directory
if (import.meta.main) {
  const [out, lang, theme] = process.argv.slice(2);
  try {
    // a static site, like slidesk save: the keyboard drives it
    await save(
      ".",
      { target: out, lang: lang || undefined, theme: theme || undefined },
      // components in QuickJS: the talk's slidesk.toml cannot turn it off
      { slidesk: { deployed: true, sandboxed: true } },
    );
  } catch (e) {
    console.error(e instanceof CliError ? e.message : e);
    process.exit(1);
  }
}

export default render;
