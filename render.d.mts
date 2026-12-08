/** The files of a talk, by path relative to the talk: `{ "main.md": "## Hello" }`. */
export type RenderFiles = Record<string, string | Uint8Array>;

export type RenderOptions = {
  /** the XX of an XX.lang.json of the talk */
  lang?: string;
  /** use only themes/<theme>/, when the talk has several */
  theme?: string;
  /** milliseconds before the build is stopped (default: 10 000) */
  timeout?: number;
};

/**
 * Builds a talk given as its files and returns the static site `slidesk save`
 * would write (`index.html`, `slidesk.css`…), by path. Refuses paths outside
 * the talk, `COMMON_DIR` and any `.mjs` but those of `components/`, which run
 * in QuickJS (no file, network nor process, no import); the build runs in a
 * process of its own. Raw HTML and scripts are kept: show the result sandboxed.
 * Requires Bun.
 */
declare const render: (
  files: RenderFiles,
  options?: RenderOptions,
) => Promise<Record<string, Uint8Array>>;

export default render;
