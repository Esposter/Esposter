import { FILE_GRID_COLUMNS } from "#src/services/message/file/constants";

export const getColumnLayout = (fileCount: number) => {
  switch (fileCount) {
    case 0:
      return [];
    case 1:
      return [FILE_GRID_COLUMNS];
    case 2:
      return [6, 6];
    case 3:
      return [FILE_GRID_COLUMNS, 6, 6];
    case 4:
      return [6, 6, 6, 6];
    case 5:
      return [6, 6, 4, 4, 4];
    default: {
      const columnLayout = Array.from<number>({ length: Math.floor(fileCount / 3) * 3 }).fill(4);
      if (fileCount % 3 === 1) columnLayout.unshift(FILE_GRID_COLUMNS);
      else if (fileCount % 3 === 2) columnLayout.unshift(6, 6);
      return columnLayout;
    }
  }
};
