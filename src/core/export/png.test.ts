import { describe, expect, it } from "bun:test";
import { fakeDeck } from "../../__testing__/deck";
import type { Page } from "../browser";
import png from "./png";

const fakePage = (steps: number[]) => {
  const deck = fakeDeck(steps);
  return {
    evaluate: async (e: string) => deck(e),
    screenshot: async () => new Uint8Array([137, 80, 78, 71]),
  } as unknown as Page;
};

const names = async (steps: number[]) =>
  (await png(fakePage(steps), steps.length, 0, () => {})).map((i) => i.name);

describe("png function", () => {
  it("should name each image after its slide, its steps after it", async () => {
    expect(await names([0, 2, 0])).toEqual([
      "1.png",
      "2.png",
      "2-2.png",
      "2-3.png",
      "3.png",
    ]);
  });

  it("should pad the numbers so the images sort in the talk's order", async () => {
    const steps = Array.from({ length: 12 }, () => 0);
    const list = await names(steps);
    expect(list[0]).toBe("01.png");
    expect(list.at(-1)).toBe("12.png");
  });
});
