import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/** Raised in place of process.exit so a command action stops the way it would in production. */
export class ExitError extends Error {
  constructor(readonly code?: number) {
    super(`process.exit(${code})`);
  }
}

/**
 * The addon commands resolve their install directory from process.cwd(), so the
 * tests run inside a throwaway directory and restore the real one afterwards.
 */
export const useTempCwd = () => {
  const previous = process.cwd();
  process.chdir(mkdtempSync(join(tmpdir(), "slidesk-cmd-")));
  // on macOS the temp dir is reached through a symlink, so the resolved path
  // is read back from the process rather than kept from mkdtemp
  const dir = process.cwd();
  return {
    dir,
    restore: () => {
      process.chdir(previous);
      rmSync(dir, { recursive: true, force: true });
    },
  };
};

/** Builds a real gzipped tarball whose entries live under `root`, and returns it as a Blob. */
export const makeTarball = (root: string, files: Record<string, string>) =>
  new Bun.Archive(
    Object.fromEntries(
      Object.entries(files).map(([name, content]) => [
        `${root}/${name}`,
        content,
      ]),
    ),
    { compress: "gzip" },
  ).blob();

/** A fetch stub recording the urls it was called with. */
export const recordingFetch = (
  responder: (url: string) => Response | Promise<Response>,
) => {
  const urls: string[] = [];
  const impl = async (url: string | Request) => {
    urls.push(typeof url === "string" ? url : url.url);
    return responder(typeof url === "string" ? url : url.url);
  };
  return { urls, impl };
};

/** Whether the commands see a terminal: a CI has none, a developer has one. */
export const setTerminal = (isTTY: boolean) => {
  process.stdin.isTTY = isTTY;
  process.stdout.isTTY = isTTY;
};
