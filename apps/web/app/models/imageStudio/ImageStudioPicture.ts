// The picture a generation starts from: the file the visitor chose, and the strength they chose it at. The worker draws
// it at the image's size, so the page never holds its pixels
export interface ImageStudioPicture {
  file: File;
  strength: number;
}
