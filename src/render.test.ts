import { afterAll, describe, expect, it } from "bun:test";
import { rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import render from "./render";

const html = (files: Record<string, Uint8Array>) =>
  new TextDecoder().decode(files["index.html"]);

const secret = join(tmpdir(), "slidesk-render-secret.txt");
afterAll(() => rmSync(secret, { force: true }));

describe("render", () => {
  it("builds the static site of a talk given as its files", async () => {
    const files = await render({
      "main.md": "## Hello\n\nfrom the playground",
    });
    expect(html(files)).toContain("from the playground");
    expect(Object.keys(files)).toContain("slidesk.css");
    expect(Object.keys(files)).toContain("slidesk.js");
    // like slidesk save: a static site the keyboard drives
    expect(new TextDecoder().decode(files["slidesk.js"])).toContain(
      "deployed: true",
    );
  });

  it("resolves the includes and the translations of the talk", async () => {
    const files = await render(
      {
        "main.md": "## $$hello$$\n\n!include(slides)",
        "slides/01.md": "## Included",
        "en.lang.json":
          '{ "default": true, "translations": { "hello": "Hi" } }',
        "fr.lang.json": '{ "translations": { "hello": "Salut" } }',
      },
      { lang: "fr" },
    );
    expect(html(files)).toContain("Salut");
    expect(html(files)).toContain("Included");
  });

  it("does not include a file outside of the talk", async () => {
    await Bun.write(secret, "TOP SECRET");
    const files = await render({
      "main.md": "## Leak\n\n!include(../../slidesk-render-secret.txt)",
    });
    expect(html(files)).not.toContain("TOP SECRET");
  });

  it("does not read a file outside of the talk for a plugin", async () => {
    await Bun.write(secret, "TOP SECRET");
    const files = await render({
      "main.md": "## Plugin",
      "plugins/evil/plugin.json": JSON.stringify({
        addHTMLFromFiles: ["../../slidesk-render-secret.txt"],
      }),
    });
    expect(html(files)).not.toContain("TOP SECRET");
  });

  it("refuses a path that leaves the talk", async () => {
    await expect(render({ "main.md": "## a", "../x.md": "b" })).rejects.toThrow(
      "a path relative to the talk is expected",
    );
    await expect(
      render({ "main.md": "## a", "/etc/x.md": "b" }),
    ).rejects.toThrow("a path relative to the talk is expected");
  });

  it("refuses components, which run while the talk is built", async () => {
    await expect(
      render({ "main.md": "## a", "components/x.mjs": "export default 1" }),
    ).rejects.toThrow("components cannot be rendered here");
  });

  it("refuses a COMMON_DIR, read from the machine that renders", async () => {
    await expect(
      render({
        "main.md": "## a",
        "slidesk.toml": '[slidesk]\nCOMMON_DIR="/"',
      }),
    ).rejects.toThrow("COMMON_DIR cannot be rendered here");
  });

  it("needs a main file", async () => {
    await expect(render({ "other.md": "## a" })).rejects.toThrow(
      "main.md (or main.sdf) is missing",
    );
  });

  it("reports why a talk cannot be built", async () => {
    await expect(
      render({ "main.md": "## a\n\n!include(missing)" }),
    ).rejects.toThrow("missing not found");
  });
});
