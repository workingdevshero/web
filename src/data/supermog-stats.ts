/**
 * Supermog's numbers for /portfolio/factory, read from the fleet's own records on `asOf`:
 * the run history, the pull request outcome ledger and the per-step token log, plus GitHub for
 * line counts. To refresh, replace the figures and the date together; the page derives every
 * percentage from these, so nothing else needs editing.
 */
export const supermogStats = {
  since: '2026-08-19',
  asOf: '2026-12-06',

  /** Every job a box ran: a develop round, a QA round, a rebase. */
  runs: 9521,
  activeDays: 97,
  busiestDay: { date: '2026-11-24', runs: 741 },
  repositories: 14,
  organizations: 2,

  /** The terminal fate of each pull request the fleet opened. */
  outcomes: {
    mergedClean: 953,
    mergedAfterEdits: 57,
    closedUnmerged: 31,
    reverted: 1,
  },
  medianHoursToMerge: 2.4,

  /** Across the merged pull requests. */
  linesAdded: 484_907,
  linesDeleted: 115_270,
  fileChanges: 11_636,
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
    totalUsd: 15_589,
    runsWithCost: 4903,
    medianUsdPerMergedPullRequest: 7.31,
    byStep: [
      { step: 'Writing the code', usd: 5559 },
      { step: 'Verifying', usd: 3774 },
      { step: 'Addressing review', usd: 2467 },
      { step: 'Reviewing', usd: 2207 },
      { step: 'Learning from review', usd: 924 },
      { step: 'Resolving conflicts', usd: 654 },
    ],
    cacheReadTokens: 31_385_000_000,
    inputTokens: 1_034_000_000,
    outputTokens: 205_000_000,
  },

  /** Wall-clock hours inside each kind of step, summed over every run. */
  hours: {
    developing: 981,
    verifying: 365,
    allRuns: 1772,
  },
  verification: {
    sessions: 2722,
    medianMinutes: 5.6,
    longestMinutes: 62,
  },
  longestCodingStepMinutes: 90,

  runsByBox: [
    { box: 'pi-1', hardware: 'Raspberry Pi 5, 8 GB', runs: 4075 },
    { box: 'pi-2', hardware: 'Raspberry Pi 5, 8 GB', runs: 3379 },
    { box: 'sidekick', hardware: 'Minisforum MS-A2', runs: 1408 },
    { box: 'mac', hardware: 'M6 MacBook Pro', runs: 659 },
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
