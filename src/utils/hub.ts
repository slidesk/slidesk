import { mkdtemp, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { BunFile } from "bun";
import { CliError } from "./cliError";

const TIMEOUT = 60_000;

/** fetch towards slidesk.link, reporting an unreachable hub rather than a stack trace. */
export const hubFetch = async (url: string, init?: RequestInit) => {
  try {
    // a stalled network must not hang the command; an upload may take longer
    return await fetch(url, {
      signal: init?.body ? undefined : AbortSignal.timeout(TIMEOUT),
      ...init,
    });
  } catch (e) {
    if (e instanceof DOMException && e.name === "TimeoutError")
      throw new CliError(`${url} did not answer within ${TIMEOUT / 1000}s`);
    throw new CliError(`Cannot reach ${url}, check your connection`);
  }
};

/** Runs `use` in a temporary directory, removed afterwards whatever happens. */
export const withTempDir = async <T>(use: (dir: string) => Promise<T>) => {
  const dir = await mkdtemp(join(tmpdir(), "slidesk-"));
  try {
    return await use(dir);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
};

/** Packs the files of `entries` (files or directories of `cwd`) into a gzipped tarball. */
export const packTarball = async (cwd: string, entries: string[]) => {
  // the bytes, not Bun.file: Bun 1.4 archives a lazy file as an empty entry
  const files: Record<string, Uint8Array> = {};
  for (const entry of entries) {
    if (!(await stat(join(cwd, entry))).isDirectory()) {
      files[entry] = await Bun.file(join(cwd, entry)).bytes();
      continue;
    }
    const glob = new Bun.Glob("**");
    // the history of an addon kept in git, and its remote, stay local
    for await (const path of glob.scan({ cwd: join(cwd, entry), dot: true }))
      if (!/(?:^|\/)\.git(?:\/|$)/.test(path))
        files[`${entry}/${path}`] = await Bun.file(
          join(cwd, entry, path),
        ).bytes();
  }
  return new Bun.Archive(files, { compress: "gzip" }).blob();
};

/** Packs `entries` of `cwd` into a temporary gzipped tarball handed to `use`. */
export const withTarball = <T>(
  cwd: string,
  entries: string[],
  use: (tarball: BunFile) => Promise<T>,
) =>
  withTempDir(async (dir) => {
    const file = join(dir, "link.tgz");
    await Bun.write(file, await packTarball(cwd, entries));
    return use(Bun.file(file));
  });
