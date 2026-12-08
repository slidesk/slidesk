import { beforeAll, describe, expect, it } from "bun:test";
import { Glob } from "bun";
import nativeRender, { type RenderFiles } from "../render";

const root = new URL("../../", import.meta.url).pathname;
let browserRender: (
  files: RenderFiles,
  options?: { lang?: string },
) => Promise<Record<string, Uint8Array>>;

// the bundle itself, as slidesk/render/browser ships it
beforeAll(async () => {
  const build = Bun.spawnSync(["bun", `${root}scripts/browser.ts`]);
  if (build.exitCode !== 0) throw new Error(build.stderr.toString());
  ({ default: browserRender } = await import(
    `${root}bin/render-browser.js?${Date.now()}`
  ));
}, 60_000);

const read = async (dir: string, skip?: RegExp) => {
  const files: Record<string, Uint8Array> = {};
  for await (const name of new Glob("**/*").scan({ cwd: `${root}${dir}` }))
    if (!skip?.test(name))
      files[name] = await Bun.file(`${root}${dir}/${name}`).bytes();
  return files;
};

const langs = (files: RenderFiles) => [
  undefined,
  ...Object.keys(files)
    .filter((name) => /^[\w-]+\.lang\.json$/.test(name))
    .map((name) => name.split(".")[0]),
];

const sameAsTheCli = async (files: RenderFiles) => {
  for (const lang of langs(files)) {
    const cli = await nativeRender(files, { lang, timeout: 30_000 });
    const browser = await browserRender(files, { lang });
    expect(Object.keys(browser).sort()).toEqual(Object.keys(cli).sort());
    for (const [name, data] of Object.entries(cli))
      expect([name, new TextDecoder().decode(browser[name])]).toEqual([
        name,
        new TextDecoder().decode(data),
      ]);
  }
};

describe("slidesk/render/browser", () => {
  it("builds the demo as the CLI does, in each language", async () => {
    await sameAsTheCli(await read("demo"));
  }, 60_000);

  it("builds themes, templates, plugins and components as the CLI does", async () => {
    // but the server hook of its plugin, which no render takes
    await sameAsTheCli(
      await read("src/__fixtures__/talk", /^plugins\/demo\/demo\.mjs$/),
    );
  }, 60_000);

  it("runs a component in QuickJS, with no access to the page", async () => {
    const files = await browserRender({
      "main.md": "## a\n\n!x()",
      "components/x.mjs":
        "export default (d) => d.replace('!x()', [typeof fetch, typeof globalThis.document, typeof Bun.file, Bun.randomUUIDv7().charAt(14)].join())",
    });
    expect(new TextDecoder().decode(files["index.html"])).toContain(
      "undefined,undefined,undefined,7",
    );
  });

  it("says why a talk cannot be built", async () => {
    expect(browserRender({ "a.md": "x" })).rejects.toThrow(
      "main.md (or main.sdf) is missing",
    );
    expect(
      browserRender({ "main.md": "## a", "../x.md": "b" }),
    ).rejects.toThrow("a path relative to the talk is expected");
    expect(
      browserRender({ "main.md": "## a\n\n!include(missing)" }),
    ).rejects.toThrow("missing not found");
    // and goes on: the files of a failed render are gone
    const files = await browserRender({ "main.md": "## after" });
    expect(new TextDecoder().decode(files["index.html"])).toContain("after");
  });
});
