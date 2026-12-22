import { describe, expect, it } from "bun:test";
import { mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import getPresentation from "./getPresentation";

const fixture = join(import.meta.dir, "../../__fixtures__/talk");

describe("getPresentation", () => {
  it("wraps each slide in its own section", async () => {
    const html = await getPresentation(
      "## First\n\ncontent\n\n## Second\n\nmore\n",
      {},
      [],
      {},
    );
    expect(html.match(/<section/g)).toHaveLength(2);
    expect(html).toContain("First");
    expect(html).toContain("Second");
  });

  it("turns block comments into encoded speaker notes", async () => {
    const html = await getPresentation(
      "## Slide\n\nvisible\n/*\nhidden note\n*/\n",
      {},
      [],
      {},
    );
    expect(html).not.toContain("hidden note");
    expect(html).toContain('class="sd-notes"');
    expect(html).toContain("visible");
  });

  it("expands the image directive", async () => {
    const html = await getPresentation(
      "## Slide\n\n!image(pic.png,alt text,300)\n",
      {},
      [],
      {},
    );
    expect(html).toContain("<img");
    expect(html).toContain("pic.png");
  });

  it("applies the formatting components", async () => {
    const html = await getPresentation("## Slide\n\n**bold**\n", {}, [], {});
    expect(html).toContain("<strong>bold</strong>");
  });

  it("runs the custom components in order", async () => {
    const html = await getPresentation(
      "## Slide\n\n[[shout]] and [[whisper]]\n",
      {},
      [
        `${fixture}/components/shout.mjs`,
        `${fixture}/themes/dark/components/whisper.mjs`,
      ],
      {},
    );
    expect(html).toContain("SHOUTED");
    expect(html).toContain("whispered");
  });

  it("picks up a component edited since the last build", async () => {
    const dir = mkdtempSync(join(tmpdir(), "slidesk-comp-"));
    const component = join(dir, "edit.mjs");
    writeFileSync(component, 'export default (d) => d.replace("X", "v1");');
    expect(await getPresentation("## X\n", {}, [component], {})).toContain(
      "v1",
    );
    writeFileSync(component, 'export default (d) => d.replace("X", "v2");');
    expect(await getPresentation("## X\n", {}, [component], {})).toContain(
      "v2",
    );
    rmSync(dir, { recursive: true, force: true });
  });

  it("gives the language of the talk to the components", async () => {
    const dir = mkdtempSync(join(tmpdir(), "slidesk-lang-"));
    const component = join(dir, "lang.mjs");
    writeFileSync(
      component,
      'export default (d, { lang }) => d.replace("X", lang);',
    );
    const html = await getPresentation(
      "## X\n",
      {},
      [component],
      {},
      dir,
      "fr",
    );
    expect(html).toContain("fr");
    rmSync(dir, { recursive: true, force: true });
  });

  it("runs the components in QuickJS when sandboxed", async () => {
    const dir = mkdtempSync(join(tmpdir(), "slidesk-sandbox-"));
    const write = (name: string, source: string) => {
      writeFileSync(join(dir, name), source);
      return join(dir, name);
    };
    const env = { slidesk: { sandboxed: true } };
    const ok = write(
      "ok.mjs",
      'export default async (d, { lang }) => d.replace("X", typeof process + lang);',
    );
    expect(await getPresentation("## X\n", env, [ok], {}, dir, "fr")).toContain(
      "undefinedfr",
    );
    for (const [source, error] of [
      ['import fs from "node:fs"; export default () => ""', "cannot import"],
      ["export default () => 42", "returns the source, a string"],
      ["export default () => new Promise(() => {})", "never settles"],
      ["const f = () => f(); export default f", "[Ss]tack"],
    ])
      await expect(
        getPresentation("## X\n", env, [write("bad.mjs", source)], {}, dir),
      ).rejects.toThrow(new RegExp(`^bad\\.mjs: .*${error}`));
    // a refusal leaves QuickJS working
    expect(await getPresentation("## X\n", env, [ok], {}, dir, "en")).toContain(
      "undefineden",
    );
    rmSync(dir, { recursive: true, force: true });
  });

  it("runs the components from the talk directory", async () => {
    const dir = mkdtempSync(join(tmpdir(), "slidesk-cwd-"));
    const component = join(dir, "cwd.mjs");
    writeFileSync(
      component,
      'export default (d) => d.replace("X", process.cwd());',
    );
    const cwd = process.cwd();
    const html = await getPresentation("## X\n", {}, [component], {}, dir);
    expect(html).toContain(realpathSync(dir));
    expect(process.cwd()).toBe(cwd);
    rmSync(dir, { recursive: true, force: true });
  });

  it("renders a slide through the template named in its classes", async () => {
    const html = await getPresentation(
      "## Slide .[#box]\n\nbody text\n",
      {},
      [],
      { box: '<div class="box"><sd-title /><sd-content /></div>' },
    );
    expect(html).toContain('class="box"');
    expect(html).toContain("<h2>Slide </h2>");
    expect(html).toContain("body text");
  });

  it("keeps the extra classes on the section", async () => {
    const html = await getPresentation(
      "## Slide .[dark wide]\n\ntext\n",
      {},
      [],
      {},
    );
    expect(html).toContain('class="sd-slide dark wide"');
  });

  it("extracts the timer directives into data attributes", async () => {
    const html = await getPresentation(
      "## Slide\n\n//@[]90\n//@<30\n//// dropped\n\ntext\n",
      {},
      [],
      {},
    );
    expect(html).toContain('data-timer-slide="90"');
    expect(html).toContain('data-timer-checkpoint="30"');
    expect(html).not.toContain("dropped");
  });

  it("shows a code block as written: no slide split, no notes", async () => {
    const html = await getPresentation(
      "## Code\n\n```markdown\n## Inside\n\n/*\nnot a note\n*/\n```\n\n## Next\n",
      {},
      [],
      {},
    );
    expect(html.match(/<section/g)).toHaveLength(2);
    expect(html).toContain("## Inside");
    expect(html).toContain("/*");
    expect(html).not.toContain("sd-notes");
  });

  it("leaves the working directory as it was when two builds overlap", async () => {
    const dir = mkdtempSync(join(tmpdir(), "slidesk-overlap-"));
    const fast = join(dir, "fast.mjs");
    const slow = join(dir, "slow.mjs");
    writeFileSync(fast, "export default (d) => d;");
    writeFileSync(
      slow,
      "export default async (d) => { await Bun.sleep(20); return d; };",
    );
    const before = process.cwd();
    // the first one ends first: the second one restores last
    await Promise.all([
      getPresentation("## A\n", {}, [fast], {}, dir),
      getPresentation("## B\n", {}, [slow], {}, dir),
    ]);
    expect(process.cwd()).toBe(before);
    rmSync(dir, { recursive: true, force: true });
  });
});
