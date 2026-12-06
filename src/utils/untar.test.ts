import { describe, expect, it } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { withTempDir } from "./hub";
import { untar } from "./untar";

/** A tar of one entry with a raw header, to craft what Bun.Archive refuses to build. */
const rawTar = (name: string, type: string, body = "") => {
  const header = new Uint8Array(512);
  const put = (at: number, s: string) =>
    header.set(new TextEncoder().encode(s), at);
  put(0, name);
  put(100, "0000644\0");
  put(124, `${body.length.toString(8).padStart(11, "0")}\0`);
  put(156, type);
  put(157, type === "0" ? "" : "/etc/hosts");
  put(257, "ustar\u000000");
  put(148, "        ");
  const sum = header.reduce((a, b) => a + b, 0);
  put(148, `${sum.toString(8).padStart(6, "0")}\0 `);
  const data = new Uint8Array(Math.ceil(body.length / 512) * 512);
  data.set(new TextEncoder().encode(body));
  return new Blob([header, data, new Uint8Array(1024)]);
};

describe("untar", () => {
  it("unpacks a gzipped tarball, stripping its root directory", () =>
    withTempDir(async (dir) => {
      const tgz = await new Bun.Archive(
        { "dark/theme.json": "{}", "dark/css/a.css": "a" },
        { compress: "gzip" },
      ).blob();
      await untar(tgz, dir, 1);
      expect(readFileSync(join(dir, "theme.json"), "utf8")).toBe("{}");
      expect(readFileSync(join(dir, "css/a.css"), "utf8")).toBe("a");
    }));

  it("refuses symbolic and hard links", () =>
    withTempDir(async (dir) => {
      for (const type of ["1", "2"])
        await expect(untar(rawTar("x/link", type), dir)).rejects.toThrow(
          "link",
        );
      expect(existsSync(join(dir, "x"))).toBe(false);
    }));

  it("refuses paths escaping the target", () =>
    withTempDir(async (dir) => {
      for (const name of ["x/../../evil", "/abs", "C:/abs"])
        await expect(untar(rawTar(name, "0", "x"), dir)).rejects.toThrow(
          "path",
        );
    }));
});
