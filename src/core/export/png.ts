import type { Page } from "../browser";
import { shots } from "./walk";

/**
 * One image per slide, and per step a slide reveals: 01.png, 02.png,
 * 02-2.png… named after the slide number, so they sort in the talk's order.
 */
const png = async (
  page: Page,
  total: number,
  transition: number,
  onSlide: (num: number) => void,
) => {
  const { images, slides } = await shots(page, total, transition, onSlide);
  const width = String(Math.max(total, 2)).length;
  return images.map((data, i) => {
    const step = slides.slice(0, i).filter((s) => s === slides[i]).length;
    const num = String(slides[i] + 1).padStart(width, "0");
    return { name: `${num}${step ? `-${step + 1}` : ""}.png`, data };
  });
};

export default png;
