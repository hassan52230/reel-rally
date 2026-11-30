import { payoutCsv, payoutReport } from "../src/lib/payouts";
import type { Campaign, Submission } from "../src/lib/types";

const campaign = (id: string, payoutCents: number, title = id): Campaign => ({
  id, brand: "Brand, Inc.", title, category: "Food", payoutCents, slots: 10, deadline: "2026-12-31",
  platforms: ["tiktok"], summary: "", steps: ["x"], hashtags: [], exampleUrls: [], createdAt: "",
});
let n = 0;
const sub = (campaignId: string, creator: string, status: Submission["status"] = "approved"): Submission => ({
  id: `s${n++}`, campaignId, creator, url: `https://www.tiktok.com/@a/video/${n}`, platform: "tiktok",
  status, note: "", submittedAt: "", reviewedAt: null,
});

describe("payoutReport", () => {
  const campaigns = [campaign("a", 12000, "Breakfast"), campaign("b", 2550, "Study")];
  const subs = [
    sub("a", "maya"), sub("a", "maya"), sub("b", "maya"),
    sub("b", "sam"), sub("b", "sam", "pending"), sub("a", "sam", "rejected"),
    sub("gone", "sam"),
  ];

  it("totals approved videos per creator and campaign, biggest first", () => {
    expect(payoutReport(campaigns, subs)).toEqual([
      { creator: "maya", brand: "Brand, Inc.", campaign: "Breakfast", approvedVideos: 2, payoutCents: 24000 },
      { creator: "maya", brand: "Brand, Inc.", campaign: "Study", approvedVideos: 1, payoutCents: 2550 },
      { creator: "sam", brand: "Brand, Inc.", campaign: "Study", approvedVideos: 1, payoutCents: 2550 },
    ]);
  });

  it("writes CSV with quoting, a total row and formula protection", () => {
    const rows = payoutReport(campaigns, subs);
    rows[2].creator = "=HYPERLINK(1)";
    expect(payoutCsv(rows).split("\r\n")).toEqual([
      "creator,brand,campaign,approved_videos,payout_usd",
      'maya,"Brand, Inc.",Breakfast,2,240.00',
      'maya,"Brand, Inc.",Study,1,25.50',
      `'=HYPERLINK(1),"Brand, Inc.",Study,1,25.50`,
      "TOTAL,,,4,291.00",
      "",
    ]);
  });

  it("is just a header and zero total when nothing is approved", () => {
    expect(payoutCsv(payoutReport(campaigns, []))).toBe("creator,brand,campaign,approved_videos,payout_usd\r\nTOTAL,,,0,0.00\r\n");
  });
});
