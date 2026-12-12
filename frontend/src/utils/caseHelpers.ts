import type { BadgeMilestone, SupportCase } from "../types/support";

/**
 * Generates a unique human-distinguishable case identifier alongside the sequential Case N label.
 */
export function generateUniqueCaseId(caseNumber: number): string {
  const year = new Date().getFullYear();
  const seq = String(caseNumber).padStart(3, "0");
  const suffix = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `CASE-${year}-${seq}-${suffix}`;
}

/**
 * Strict queue priority rule:
 * 1. Emergency = Yes cases first
 * 2. Non-emergency cases second
 * 3. Oldest request first within each group
 */
export function sortRequestQueue(cases: SupportCase[]): SupportCase[] {
  return [...cases]
    .filter((item) => item.status === "Awaiting Acceptance")
    .sort((a, b) => {
      if (a.emergency !== b.emergency) {
        return a.emergency ? -1 : 1;
      }
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });
}

/**
 * Calculates the 1-year retention deadline from a case's resolution date.
 */
export function getRetentionExpiryDate(resolvedAt?: string): string | null {
  if (!resolvedAt) return null;
  const date = new Date(resolvedAt);
  date.setFullYear(date.getFullYear() + 1);
  return date.toISOString();
}

export const BADGE_TIERS: Array<{
  tier: number;
  title: string;
  milestone: number;
  description: string;
}> = [
  {
    tier: 1,
    title: "Compassionate Listener",
    milestone: 10,
    description: "Supported and resolved 10 student support cases.",
  },
  {
    tier: 2,
    title: "Dedicated Advocate",
    milestone: 25,
    description: "Guided 25 students through formal support resolution.",
  },
  {
    tier: 3,
    title: "Senior Coordinator",
    milestone: 50,
    description: "Reached 50 resolved student support cases.",
  },
  {
    tier: 4,
    title: "Champion of Care",
    milestone: 100,
    description: "Highest tier recognition for helping 100 students.",
  },
];

export function computeBadgeMilestones(studentsHelped: number): BadgeMilestone[] {
  return BADGE_TIERS.map((badge) => ({
    ...badge,
    earned: studentsHelped >= badge.milestone,
  }));
}

export function getNextMilestoneInfo(studentsHelped: number): {
  nextBadge: BadgeMilestone | null;
  remaining: number;
  progressPercent: number;
} {
  const milestones = computeBadgeMilestones(studentsHelped);
  const nextBadge = milestones.find((b) => !b.earned) ?? null;
  if (!nextBadge) {
    return {
      nextBadge: null,
      remaining: 0,
      progressPercent: 100,
    };
  }
  const previousMilestone =
    milestones.filter((b) => b.earned).slice(-1)[0]?.milestone ?? 0;
  const span = nextBadge.milestone - previousMilestone;
  const covered = Math.max(0, studentsHelped - previousMilestone);
  return {
    nextBadge,
    remaining: Math.max(0, nextBadge.milestone - studentsHelped),
    progressPercent: Math.min(100, Math.round((covered / span) * 100)),
  };
}
