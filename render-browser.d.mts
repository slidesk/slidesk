/** The files of a talk, by path relative to the talk: `{ "main.md": "## Hello" }`. */
export type RenderFiles = Record<string, string | Uint8Array>;

export type BrowserRenderOptions = {
  /** the XX of an XX.lang.json of the talk */
  lang?: string;
  /** use only themes/<theme>/, when the talk has several */
  theme?: string;
};

/**
 * `slidesk/render` for a browser: builds a talk given as its files with the
 * code of the CLI, on files in memory, and returns the static site `slidesk
 * save` would write (`index.html`, `slidesk.css`…), by path: the same bytes.
 * Markdown is Bun's own parser built to WebAssembly, components run in
 * QuickJS (no network nor page, no import). Paths outside the talk,
 * `COMMON_DIR` and any `.mjs` but a component are refused. One render at a
 * time. Run it in a worker (it compiles WebAssembly synchronously) and stop
 * the worker when it takes too long; show the result sandboxed.
 */
declare const render: (
  files: RenderFiles,
  options?: BrowserRenderOptions,
) => Promise<Record<string, Uint8Array>>;

export default render;
