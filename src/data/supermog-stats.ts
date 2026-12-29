/**
 * Supermog's numbers for /portfolio/factory, read from the fleet's own records on `asOf`:
 * the run history, the pull request outcome ledger and the per-step token log, plus GitHub for
 * line counts. To refresh, replace the figures and the date together; the page derives every
 * percentage from these, so nothing else needs editing.
 */
export const supermogStats = {
  since: '2026-08-19',
  asOf: '2026-12-28',

  /** Every job a box ran: a develop round, a QA round, a rebase. */
  runs: 11_215,
  activeDays: 114,
  busiestDay: { date: '2026-11-24', runs: 741 },
  repositories: 21,
  organizations: 2,

  /** The terminal fate of each pull request the fleet opened. */
  outcomes: {
    mergedClean: 1060,
    mergedAfterEdits: 78,
    closedUnmerged: 34,
    reverted: 1,
  },
  medianHoursToMerge: 2.4,

  /** Across the merged pull requests. */
  linesAdded: 564_033,
  linesDeleted: 128_737,
  fileChanges: 13_513,
  largestPullRequest: {
    title: 'Move to Angular 22 and Ionic 9',
    project: 'Olympia Fitness',
    linesAdded: 15_072,
    linesDeleted: 20_555,
    files: 218,
  },

  /**
   * Model spend as the agent CLIs reported it. The log began partway through, so runs before it
   * carry no cost and the true total is higher.
   */
  spend: {
    totalUsd: 17_062,
    runsWithCost: 6027,
    medianUsdPerMergedPullRequest: 6.91,
    byStep: [
      { step: 'Writing the code', usd: 5892 },
      { step: 'Verifying', usd: 4355 },
      { step: 'Addressing review', usd: 2719 },
      { step: 'Reviewing', usd: 2501 },
      { step: 'Learning from review', usd: 924 },
      { step: 'Resolving conflicts', usd: 671 },
    ],
    cacheReadTokens: 33_634_000_000,
    inputTokens: 1_034_000_000,
    outputTokens: 220_000_000,
  },

  /** Wall-clock hours inside each kind of step, summed over every run. */
  hours: {
    developing: 1054,
    verifying: 411,
    allRuns: 1922,
  },
  verification: {
    sessions: 3309,
    medianMinutes: 4.7,
    longestMinutes: 63,
  },
  longestCodingStepMinutes: 90,

  runsByBox: [
    { box: 'pi-1', hardware: 'Raspberry Pi 5, 8 GB', runs: 4964 },
    { box: 'pi-2', hardware: 'Raspberry Pi 5, 8 GB', runs: 3919 },
    { box: 'sidekick', hardware: 'Minisforum MS-A2', runs: 1622 },
    { box: 'mac', hardware: 'M6 MacBook Pro, retired in December', runs: 673 },
    { box: 'mini', hardware: 'Mac mini, M6, 32 GB', runs: 37 },
  ],
} as const;

type Outcomes = typeof supermogStats.outcomes;

export function pullRequestTotal(outcomes: Outcomes = supermogStats.outcomes): number {
  return outcomes.mergedClean + outcomes.mergedAfterEdits + outcomes.closedUnmerged + outcomes.reverted;
}

export function mergedTotal(outcomes: Outcomes = supermogStats.outcomes): number {
  return outcomes.mergedClean + outcomes.mergedAfterEdits + outcomes.reverted;
}

/**
 * Each outcome's share of all pull requests, to one decimal place. Rounded by largest remainder,
 * so the four always add up to exactly 100.0.
 */
export function outcomeShares(outcomes: Outcomes = supermogStats.outcomes): Record<keyof Outcomes, number> {
  const total = pullRequestTotal(outcomes);
  const keys = Object.keys(outcomes) as (keyof Outcomes)[];
  const exact = keys.map((key) => (outcomes[key] / total) * 1000);
  const tenths = exact.map(Math.floor);
  let left = 1000 - tenths.reduce((a, b) => a + b, 0);
  for (const i of keys.map((_, i) => i).sort((a, b) => exact[b] - tenths[b] - (exact[a] - tenths[a]))) {
    if (left-- <= 0) break;
    tenths[i] += 1;
  }
  return Object.fromEntries(keys.map((key, i) => [key, tenths[i] / 10])) as Record<keyof Outcomes, number>;
}

/** 284770 → "284,770". Fixed to en-US so the built page does not depend on the build machine. */
export function formatCount(value: number): string {
  return value.toLocaleString('en-US');
}

/** 24120000000 → "24.1 billion", 780000000 → "780 million". */
export function formatLarge(value: number): string {
  if (value >= 1e9) return `${Math.round(value / 1e8) / 10} billion`;
  if (value >= 1e6) return `${Math.round(value / 1e6)} million`;
  return formatCount(value);
}
