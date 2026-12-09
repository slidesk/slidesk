// the module "bun" and the global Bun in the browser build: what slidesk
// calls of them while it renders a talk, on the files of ./fs
import { parse } from "smol-toml";
import {
  byCodeUnit,
  globRegExp,
  read,
  readdirSync,
  statSync,
  tree,
  write,
} from "./fs";
import { html } from "./markdown";

const encoder = new TextEncoder();
const decoder = new TextDecoder();

class BunFile {
  constructor(readonly name: string) {}
  private data() {
    const data = read(this.name);
    if (!data)
      throw Object.assign(new Error(`ENOENT: ${this.name}`), {
        code: "ENOENT",
      });
    return data;
  }
  get size() {
    return read(this.name)?.length ?? 0;
  }
  async exists() {
    return read(this.name) !== undefined;
  }
  async bytes() {
    return this.data();
  }
  async arrayBuffer() {
    return this.data().slice().buffer;
  }
  async text() {
    return decoder.decode(this.data());
  }
  async json() {
    return JSON.parse(await this.text());
  }
}

const file = (path: string) => new BunFile(path);

const bytesOf = async (data: string | Uint8Array | ArrayBuffer | BunFile) =>
  typeof data === "string"
    ? encoder.encode(data)
    : data instanceof BunFile
      ? data.bytes()
      : new Uint8Array(data);

const writeFile = async (
  path: string,
  data: string | Uint8Array | ArrayBuffer | BunFile,
) => {
  const bytes = await bytesOf(data);
  write(path, bytes);
  return bytes.length;
};

/** Bun.Glob: the files under a directory whose relative path matches. */
export class Glob {
  private readonly re: RegExp;
  constructor(pattern: string) {
    this.re = globRegExp(pattern);
  }
  match(path: string) {
    return this.re.test(path);
  }
  *scanSync(options: string | { cwd?: string } = {}) {
    const cwd = typeof options === "string" ? options : (options.cwd ?? ".");
    try {
      if (!statSync(cwd).isDirectory()) return;
    } catch {
      return;
    }
    // sorted: a directory of the disk has no order of its own
    for (const name of Object.keys(tree(cwd)).sort(byCodeUnit))
      if (this.re.test(name)) yield name;
  }
  async *scan(options: string | { cwd?: string } = {}) {
    yield* this.scanSync(options);
  }
}

export const TOML = { parse };

/** Bun.randomUUIDv7: the milliseconds since 1970, then random bits. */
const randomUUIDv7 = () => {
  const b = crypto.getRandomValues(new Uint8Array(16));
  let now = Date.now();
  for (let i = 5; i >= 0; i--) {
    b[i] = now % 256;
    now = Math.floor(now / 256);
  }
  b[6] = 0x70 | (b[6] & 0x0f);
  b[8] = 0x80 | (b[8] & 0x3f);
  const hex = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
};

export const Bun = {
  file,
  write: writeFile,
  Glob,
  TOML,
  markdown: { html },
  randomUUIDv7,
  readdirSync,
};

export default Bun;
