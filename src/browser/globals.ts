// the globals slidesk counts on, set before any of its modules runs. The
// build (scripts/browser.ts) names them apart: Bun, process and Buffer of the
// page, or of the Bun running the tests, are left alone
import { Buffer as NodeBuffer } from "node:buffer";
import { posix } from "node:path";
import { Bun as BrowserBun } from "./bun";

let cwd = "/";

const browserProcess = {
  cwd: () => cwd,
  chdir: (dir: string) => {
    cwd = posix.resolve(cwd, dir);
  },
  env: {} as Record<string, string | undefined>,
  platform: "browser",
  argv: [] as string[],
  versions: {},
  nextTick: (fn: (...args: unknown[]) => void, ...args: unknown[]) =>
    queueMicrotask(() => fn(...args)),
};

Object.assign(globalThis, {
  __slidesk_Bun: BrowserBun,
  __slidesk_process: browserProcess,
  __slidesk_Buffer: NodeBuffer,
});
