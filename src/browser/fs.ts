// node:fs in the browser build: the files of the talk being rendered, in
// memory, with the few calls slidesk (and clean-css) make, all synchronous
import { posix } from "node:path";

/** The order of Array#sort on strings, as a compare function: by UTF-16 code unit. */
export const byCodeUnit = (a: string, b: string) =>
  Number(a > b) - Number(a < b);

const files = new Map<string, Uint8Array>();
const encoder = new TextEncoder();
const decoder = new TextDecoder();

const abs = (path: string) => posix.resolve(String(path));
const isDir = (path: string) => {
  const dir = abs(path).replace(/\/?$/, "/");
  for (const name of files.keys()) if (name.startsWith(dir)) return true;
  return false;
};

/** Empties the memory, then holds `entries`, by absolute path. */
export const reset = (entries: Record<string, Uint8Array> = {}) => {
  files.clear();
  for (const [name, data] of Object.entries(entries))
    files.set(abs(name), data);
};

/** The files under `dir`, by path relative to it. */
export const tree = (dir: string) => {
  const prefix = abs(dir).replace(/\/?$/, "/");
  const out: Record<string, Uint8Array> = {};
  for (const [name, data] of files)
    if (name.startsWith(prefix)) out[name.slice(prefix.length)] = data;
  return out;
};

export const read = (path: string) => files.get(abs(path));
export const write = (path: string, data: Uint8Array) => {
  files.set(abs(path), data);
};

const notFound = (path: string) =>
  Object.assign(new Error(`ENOENT: no such file or directory, '${path}'`), {
    code: "ENOENT",
  });

class Stats {
  constructor(private readonly dir: boolean) {}
  isDirectory() {
    return this.dir;
  }
  isFile() {
    return !this.dir;
  }
  isSymbolicLink() {
    return false;
  }
}

class Dirent extends Stats {
  constructor(
    readonly name: string,
    readonly parentPath: string,
    dir: boolean,
  ) {
    super(dir);
  }
}

export const existsSync = (path: string) => files.has(abs(path)) || isDir(path);

export const statSync = (path: string) => {
  if (files.has(abs(path))) return new Stats(false);
  if (isDir(path)) return new Stats(true);
  throw notFound(path);
};
export const lstatSync = statSync;

export function readdirSync(path: string): string[];
export function readdirSync(
  path: string,
  options: { withFileTypes: true },
): Dirent[];
export function readdirSync(
  path: string,
  options?: { withFileTypes?: boolean },
) {
  const dir = abs(path);
  if (!isDir(dir)) throw notFound(path);
  const prefix = dir.replace(/\/?$/, "/");
  const entries = new Map<string, boolean>();
  for (const name of files.keys()) {
    if (!name.startsWith(prefix)) continue;
    const [first, ...rest] = name.slice(prefix.length).split("/");
    entries.set(first, entries.get(first) || rest.length > 0);
  }
  const names = [...entries.keys()].sort(byCodeUnit);
  return options?.withFileTypes
    ? names.map((n) => new Dirent(n, dir, entries.get(n) ?? false))
    : names;
}

export const readFileSync = (
  path: string,
  options?: string | { encoding?: string },
) => {
  const data = files.get(abs(path));
  if (!data) throw notFound(path);
  const encoding = typeof options === "string" ? options : options?.encoding;
  return encoding ? decoder.decode(data) : data;
};

export const writeFileSync = (path: string, data: string | Uint8Array) =>
  write(path, typeof data === "string" ? encoder.encode(data) : data);

export const rmSync = (path: string) => {
  const name = abs(path);
  const prefix = name.replace(/\/?$/, "/");
  for (const key of [...files.keys()])
    if (key === name || key.startsWith(prefix)) files.delete(key);
};

export const mkdirSync = () => undefined;

/** The regular expression of a glob: `**`, `*`, `?` and `{a,b}`. */
export const globRegExp = (pattern: string) =>
  new RegExp(
    `^${pattern
      .replace(/[.+^$()|[\]\\]/g, "\\$&")
      .replace(
        /\{([^}]*)\}/g,
        (_, alts: string) => `(${alts.split(",").join("|")})`,
      )
      .replace(/\*\*\//g, "\u0000")
      .replace(/\*\*/g, ".*")
      .replace(/\*/g, "[^/]*")
      .replace(/\?/g, "[^/]")
      .replaceAll("\u0000", "(.*/)?")}$`,
  );

export const globSync = (pattern: string | string[]) => {
  const res = [pattern].flat().map((p) => globRegExp(abs(p)));
  return [...files.keys()]
    .filter((f) => res.some((re) => re.test(f)))
    .sort(byCodeUnit);
};

export default {
  existsSync,
  statSync,
  lstatSync,
  readdirSync,
  readFileSync,
  writeFileSync,
  rmSync,
  mkdirSync,
  globSync,
};
