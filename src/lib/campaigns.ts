import { detectPlatform, normalizeUrl, PLATFORM_LABEL } from "./platform";
import type { Campaign, Submission } from "./types";

const DAY = 24 * 60 * 60 * 1000;

/** Submissions close at 23:59:59 local time on the deadline day. */
export function closesAt(campaign: Campaign): Date {
  const [y, m, d] = campaign.deadline.split("-").map(Number);
  return new Date(y, m - 1, d, 23, 59, 59, 999);
}

export function isOpen(campaign: Campaign, now: Date): boolean {
  return closesAt(campaign).getTime() >= now.getTime();
}

/** Whole days left, counting today; 0 means it closes today, negative means closed. */
export function daysLeft(campaign: Campaign, now: Date): number {
  const end = closesAt(campaign);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  return Math.round((endDay.getTime() - today.getTime()) / DAY);
}

export function deadlineLabel(campaign: Campaign, now: Date): string {
  const days = daysLeft(campaign, now);
  if (days < 0) return "Closed";
  if (days === 0) return "Closes today";
  if (days === 1) return "1 day left";
  return `${days} days left`;
}

export function approvedCount(campaign: Campaign, submissions: Submission[]): number {
  return submissions.filter((s) => s.campaignId === campaign.id && s.status === "approved").length;
}

export function slotsLeft(campaign: Campaign, submissions: Submission[]): number {
  return Math.max(0, campaign.slots - approvedCount(campaign, submissions));
}

/** Open campaigns first, soonest deadline first; closed campaigns last, most recent first. */
export function sortByUrgency(campaigns: Campaign[], now: Date): Campaign[] {
  return [...campaigns].sort((a, b) => {
    const openA = isOpen(a, now);
    const openB = isOpen(b, now);
    if (openA !== openB) return openA ? -1 : 1;
    const diff = closesAt(a).getTime() - closesAt(b).getTime();
    return openA ? diff : -diff;
  });
}

export function formatMoney(cents: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

export interface Earnings {
  approvedCents: number;
  pendingCents: number;
  approved: number;
  pending: number;
  rejected: number;
}

export function earnings(creator: string, campaigns: Campaign[], submissions: Submission[]): Earnings {
  const payout = new Map(campaigns.map((c) => [c.id, c.payoutCents]));
  const result: Earnings = { approvedCents: 0, pendingCents: 0, approved: 0, pending: 0, rejected: 0 };
  for (const s of submissions) {
    if (s.creator !== creator) continue;
    const cents = payout.get(s.campaignId) ?? 0;
    result[s.status] += 1;
    if (s.status === "approved") result.approvedCents += cents;
    if (s.status === "pending") result.pendingCents += cents;
  }
  return result;
}

export type SubmissionCheck = { ok: true; platform: Submission["platform"]; url: string } | { ok: false; error: string };

/** All the rules a new submission must pass. The UI shows the error text as-is. */
export function checkSubmission(
  rawUrl: string,
  campaign: Campaign,
  submissions: Submission[],
  now: Date,
): SubmissionCheck {
  if (!rawUrl.trim()) return { ok: false, error: "Paste the link to your video." };
  const platform = detectPlatform(rawUrl);
  if (!platform) {
    return { ok: false, error: "That doesn't look like a TikTok, Instagram Reel or YouTube Shorts link." };
  }
  if (!campaign.platforms.includes(platform)) {
    const allowed = campaign.platforms.map((p) => PLATFORM_LABEL[p]).join(" or ");
    return { ok: false, error: `This campaign only accepts ${allowed} videos.` };
  }
  if (!isOpen(campaign, now)) return { ok: false, error: "This campaign has closed." };
  if (slotsLeft(campaign, submissions) === 0) {
    return { ok: false, error: "All paid slots for this campaign are filled." };
  }
  const url = normalizeUrl(rawUrl);
  if (submissions.some((s) => normalizeUrl(s.url) === url)) {
    return { ok: false, error: "This video has already been submitted." };
  }
  return { ok: true, platform, url: "https://" + url };
}

export interface CampaignDraft {
  brand: string;
  title: string;
  category: string;
  payout: string;
  slots: string;
  deadline: string;
  platforms: Campaign["platforms"];
  summary: string;
  steps: string;
  hashtags: string;
  exampleUrls: string;
}

/** Validates the brand's "new campaign" form. Returns field errors, or the campaign fields. */
export function parseCampaignDraft(
  draft: CampaignDraft,
  now: Date,
): { errors: Partial<Record<keyof CampaignDraft, string>>; campaign?: Omit<Campaign, "id" | "createdAt"> } {
  const errors: Partial<Record<keyof CampaignDraft, string>> = {};
  const lines = (text: string) => text.split("\n").map((l) => l.trim()).filter(Boolean);

  if (!draft.brand.trim()) errors.brand = "Required";
  if (!draft.title.trim()) errors.title = "Required";
  const payout = Number(draft.payout.replace(/[$,\s]/g, ""));
  if (!Number.isFinite(payout) || payout <= 0) errors.payout = "Enter an amount above 0";
  const slots = Number(draft.slots);
  if (!Number.isInteger(slots) || slots < 1) errors.slots = "Whole number, at least 1";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.deadline)) {
    errors.deadline = "Pick a date";
  } else if (daysLeft({ deadline: draft.deadline } as Campaign, now) < 0) {
    errors.deadline = "Must be today or later";
  }
  if (draft.platforms.length === 0) errors.platforms = "Pick at least one platform";
  const steps = lines(draft.steps);
  if (steps.length === 0) errors.steps = "Add at least one requirement";
  const exampleUrls = lines(draft.exampleUrls);
  if (exampleUrls.some((u) => !detectPlatform(u))) errors.exampleUrls = "Each example must be a video link";

  if (Object.keys(errors).length) return { errors };
  return {
    errors,
    campaign: {
      brand: draft.brand.trim(),
      title: draft.title.trim(),
      category: draft.category.trim() || "General",
      payoutCents: Math.round(payout * 100),
      slots,
      deadline: draft.deadline,
      platforms: draft.platforms,
      summary: draft.summary.trim(),
      steps,
      hashtags: draft.hashtags
        .split(/[\s,]+/)
        .map((h) => h.replace(/^#*/, ""))
        .filter(Boolean)
        .map((h) => "#" + h),
      exampleUrls,
    },
  };
}
