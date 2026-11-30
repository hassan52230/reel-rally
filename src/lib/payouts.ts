import type { Campaign, Submission } from "./types";

export interface PayoutRow {
  creator: string;
  brand: string;
  campaign: string;
  approvedVideos: number;
  payoutCents: number;
}

/** What each creator is owed per campaign, from approved submissions. Biggest payouts first. */
export function payoutReport(campaigns: Campaign[], submissions: Submission[]): PayoutRow[] {
  const byId = new Map(campaigns.map((c) => [c.id, c]));
  const rows = new Map<string, PayoutRow>();
  for (const s of submissions) {
    const c = byId.get(s.campaignId);
    if (s.status !== "approved" || !c) continue;
    const key = `${s.creator}\u0000${c.id}`;
    const row = rows.get(key) ?? { creator: s.creator, brand: c.brand, campaign: c.title, approvedVideos: 0, payoutCents: 0 };
    row.approvedVideos += 1;
    row.payoutCents += c.payoutCents;
    rows.set(key, row);
  }
  return [...rows.values()].sort(
    (a, b) => b.payoutCents - a.payoutCents || a.creator.localeCompare(b.creator) || a.campaign.localeCompare(b.campaign),
  );
}

/** Quotes a CSV field when needed, and neutralises leading = + - @ so spreadsheets don't run it as a formula. */
function csvField(value: string | number): string {
  let text = String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = "'" + text;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function payoutCsv(rows: PayoutRow[]): string {
  const header = ["creator", "brand", "campaign", "approved_videos", "payout_usd"];
  const lines = rows.map((r) =>
    [r.creator, r.brand, r.campaign, r.approvedVideos, (r.payoutCents / 100).toFixed(2)].map(csvField).join(","),
  );
  const total = rows.reduce((sum, r) => sum + r.payoutCents, 0);
  lines.push(["TOTAL", "", "", rows.reduce((n, r) => n + r.approvedVideos, 0), (total / 100).toFixed(2)].map(csvField).join(","));
  return [header.join(","), ...lines].join("\r\n") + "\r\n";
}
