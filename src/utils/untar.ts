import { mkdir } from "node:fs/promises";
import { dirname, join, resolve, sep } from "node:path";
import { CliError } from "./cliError";
import { MAX_UNZIPPED } from "./unzip";

const BLOCK = 512;
// hard links and symbolic links could point outside the target directory
const LINK_TYPES = new Set(["1", "2"]);

/** Throws if a header of the tar announces a link; only reads the headers. */
const rejectLinks = (tar: Uint8Array) => {
  const ascii = new TextDecoder("latin1");
  for (let offset = 0; offset + BLOCK <= tar.length; ) {
    const header = tar.subarray(offset, offset + BLOCK);
    if (header.every((b) => b === 0)) return;
    const type = String.fromCharCode(header[156]);
    if (LINK_TYPES.has(type))
      throw new CliError("the archive holds a link, it is not installed");
    // a size above 8 GiB is base-256 encoded (high bit set): never an addon
    if (header[124] & 0x80) throw new CliError("the archive is too large");
    const size = Number.parseInt(ascii.decode(header.subarray(124, 136)), 8);
    if (Number.isNaN(size)) throw new CliError("the archive is corrupted");
    offset += BLOCK + Math.ceil(size / BLOCK) * BLOCK;
  }
};

/** The path of an entry once its first `strip` segments are removed; throws on an escape. */
const safePath = (name: string, strip: number) => {
  if (/^([/\\]|[a-zA-Z]:)/.test(name))
    throw new CliError(`the archive holds an absolute path: ${name}`);
  const segments = name.replaceAll("\\", "/").split("/");
  if (segments.includes(".."))
    throw new CliError(`the archive holds a path outside of it: ${name}`);
  return segments
    .filter((s) => s !== "" && s !== ".")
    .slice(strip)
    .join("/");
};

/**
 * Unpacks the regular files of a tar or tar.gz into `dest`, dropping the first
 * `strip` path segments. Links and paths escaping `dest` are refused.
 */
export const untar = async (data: Blob, dest: string, strip = 0) => {
  let tar = await data.bytes();
  if (tar[0] === 0x1f && tar[1] === 0x8b) tar = Bun.gunzipSync(tar);
  // ponytail: inflated in memory, a stream if archives ever grow past the cap
  if (tar.length > MAX_UNZIPPED) throw new CliError("the archive is too large");
  rejectLinks(tar);
  const root = resolve(dest);
  for (const [name, file] of await new Bun.Archive(tar).files()) {
    const path = safePath(name, strip);
    if (!path) continue;
    const target = resolve(join(root, path));
    if (!target.startsWith(root + sep))
      throw new CliError(`the archive holds a path outside of it: ${name}`);
    await mkdir(dirname(target), { recursive: true });
    await Bun.write(target, file);
  }
};
