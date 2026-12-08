// builds src/browser/render.ts into bin/render-browser.js, slidesk/render/browser:
// the code of the CLI, its node:fs and bun swapped for the files in memory
const root = new URL("..", import.meta.url).pathname;
const swap: Record<string, string> = {
  bun: `${root}src/browser/bun.ts`,
  fs: `${root}src/browser/fs.ts`,
  "node:fs": `${root}src/browser/fs.ts`,
  // QuickJS with its WebAssembly inlined: no file to fetch beside the bundle
  "@jitl/quickjs-wasmfile-release-sync": Bun.resolveSync(
    "@jitl/quickjs-singlefile-browser-release-sync",
    root,
  ),
};

const result = await Bun.build({
  entrypoints: [`${root}src/browser/render.ts`],
  outdir: `${root}bin`,
  naming: "render-browser.js",
  target: "browser",
  format: "esm",
  minify: true,
  banner: `/*! slidesk/render/browser (MIT). Includes the Markdown parser of Bun
(MIT, Copyright (c) Oven), a port of md4c (MIT, Copyright (c) 2016-2026 Martin
Mitáš), built to WebAssembly from md-wasm/ of slidesk, and QuickJS (MIT, Fabrice
Bellard and Charlie Gordon) through quickjs-emscripten (MIT). */`,
  // src/browser/globals.ts sets them
  define: {
    Bun: "__slidesk_Bun",
    process: "__slidesk_process",
    Buffer: "__slidesk_Buffer",
  },
  plugins: [
    {
      name: "swap",
      setup(build) {
        build.onResolve(
          { filter: /^(bun|fs|node:fs|@jitl\/quickjs-wasmfile-release-sync)$/ },
          ({ path }) => (swap[path] ? { path: swap[path] } : undefined),
        );
      },
    },
  ],
});
if (!result.success) {
  console.error(result.logs.join("\n"));
  process.exit(1);
}
for (const out of result.outputs)
  console.log(
    `${out.path.slice(root.length)} ${(out.size / 1024).toFixed(0)} KB`,
  );
