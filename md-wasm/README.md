# Bun.markdown in WebAssembly

The browser build of SliDesk (`slidesk/render/browser`) renders Markdown with
this: `src/md` of Bun 1.4.5, the parser behind `Bun.markdown`, built to
WebAssembly, so a talk rendered in a browser is the HTML the CLI writes.

- `md/`: Bun's crate as it is, but for its terminal renderer (`ansi_renderer.rs`
  and the `pub use` of it in `root.rs`)
- `shims/`: the `bun_core`, `bun_alloc` and `bun_collections` functions it calls,
  copied from Bun where the output depends on them
- `wasm/`: `html(ptr, len, flags)`, the options of `Bun.markdown.html` as bits

`bun scripts/md-wasm.ts` builds it into `src/browser/bun-md.wasm` (Rust and the
`wasm32-unknown-unknown` target needed), and `src/browser/markdown.test.ts`
checks it renders as the `Bun.markdown` of the Bun running the tests: when Bun
is upgraded and it fails, copy `src/md` of the new Bun into `md/` again.
