import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  mock,
  spyOn,
} from "bun:test";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { makeTarball, recordingFetch } from "../../__testing__/addons";
import {
  browserModuleMock,
  browserStub,
  fakePage,
} from "../../__testing__/browser";
import { captured } from "../../__testing__/console";

mock.module("../browser", browserModuleMock);

const { default: exportTalk } = await import("./index");

const fixture = join(import.meta.dir, "../../__fixtures__/talk");
const scratch = join(import.meta.dir, "../../__fixtures__/.tmp-export");

let isClosed = () => false;

const usePage = (slides = 3) => {
  const stub = fakePage(slides);
  browserStub.page = stub.page;
  isClosed = stub.isClosed;
};

beforeEach(() => {
  captured.clear();
  browserStub.launched.length = 0;
  usePage();
  rmSync(scratch, { recursive: true, force: true });
  mkdirSync(scratch, { recursive: true });
});

afterEach(() => {
  rmSync(scratch, { recursive: true, force: true });
});

// mock.restore() is deliberately not called here: it would also undo the
// process-wide console spy the tests share, and Bun keeps module mocks
// registered for the lifetime of the process anyway.

describe("exportTalk", () => {
  it("writes a pdf to the requested output", async () => {
    const output = join(scratch, "deck.pdf");
    await exportTalk(fixture, { output });
    expect(existsSync(output)).toBe(true);
    expect(await Bun.file(output).text()).toBe("%PDF");
  });

  it("renders at 1920x1080", async () => {
    await exportTalk(fixture, { output: join(scratch, "deck.pdf") });
    expect(browserStub.launched).toEqual([[1920, 1080]]);
  });

  it("reports the number of slides and the written file", async () => {
    const output = join(scratch, "deck.pdf");
    await exportTalk(fixture, { output });
    expect(captured.log()).toContain("3 slides to export");
    expect(captured.log()).toContain(output);
  });

  it("says slide in the singular for a one slide deck", async () => {
    usePage(1);
    await exportTalk(fixture, { output: join(scratch, "one.pdf") });
    expect(captured.log()).toContain("1 slide to export");
  });

  it("writes a pptx when asked for one", async () => {
    const output = join(scratch, "deck.pptx");
    await exportTalk(fixture, { output, type: "pptx" });
    expect(existsSync(output)).toBe(true);
    // pptx files are zip archives
    expect((await Bun.file(output).bytes()).slice(0, 2)).toEqual(
      new Uint8Array([0x50, 0x4b]),
    );
  });

  it("writes the png images into a directory when asked for them", async () => {
    const output = join(scratch, "deck");
    await exportTalk(fixture, { output, type: "png" });
    // the fake page shows a single state: the naming is tested in png.test.ts
    expect(readdirSync(output)).toEqual(["1.png"]);
    expect((await Bun.file(join(output, "1.png")).bytes()).slice(1, 4)).toEqual(
      new Uint8Array([0x50, 0x4e, 0x47]),
    );
    expect(captured.log()).toContain("(1 image)");
  });

  it("names the image directory after the talk by default", async () => {
    const previous = process.cwd();
    process.chdir(scratch);
    try {
      await exportTalk(fixture, { type: "png" });
      expect(existsSync(join(scratch, "talk/1.png"))).toBe(true);
    } finally {
      process.chdir(previous);
    }
  });

  it("names the file after the talk directory by default", async () => {
    const previous = process.cwd();
    process.chdir(scratch);
    try {
      await exportTalk(fixture, {});
      expect(existsSync(join(scratch, "talk.pdf"))).toBe(true);
    } finally {
      process.chdir(previous);
    }
  });

  it("prefers the configured title for the default file name", async () => {
    const previous = process.cwd();
    process.chdir(scratch);
    try {
      await exportTalk(fixture, { conf: "titled.toml" });
      expect(existsSync(join(scratch, "ma-presentation.pdf"))).toBe(true);
    } finally {
      process.chdir(previous);
    }
  });

  it("closes the page and stops the server once done", async () => {
    await exportTalk(fixture, { output: join(scratch, "deck.pdf") });
    expect(isClosed()).toBe(true);
  });

  it("closes the page even when the export fails", async () => {
    usePage(0); // prepare rejects when no slide is found
    expect(
      exportTalk(fixture, { output: join(scratch, "deck.pdf") }),
    ).rejects.toThrow("no slide found");
    await Bun.sleep(10);
    expect(isClosed()).toBe(true);
  });
});

describe("exportTalk with [addons] in slidesk.toml", () => {
  let fetchSpy: ReturnType<typeof spyOn> | undefined;
  // a copy of the fixture: the addons are installed into the talk
  const talkWithAddons = () => {
    const talk = join(scratch, "talk");
    cpSync(fixture, talk, { recursive: true });
    writeFileSync(
      join(talk, "slidesk.toml"),
      '[addons]\nplugins = ["@bob/timer"]\n',
    );
    return talk;
  };
  const stubFetch = (
    responder: (url: string) => Response | Promise<Response>,
  ) => {
    const { urls, impl } = recordingFetch(responder);
    fetchSpy = spyOn(globalThis, "fetch").mockImplementation(impl as never);
    return urls;
  };

  afterEach(() => {
    fetchSpy?.mockRestore();
    fetchSpy = undefined;
  });

  it("installs the missing addons before exporting", async () => {
    const talk = talkWithAddons();
    const tarball = await makeTarball("timer", { "plugin.json": "{}" });
    const urls = stubFetch(async () => new Response(tarball));
    const output = join(scratch, "deck.pdf");
    await exportTalk(talk, { output });
    expect(urls).toEqual([
      "https://slidesk.link/addons/download/plugin/bob/timer",
    ]);
    expect(existsSync(join(talk, "plugins/@bob__timer/plugin.json"))).toBe(
      true,
    );
    expect(existsSync(output)).toBe(true);
  });

  it("does not export when an addon cannot be installed", async () => {
    const talk = talkWithAddons();
    stubFetch(async () => new Response("", { status: 404 }));
    const output = join(scratch, "deck.pdf");
    expect(exportTalk(talk, { output })).rejects.toThrow(
      "1 addon(s) could not be installed",
    );
    await Bun.sleep(10);
    expect(captured.error()).toContain("plugin @bob/timer not found");
    expect(browserStub.launched).toEqual([]);
    expect(existsSync(output)).toBe(false);
  });
});
