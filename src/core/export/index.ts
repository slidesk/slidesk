import path from "node:path";
import type { SliDeskEnv, SliDeskExportOptions } from "../../types";
import { ensureAddons } from "../../utils/addon";
import convert from "../../utils/convert";
import loadEnv from "../../utils/loadEnv";
import progress from "../../utils/progress";
import slugify from "../../utils/slugify";
import launch from "../browser";
import pdf from "./pdf";
import png from "./png";
import pptx from "./pptx";
import prepare from "./prepare";
import serve from "./serve";

const { log } = console;

const WIDTH = 1920;
const HEIGHT = 1080;

const defaultOutput = (talkdir: string, env: SliDeskEnv) => {
  const title = env.slidesk?.TITLE;
  const name = slugify(title ?? path.basename(talkdir));
  return name === "" ? "presentation" : name;
};

const exportTalk = async (talkdir: string, options: SliDeskExportOptions) => {
  const type = options.type ?? "pdf";
  // --notes adds pages to the pdf, it does not name a speaker view
  const { notes, ...talkOptions } = options;
  const env = await loadEnv(talkdir, talkOptions);
  await ensureAddons(env.addons, talkdir);
  const slideskEnv = env.slidesk ?? {};
  const files = await convert(talkdir, talkOptions, env);
  const target =
    options.output && options.output !== ""
      ? options.output
      : // the images go to a directory named after the talk
        `${defaultOutput(talkdir, env)}${type === "png" ? "" : `.${type}`}`;

  const server = await serve(files, env, talkdir);
  const page = await launch(WIDTH, HEIGHT);
  let bar: ReturnType<typeof progress> | null = null;
  try {
    await page.goto(server.url);
    const total = await prepare(page, WIDTH, HEIGHT);
    log(`📽️  ${total} slide${total > 1 ? "s" : ""} to export`);
    const transition = Number(slideskEnv.TRANSITION ?? 300);
    bar = progress(total);
    const onSlide = (num: number) => bar?.update(num);
    if (type === "png") {
      const images = await png(page, total, transition, onSlide);
      bar.stop();
      await Promise.all(
        images.map(({ name, data }) =>
          Bun.write(path.join(target, name), data, { createPath: true }),
        ),
      );
      log(
        `✅ ${target}/ (${images.length} image${images.length > 1 ? "s" : ""})`,
      );
      return;
    }
    const data =
      type === "pptx"
        ? await pptx(
            page,
            total,
            WIDTH,
            HEIGHT,
            slideskEnv.TITLE ?? "SliDesk presentation",
            transition,
            onSlide,
          )
        : await pdf(page, total, WIDTH, HEIGHT, transition, onSlide, notes);
    bar.stop();
    await Bun.write(target, data);
    log(`✅ ${target}`);
  } finally {
    bar?.stop();
    await page.close();
    await server.stop();
  }
};

export default exportTalk;
