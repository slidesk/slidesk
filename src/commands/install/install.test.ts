import { afterEach, beforeEach, describe, expect, it, spyOn } from "bun:test";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  ExitError,
  makeTarball,
  recordingFetch,
  useTempCwd,
} from "../../__testing__/addons";
import { captured } from "../../__testing__/console";
import { runCommand } from "../../utils/cliError";
import installCmd from "./index";

const exitSpy = spyOn(process, "exit").mockImplementation(((code?: number) => {
  throw new ExitError(code);
}) as never);

const LINK = "https://link.test";
let cwd: ReturnType<typeof useTempCwd>;
let fetchSpy: ReturnType<typeof spyOn> | undefined;

const stubFetch = (
  responder: (url: string) => Response | Promise<Response>,
) => {
  const { urls, impl } = recordingFetch(responder);
  fetchSpy = spyOn(globalThis, "fetch").mockImplementation(impl as never);
  return urls;
};

const run = async (argv: string[]) => {
  try {
    return await runCommand(() =>
      installCmd.ready([...argv, "--slidesk-link-url", LINK]),
    );
  } catch (e) {
    if (!(e instanceof ExitError)) throw e;
    return e.code;
  }
};

const tarballFor = (url: string) =>
  url.includes("/component/")
    ? makeTarball(".", { "shout.mjs": "new" })
    : makeTarball("one", { "plugin.json": "{}", "theme.json": "{}" });

const toml = (dir: string, content: string, name = "slidesk.toml") => {
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, name), content);
};

beforeEach(() => {
  captured.clear();
  exitSpy.mockClear();
  cwd = useTempCwd();
});

afterEach(() => {
  fetchSpy?.mockRestore();
  fetchSpy = undefined;
  cwd.restore();
});

describe("install command", () => {
  it("installs the missing addons of slidesk.toml", async () => {
    toml(
      cwd.dir,
      `[addons]\nplugins = ["@bob/one"]\ncomponents = ["@bob/shout"]\nthemes = ["@bob/here"]\n`,
    );
    mkdirSync(join(cwd.dir, "themes/@bob__here"), { recursive: true });
    const urls = stubFetch(async (url) => new Response(await tarballFor(url)));
    expect(await run([])).toBe(0);
    expect(urls).toEqual([
      `${LINK}/addons/download/plugin/bob/one`,
      `${LINK}/addons/download/component/bob/shout`,
    ]);
    expect(existsSync(join(cwd.dir, "plugins/@bob__one/plugin.json"))).toBe(
      true,
    );
    expect(existsSync(join(cwd.dir, "components/@bob__shout.mjs"))).toBe(true);
  });

  it("installs into the talk given, with its --conf file", async () => {
    const talk = join(cwd.dir, "talk");
    toml(talk, `[addons]\nplugins = ["@bob/one"]\n`, "tnt.toml");
    stubFetch(async (url) => new Response(await tarballFor(url)));
    expect(await run(["talk", "-c", "tnt.toml"])).toBe(0);
    expect(existsSync(join(talk, "plugins/@bob__one/plugin.json"))).toBe(true);
  });

  it("says when there is nothing to install", async () => {
    const urls = stubFetch(async () => new Response(""));
    expect(await run([])).toBe(0);
    expect(urls).toEqual([]);
    expect(captured.log()).toContain("nothing to install");
  });

  it("fails on a --conf file that does not exist", async () => {
    expect(await run(["-c", "nope.toml"])).toBe(1);
    expect(captured.error()).toContain("nope.toml not found");
  });

  it("goes on after an addon that fails, then exits with an error", async () => {
    toml(cwd.dir, `[addons]\nplugins = ["@bob/gone", "@bob/one"]\n`);
    stubFetch(async (url) =>
      url.includes("/gone")
        ? new Response("", { status: 404 })
        : new Response(await tarballFor(url)),
    );
    expect(await run([])).toBe(1);
    expect(captured.error()).toContain("plugin @bob/gone not found");
    expect(captured.error()).toContain("1 addon(s) could not be installed");
    expect(captured.log()).toContain("plugin @bob/one installed");
  });
});
