// The canvas's box and the pixel ratio it draws at. Plain fields: a frame reads them and a template never does
export interface SceneSize {
  height: number;
  pixelRatio: number;
  width: number;
}
