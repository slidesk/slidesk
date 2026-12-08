import { isAbsolute } from "node:path";
import { TOML } from "bun";
import type { SliDeskEnv } from "../types";

export type RenderFiles = Record<string, string | Uint8Array>;

export type RenderOptions = {
  /** the XX of an XX.lang.json of the talk */
  lang?: string;
  /** use only themes/<theme>/, when the talk has several */
  theme?: string;
  /** milliseconds before the build is stopped (default: 10 000) */
  timeout?: number;
};

/** Why a talk sent by someone else is refused, or undefined when it can be built. */
const refusal = (files: RenderFiles) => {
  for (const name of Object.keys(files)) {
    const segments = name.split("/");
    if (
      isAbsolute(name) ||
      name.includes("\\") ||
      segments.some((s) => s === "" || s === "." || s === "..")
    )
      return `${name}: a path relative to the talk is expected`;
    // a component runs in QuickJS; any other module would be imported
    if (
      /\.mjs$/i.test(name) &&
      !/^(themes\/[^/]+\/)?components\/[^/]+$/.test(name)
    )
      return `${name}: only the .mjs of components/ can be rendered here`;
  }
  const toml = files["slidesk.toml"];
  if (toml !== undefined) {
    let env: SliDeskEnv;
    try {
      env = TOML.parse(
        typeof toml === "string" ? toml : new TextDecoder().decode(toml),
      ) as SliDeskEnv;
    } catch {
      return "slidesk.toml cannot be read";
    }
    // the shared directory would be read from the machine that renders
    if (env.slidesk?.COMMON_DIR) return "COMMON_DIR cannot be rendered here";
  }
  return undefined;
};

export default refusal;
