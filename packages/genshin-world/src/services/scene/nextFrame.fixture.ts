// Resolves on the browser's next animation frame, the one the scene's render loop draws in
export const nextFrame = (): Promise<void> =>
  new Promise((resolve) => {
    requestAnimationFrame(() => {
      resolve();
    });
  });
