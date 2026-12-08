// first: the globals the modules below count on
import "./globals";
import refusal, { type RenderFiles } from "../utils/refusal";
import save from "../utils/save";
import { reset, tree } from "./fs";

export type { RenderFiles };

export type BrowserRenderOptions = {
  /** the XX of an XX.lang.json of the talk */
  lang?: string;
  /** use only themes/<theme>/, when the talk has several */
  theme?: string;
};

const encoder = new TextEncoder();
const TALK = "/talk";
const OUT = "/out";

let queue: Promise<unknown> = Promise.resolve();

/**
 * `slidesk/render` in a browser: builds a talk given as its files with the
 * code of the CLI, `slidesk save` on files in memory, and returns its static
 * site by path. Markdown is Bun.markdown built to WebAssembly, components run
 * in QuickJS. Run it in a worker, and stop the worker if it takes too long;
 * show the result sandboxed. One render at a time: the files are global.
 */
const render = (files: RenderFiles, options: BrowserRenderOptions = {}) => {
  const run = async () => {
    const refused = refusal(files);
    if (refused) throw new Error(refused);
    if (!("main.md" in files || "main.sdf" in files))
      throw new Error("main.md (or main.sdf) is missing");
    reset(
      Object.fromEntries(
        Object.entries(files).map(([name, data]) => [
          `${TALK}/${name}`,
          typeof data === "string" ? encoder.encode(data) : data,
        ]),
      ),
    );
    process.chdir(TALK);
    try {
      await save(
        ".",
        { target: OUT, lang: options.lang, theme: options.theme },
        { slidesk: { deployed: true, sandboxed: true } },
      );
      return tree(OUT);
    } catch (e) {
      throw new Error(e instanceof Error ? e.message : String(e));
    } finally {
      reset();
    }
  };
  const result = queue.then(run, run);
  queue = result.catch(() => undefined);
  return result;
};

export default render;
