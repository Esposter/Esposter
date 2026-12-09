// The picture the next image starts from, held for the session only. It stays a file on this device: it is read when an
// image is made, and it is never saved or uploaded
export const useImageStudioPictureStore = defineStore("imageStudioPicture", () => {
  const files = ref<File[]>([]);

  return { files };
});
