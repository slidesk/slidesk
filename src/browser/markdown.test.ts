import { describe, expect, it } from "bun:test";
import { Glob } from "bun";
import { html } from "./markdown";

// the options slidesk renders slides and speaker notes with
const slides = {
  tables: true,
  strikethrough: true,
  tasklists: true,
  autolinks: true,
  headings: false,
  underline: true,
  latexMath: true,
};
const notes = { ...slides, headings: true };

const root = new URL("../../", import.meta.url).pathname;
const corpus = async () => {
  const texts: string[] = [];
  for (const dir of ["docs", "demo", "src"])
    for await (const file of new Glob("**/*.md").scan(`${root}${dir}`)) {
      const text = await Bun.file(`${root}${dir}/${file}`).text();
      texts.push(text, ...text.split(/\n(?=## )/));
    }
  return texts;
};

// every construct, mixed: tables, lists, HTML, entities, links, unicode
const BITS = [
  "# T",
  "## Héllo 👋 .[cover #split]",
  "| a | b |\n|---|:-:|\n| `x|y` | **z** |",
  "- [ ] todo\n- [x] done\n  1. sub",
  "~~gone~~ ~one~",
  "_under_ *em* __strong__ ***both***",
  "https://slidesk.link/a?b=c&d=e www.x.org mail@x.org",
  "$x^2$ and $$key$$",
  "<div class=x>\n\n**md**\n\n</div>",
  "<script>alert(1)</script>",
  "&amp; &copy; &#x27; &#169; &bogus;",
  '[ref][r]\n\n[r]: /u "t"',
  '![img](a b.png "t")',
  "```js\nconst a = 1 < 2;\n```",
  "    indented code",
  "> quote\n> > nested",
  "a  \nhard break\\\nagain",
  "\t  spaces　",
  "<!-- c -->",
  "* * *",
  "Setext\n===",
  "1) one\n2) two",
  "[[wiki]] [^1]\n\n[^1]: note",
];
const generated = () => {
  let seed = 42;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) % 2 ** 31;
    return seed / 2 ** 31;
  };
  return Array.from({ length: 2000 }, () =>
    Array.from(
      { length: 1 + Math.floor(rnd() * 6) },
      () => BITS[Math.floor(rnd() * BITS.length)],
    ).join(rnd() < 0.5 ? "\n\n" : "\n"),
  );
};

describe("the Bun.markdown of the browser", () => {
  // when Bun is upgraded and this fails, copy src/md of the new Bun into md-wasm/md
  it("renders as the Bun.markdown running the tests", async () => {
    const texts = [...(await corpus()), ...generated()];
    expect(texts.length).toBeGreaterThan(2000);
    for (const text of texts)
      for (const options of [slides, notes])
        expect(html(text, options)).toBe(Bun.markdown.html(text, options));
  });
});
