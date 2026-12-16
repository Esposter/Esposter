import { LISTEN_BAND_CENTRES } from "#src/services/genshinParity/shared/constants";

// Each octave band's value in decibels to a tenth, labelled by the band's centre frequency
export const formatBands = (values: readonly number[]): string =>
  LISTEN_BAND_CENTRES.map((centre, band) => `${centre} Hz ${(values[band] ?? 0).toFixed(1)}`).join(", ");
