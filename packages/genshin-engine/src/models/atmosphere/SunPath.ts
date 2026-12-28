// The circle the sun turns on through the day, its angles in radians. The moon stands opposite the sun, so it turns on
// The same circle's other side
export interface SunPath {
  // How far the sun keeps to the low side of the great circle: its noon stands this much lower than the lean alone
  // Puts it, and the moon's midnight this much higher
  declination: number;
  // The bearing the noon sun stands at, turned from north (+x) toward east (+z)
  heading: number;
  // How far the great circle leans from overhead toward that bearing
  lean: number;
}
