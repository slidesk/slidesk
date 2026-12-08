// builds md-wasm/, Bun.markdown for the browser, into src/browser/bun-md.ts:
// the WebAssembly in base64, which Bun, the tests and any bundler import as is
import { $ } from "bun";

const root = new URL("..", import.meta.url).pathname;
await $`cargo build --release --target wasm32-unknown-unknown`.cwd(
  `${root}md-wasm`,
);
const wasm = await Bun.file(
  `${root}md-wasm/target/wasm32-unknown-unknown/release/bun_md_wasm.wasm`,
).bytes();
await Bun.write(
  `${root}src/browser/bun-md.ts`,
  `// built by scripts/md-wasm.ts from md-wasm/: do not edit\nexport default "${wasm.toBase64()}";\n`,
);
