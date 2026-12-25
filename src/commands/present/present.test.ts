import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  mock,
  spyOn,
} from "bun:test";
import { cpSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ExitError, useTempCwd } from "../../__testing__/addons";
import { captured } from "../../__testing__/console";

// getAction would sit on stdin waiting for a keypress: it ends when a test says so
let quit = () => {};
mock.module("../../utils/interactCLI", () => ({
  question: async () => "",
  removeCurrentLine: () => {},
  getAction: () =>
    new Promise<void>((resolve) => {
      quit = resolve;
    }),
}));

const exitSpy = spyOn(process, "exit").mockImplementation(((code?: number) => {
  throw new ExitError(code);
}) as never);

const { default: presentCmd } = await import("./index");

const FIXTURE = join(import.meta.dir, "../../__fixtures__/talk");

/** The server binds the configured port and is never stopped, so each test takes a free one. */
const freePort = () => {
  const probe = Bun.serve({ port: 0, fetch: () => new Response("") });
  const { port } = probe;
  probe.stop(true);
  if (port === undefined) throw new Error("no free port");
  return port;
};

let cwd: ReturnType<typeof useTempCwd>;

/** Writes a conf next to the talk and returns the argv to serve it. */
const talkOn = (port: number, extra = "") => {
  const conf = `port-${port}.toml`;
  writeFileSync(
    join(cwd.dir, "my-talk", conf),
    `[slidesk]\nPORT = ${port}\nTRANSITION = 0\n${extra}\n`,
  );
  return ["my-talk", "--conf", conf];
};

const waitForServer = async (port: number) => {
  for (let i = 0; i < 200; i += 1) {
    try {
      return await fetch(`http://127.0.0.1:${port}/`);
    } catch {
      await Bun.sleep(10);
    }
  }
  throw new Error(`nothing answered on port ${port}`);
};

beforeEach(() => {
  captured.clear();
  exitSpy.mockClear();
  cwd = useTempCwd();
  cpSync(FIXTURE, join(cwd.dir, "my-talk"), { recursive: true });
});

afterEach(() => {
  cwd.restore();
});

describe("present command", () => {
  it("serves the talk on the configured port", async () => {
    const port = freePort();
    await presentCmd.ready(talkOn(port, "WATCH = false"));
    const res = await waitForServer(port);
    expect(res.status).toBe(200);
    expect(await res.text()).toContain("Welcome");
  });

  for (const [argv, notes] of [
    [["-n", "my-talk"], "notes.html"],
    [["-gn", "my-talk"], "notes.html"],
    [["my-talk", "-n"], "notes.html"],
    [["-n", "secret.html", "my-talk"], "secret.html"],
  ] as const)
    it(`serves the talk and its speaker view with ${argv.join(" ")}`, async () => {
      const port = freePort();
      const [, ...conf] = talkOn(port, "WATCH = false");
      await presentCmd.ready([...conf, ...argv]);
      const res = await waitForServer(port);
      expect(await res.text()).toContain("Welcome");
      expect((await fetch(`http://127.0.0.1:${port}/${notes}`)).status).toBe(
        200,
      );
      expect(captured.log()).toContain(`:${port}/${notes}`);
    });

  it("prints the keyboard help", async () => {
    const port = freePort();
    await presentCmd.ready(talkOn(port, "WATCH = false"));
    await waitForServer(port);
    expect(captured.log()).toContain("Take the control of your presentation");
    expect(captured.log()).toContain("Press \x1b[1mEnter\x1b[0m");
  });

  it("hides the keyboard help when asked", async () => {
    const port = freePort();
    await presentCmd.ready([...talkOn(port, "WATCH = false"), "--hidden"]);
    await waitForServer(port);
    expect(captured.log()).not.toContain(
      "Take the control of your presentation",
    );
  });

  it("rebuilds the presentation when a slide changes", async () => {
    const port = freePort();
    await presentCmd.ready(talkOn(port));
    await waitForServer(port);
    // a watcher that just started can miss an event (FSEvents on macOS):
    // the edit is written again until the rebuild shows up
    for (let i = 0; i < 500; i += 1) {
      if (i % 50 === 0)
        writeFileSync(
          join(cwd.dir, "my-talk/slides/01-intro.sdf"),
          `## Intro\n\nRewritten body ${i}\n`,
        );
      if (
        (await (await fetch(`http://127.0.0.1:${port}/`)).text()).includes(
          "Rewritten body",
        )
      )
        break;
      await Bun.sleep(10);
    }
    const html = await (await fetch(`http://127.0.0.1:${port}/`)).text();
    expect(html).toContain("Rewritten body");
    expect(captured.log()).toContain("action");
  });

  it("keeps presenting when the main file briefly disappears", async () => {
    const port = freePort();
    await presentCmd.ready(talkOn(port));
    await waitForServer(port);
    rmSync(join(cwd.dir, "my-talk/main.sdf"));
    for (let i = 0; i < 200 && !captured.error().includes("main."); i += 1)
      await Bun.sleep(10);
    expect(captured.error()).toContain("main.(sdf|md) was not found");
    expect((await fetch(`http://127.0.0.1:${port}/`)).status).toBe(200);
  });

  it("does not watch the talk when WATCH is disabled", async () => {
    const port = freePort();
    await presentCmd.ready(talkOn(port, "WATCH = false"));
    await waitForServer(port);
    writeFileSync(
      join(cwd.dir, "my-talk/slides/01-intro.sdf"),
      "## Intro\n\nIgnored body\n",
    );
    await Bun.sleep(150);
    const html = await (await fetch(`http://127.0.0.1:${port}/`)).text();
    expect(html).not.toContain("Ignored body");
  });

  it("also serves a telnet version when asked", async () => {
    const port = freePort();
    const telnetPort = freePort();
    await presentCmd.ready([
      ...talkOn(port, `WATCH = false\nTELNET_PORT = ${telnetPort}`),
      "--telnet",
    ]);
    await waitForServer(port);
    for (let i = 0; i < 200; i += 1) {
      if (captured.log().includes("[telnet]")) break;
      await Bun.sleep(10);
    }
    expect(captured.log()).toContain(
      `[telnet] Server started on port ${telnetPort}`,
    );
  });

  it("announces the presentation on a routable address", async () => {
    const port = freePort();
    await presentCmd.ready(talkOn(port, "WATCH = false"));
    await waitForServer(port);
    expect(captured.log()).toContain(`http://localhost:${port}`);
    expect(captured.log()).toMatch(
      new RegExp(`available on: .*http://[\\d.]+:${port}`),
    );
  });

  it("releases its port once the terminal controls are left", async () => {
    const port = freePort();
    await presentCmd.ready(talkOn(port));
    await waitForServer(port);
    quit();
    await Bun.sleep(10);
    expect(fetch(`http://127.0.0.1:${port}/`)).rejects.toThrow();
  });

  it("documents its options", () => {
    const help = presentCmd.helpText();
    for (const option of [
      "--notes",
      "--hidden",
      "--conf",
      "--open",
      "--lang",
      "--telnet",
    ])
      expect(help).toContain(option);
  });
});
