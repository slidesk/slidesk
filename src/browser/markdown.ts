import wasmBase64 from "./bun-md";

/** The options of Bun.markdown.html that md-wasm/ knows, one bit each. */
const FLAGS = {
  tables: 1,
  strikethrough: 1 << 1,
  tasklists: 1 << 2,
  autolinks: 1 << 3,
  headings: 1 << 4,
  underline: 1 << 5,
  latexMath: 1 << 6,
} as const;

export type MarkdownOptions = Partial<Record<keyof typeof FLAGS, boolean>>;

type Exports = {
  memory: WebAssembly.Memory;
  alloc(len: number): number;
  free(ptr: number, len: number): void;
  html(ptr: number, len: number, flags: number): number;
  out_len(): number;
};

let wasm: Exports | undefined;
const encoder = new TextEncoder();
const decoder = new TextDecoder();

// compiled at its first use, synchronously as Bun.markdown answers: in a
// browser, from a worker, where a module this size may be compiled so
const exports = () => {
  if (!wasm) {
    const bytes = Uint8Array.from(atob(wasmBase64), (c) => c.charCodeAt(0));
    wasm = new WebAssembly.Instance(new WebAssembly.Module(bytes))
      .exports as Exports;
  }
  return wasm;
};

/** Bun.markdown.html, by Bun's own parser built to WebAssembly (md-wasm/). */
export const html = (text: string, options: MarkdownOptions = {}) => {
  const w = exports();
  const input = encoder.encode(text);
  const ptr = w.alloc(input.length);
  new Uint8Array(w.memory.buffer, ptr, input.length).set(input);
  let flags = 0;
  for (const [name, bit] of Object.entries(FLAGS))
    if (options[name as keyof MarkdownOptions]) flags |= bit;
  const out = w.html(ptr, input.length, flags);
  w.free(ptr, input.length);
  if (!out) throw new Error("this Markdown cannot be rendered");
  return decoder.decode(new Uint8Array(w.memory.buffer, out, w.out_len()));
};
