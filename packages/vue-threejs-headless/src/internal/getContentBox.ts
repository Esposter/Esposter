// An element's content box, the box ResizeObserver's contentRect reports: its client size less its padding
// A computed padding is a length in px, and a DOM that reports none reads as zero, not NaN
const getPadding = (value: string): number => Number(value.replace("px", "")) || 0;

export const getContentBox = (element: Element): { height: number; width: number } => {
  const style = getComputedStyle(element);
  return {
    height: element.clientHeight - getPadding(style.paddingTop) - getPadding(style.paddingBottom),
    width: element.clientWidth - getPadding(style.paddingLeft) - getPadding(style.paddingRight),
  };
};
