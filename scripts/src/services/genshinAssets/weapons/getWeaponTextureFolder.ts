const TEXTURE_FOLDER_REGEX = /AvatarEquip\/(?<folder>[^/]+)\//u;
// The folder a weapon's textures and its prefab are named by, read off its awakened texture's path, "" where it names
// None
export const getWeaponTextureFolder = (awakenTexture: string): string =>
  TEXTURE_FOLDER_REGEX.exec(awakenTexture)?.groups?.folder || "";
