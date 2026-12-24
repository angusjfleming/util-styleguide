/**
 * Finds items in a bar whose visible text or icon sits higher or lower than the items beside it.
 * A bar is any row that centres its items. The check compares what a person sees, not the boxes, because
 * a box can be in line while hidden or empty content pushes its text out of line.
 */
export function findMisaligned(page, tolerance = 3) {
  return page.evaluate((tolerance) => {
    const isVisible = (element) =>
      element.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !element.closest('.visually-hidden');

    const visibleRects = (item) => {
      const rects = [];
      const walker = document.createTreeWalker(item, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const text = walker.currentNode;
        if (text.textContent.trim() && isVisible(text.parentElement)) {
          const range = document.createRange();
          range.selectNodeContents(text);
          rects.push(...range.getClientRects());
        }
      }
      for (const element of [item, ...item.querySelectorAll('*')]) {
        if (element.matches('svg, img, input, select, textarea') && isVisible(element)) {
          rects.push(element.getBoundingClientRect());
        }
      }
      return rects.filter((rect) => rect.width > 1 && rect.height > 1);
    };

    const problems = [];
    for (const bar of document.querySelectorAll('body *')) {
      const { display, flexDirection, alignItems } = getComputedStyle(bar);
      if (!display.endsWith('flex') || !flexDirection.startsWith('row') || alignItems !== 'center') continue;
      const items = [...bar.children].flatMap((item) => {
        const rects = visibleRects(item);
        if (rects.length === 0) return [];
        const top = Math.min(...rects.map((rect) => rect.top));
        const bottom = Math.max(...rects.map((rect) => rect.bottom));
        const box = item.getBoundingClientRect();
        const name = (item.textContent.trim() || item.getAttribute('aria-label') || item.tagName).slice(0, 40);
        return [{ name, box, middle: (top + bottom) / 2 }];
      });
      items.slice(1).forEach((item, index) => {
        const before = items[index];
        // A bar can wrap. Items on different lines have nothing to line up with.
        const shared = Math.min(item.box.bottom, before.box.bottom) - Math.max(item.box.top, before.box.top);
        if (shared < Math.min(item.box.height, before.box.height) / 2) return;
        const offset = item.middle - before.middle;
        if (Math.abs(offset) > tolerance) {
          problems.push(`"${item.name}" is ${Math.abs(offset).toFixed(1)} px ${offset > 0 ? 'lower' : 'higher'} than "${before.name}"`);
        }
      });
    }
    return problems;
  }, tolerance);
}

/**
 * Saves a picture of the page as `<name>.png` in the folder that SCREENS_DIR names, for compare-screens.js.
 * Without SCREENS_DIR it does nothing, so ordinary test runs stay quick.
 */
export async function saveScreen(page, name) {
  if (process.env.SCREENS_DIR) {
    await page.screenshot({ path: `${process.env.SCREENS_DIR}/${name}.png`, animations: 'disabled' });
  }
}
