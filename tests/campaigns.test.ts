import {
  checkSubmission,
  daysLeft,
  deadlineLabel,
  earnings,
  formatMoney,
  parseCampaignDraft,
  slotsLeft,
  sortByUrgency,
  type CampaignDraft,
} from "../src/lib/campaigns";
import type { Campaign, Submission } from "../src/lib/types";

const NOW = new Date(2026, 10, 20, 15, 0); // 20 Nov 2026, 15:00 local

function campaign(over: Partial<Campaign> = {}): Campaign {
  return {
    id: "c1",
    brand: "Brand",
    title: "Title",
    category: "Food",
    payoutCents: 10000,
    slots: 2,
    deadline: "2026-11-25",
    platforms: ["tiktok", "instagram"],
    summary: "",
    steps: ["Do it"],
    hashtags: [],
    exampleUrls: [],
    createdAt: NOW.toISOString(),
    ...over,
  };
}

function submission(over: Partial<Submission> = {}): Submission {
  return {
    id: "s" + Math.random(),
    campaignId: "c1",
    creator: "you",
    url: "https://www.tiktok.com/@you/video/1",
    platform: "tiktok",
    status: "pending",
    note: "",
    submittedAt: NOW.toISOString(),
    reviewedAt: null,
    ...over,
  };
}

const TIKTOK = "https://www.tiktok.com/@you/video/999";

describe("deadlines", () => {
  it("counts whole days and stays open through the deadline day", () => {
    expect(daysLeft(campaign({ deadline: "2026-11-25" }), NOW)).toBe(5);
    expect(deadlineLabel(campaign({ deadline: "2026-11-21" }), NOW)).toBe("1 day left");
    expect(deadlineLabel(campaign({ deadline: "2026-11-20" }), NOW)).toBe("Closes today");
    expect(deadlineLabel(campaign({ deadline: "2026-11-19" }), NOW)).toBe("Closed");
  });

  it("sorts open campaigns by soonest deadline, closed ones last", () => {
    const sorted = sortByUrgency(
      [
        campaign({ id: "late", deadline: "2026-12-30" }),
        campaign({ id: "old", deadline: "2026-11-01" }),
        campaign({ id: "soon", deadline: "2026-11-20" }),
        campaign({ id: "older", deadline: "2026-10-01" }),
      ],
      NOW,
    );
    expect(sorted.map((c) => c.id)).toEqual(["soon", "late", "old", "older"]);
  });
});

describe("checkSubmission", () => {
  it("accepts a valid link and returns a clean https URL", () => {
    expect(checkSubmission(TIKTOK + "?lang=en", campaign(), [], NOW)).toEqual({
      ok: true,
      platform: "tiktok",
      url: "https://www.tiktok.com/@you/video/999",
    });
  });

  it("rejects empty and non-video links", () => {
    expect(checkSubmission("  ", campaign(), [], NOW)).toMatchObject({ ok: false, error: "Paste the link to your video." });
    expect(checkSubmission("https://example.com", campaign(), [], NOW).ok).toBe(false);
  });

  it("rejects platforms the campaign doesn't accept", () => {
    const result = checkSubmission("https://youtu.be/abcdefgh", campaign(), [], NOW);
    expect(result).toEqual({ ok: false, error: "This campaign only accepts TikTok or Instagram videos." });
  });

  it("rejects closed campaigns", () => {
    expect(checkSubmission(TIKTOK, campaign({ deadline: "2026-11-19" }), [], NOW)).toMatchObject({ ok: false, error: "This campaign has closed." });
  });

  it("rejects when every paid slot is approved", () => {
    const subs = [submission({ status: "approved" }), submission({ status: "approved", url: TIKTOK + "1" })];
    expect(slotsLeft(campaign(), subs)).toBe(0);
    expect(checkSubmission(TIKTOK, campaign(), subs, NOW).ok).toBe(false);
  });

  it("rejects duplicates even when written differently", () => {
    const subs = [submission({ url: "https://www.tiktok.com/@you/video/999" })];
    expect(checkSubmission("www.TIKTOK.com/@you/video/999/?x=1", campaign(), subs, NOW)).toMatchObject({
      ok: false,
      error: "This video has already been submitted.",
    });
  });
});

describe("earnings", () => {
  it("sums approved and pending payouts for one creator only", () => {
    const campaigns = [campaign(), campaign({ id: "c2", payoutCents: 2550 })];
    const subs = [
      submission({ status: "approved" }),
      submission({ status: "approved", campaignId: "c2" }),
      submission({ status: "pending", campaignId: "c2" }),
      submission({ status: "rejected" }),
      submission({ status: "approved", creator: "someone-else" }),
    ];
    expect(earnings("you", campaigns, subs)).toEqual({ approvedCents: 12550, pendingCents: 2550, approved: 2, pending: 1, rejected: 1 });
    expect(formatMoney(12550)).toBe("$125.50");
  });
});

describe("parseCampaignDraft", () => {
  const draft: CampaignDraft = {
    brand: " Acme ",
    title: "Launch",
    category: "",
    payout: "$1,250.5",
    slots: "3",
    deadline: "2026-11-20",
    platforms: ["youtube"],
    summary: "",
    steps: "Film it\n\n  Post it  ",
    hashtags: "#Acme, launch ##New",
    exampleUrls: "https://youtu.be/abcdefgh",
  };

  it("builds a campaign from a valid form", () => {
    const { errors, campaign: c } = parseCampaignDraft(draft, NOW);
    expect(errors).toEqual({});
    expect(c).toMatchObject({
      brand: "Acme",
      category: "General",
      payoutCents: 125050,
      slots: 3,
      steps: ["Film it", "Post it"],
      hashtags: ["#Acme", "#launch", "#New"],
    });
  });

  it("reports every invalid field", () => {
    const { errors, campaign: c } = parseCampaignDraft(
      { ...draft, brand: "", payout: "0", slots: "1.5", deadline: "2026-11-01", platforms: [], steps: "", exampleUrls: "nope" },
      NOW,
    );
    expect(c).toBeUndefined();
    expect(Object.keys(errors).sort()).toEqual(["brand", "deadline", "exampleUrls", "payout", "platforms", "slots", "steps"]);
  });
});
