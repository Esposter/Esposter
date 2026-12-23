import { LoginCloudBand } from "#src/models/login/LoginCloudBand";
import { LoginTimeOfDay } from "#src/models/login/LoginTimeOfDay";

// The share of each band's clouds each hour's sky draws, with the bands' heights solved on every hour's frame at once.
// The dawn's, the dusk's and the night's are solved with their clouds' colours on the atmosphere pass's readings
// (genshin:parity layer), the dusk's and the night's on their door frames. The day's is solved on its title frame's
// Cover band by band of its height over the horizon (genshin:parity cover): the recording's clouds read at its own
// Split between cloud and clear sky, ours where they move our sky from the same sky drawn with none
export const LoginCloudCoverMap: Record<LoginTimeOfDay, Record<LoginCloudBand, number>> = {
  [LoginTimeOfDay.Dawn]: { [LoginCloudBand.Bottom]: 1, [LoginCloudBand.Middle]: 0.74, [LoginCloudBand.Top]: 0.13 },
  [LoginTimeOfDay.Day]: { [LoginCloudBand.Bottom]: 0.99, [LoginCloudBand.Middle]: 0.53, [LoginCloudBand.Top]: 0.02 },
  [LoginTimeOfDay.Dusk]: { [LoginCloudBand.Bottom]: 0.52, [LoginCloudBand.Middle]: 0.91, [LoginCloudBand.Top]: 0.68 },
  [LoginTimeOfDay.Night]: { [LoginCloudBand.Bottom]: 0.89, [LoginCloudBand.Middle]: 0.12, [LoginCloudBand.Top]: 0.14 },
};
