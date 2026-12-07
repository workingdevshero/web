/**
 * Olympia Fitness's numbers for /portfolio/olympia-fitness: totals only, read from the app's
 * database on `asOf`, without staff or test accounts. Olympia agreed to us publishing them.
 * Replace the figures and the date together when refreshing.
 */
export const olympiaStats = {
  asOf: '2026-12-06',
  results: 4610,
  athletes: 216,
  /** Left and right versions of a test count once. */
  kindsOfTests: 55,

  /**
   * Results the app timestamped as they were entered, July 1 to December 6 of each year.
   * Hand-dated results are left out, so the paper backlog does not inflate the growth.
   */
  growth: { previous: 389, current: 1403 },

  /**
   * Hand-dated results entered more than about 30 days after the test. Result ids follow entry
   * order, so the nearest earlier live timestamp says when each was entered. The database does
   * not record which came from a photo, so `sincePhotoUpload` is a date cutoff (March 31, 2026).
   */
  olderResults: { total: 1400, sincePhotoUpload: 861, oldestYear: 2019 },

  /** First against latest score, at least 60 days apart, across eight speed, power and strength tests. */
  retested: { athletes: 54, improvedOnMost: 42 },

  /** Median change from first to latest score, as a percentage of the first. */
  changes: [
    { test: '60-second sit-ups', percent: 14.3, label: 'more', athletes: 49 },
    { test: 'Broad jump', percent: 7, label: 'farther', athletes: 45 },
    { test: 'Vertical jump', percent: 5, label: 'higher', athletes: 51 },
    { test: '10-yard sprint', percent: 4.7, label: 'less time', athletes: 27 },
  ],
};

/** "3.6x": this year's results over the same months last year. */
export const growthMultiple = () => `${(olympiaStats.growth.current / olympiaStats.growth.previous).toFixed(1)}x`;
