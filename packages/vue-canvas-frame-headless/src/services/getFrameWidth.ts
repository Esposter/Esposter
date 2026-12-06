// A filling frame is never narrower than its least width, and grows to the pane when the pane is wider
export const getFrameWidth = ({
  isFill,
  paneWidth,
  width,
}: {
  isFill: boolean;
  paneWidth: number;
  width: number;
}): number => (isFill ? Math.max(paneWidth, width) : width);
