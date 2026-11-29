import type { AppState, Campaign, Submission } from "./types";

function inDays(days: number, now: Date): string {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Sample data. Deadlines are relative to the first launch so the demo never starts expired. */
export function seedState(now: Date = new Date()): AppState {
  const created = now.toISOString();
  const campaigns: Campaign[] = [
    {
      id: "cmp-oatly-morning",
      brand: "Sunrise Oats",
      title: "My 60-second breakfast",
      category: "Food",
      payoutCents: 12000,
      slots: 10,
      deadline: inDays(3, now),
      platforms: ["tiktok", "instagram"],
      summary: "Show how you make a fast breakfast with Sunrise Oats on a busy morning.",
      steps: [
        "Film vertically, 20 to 60 seconds.",
        "Show the pack in the first 3 seconds.",
        "Say one honest thing you like about it.",
        "Use #SunriseOats and tag the brand.",
      ],
      hashtags: ["#SunriseOats", "#BreakfastHack"],
      exampleUrls: ["https://www.tiktok.com/@reelrally/video/7300000000000000001"],
      createdAt: created,
    },
    {
      id: "cmp-trail-shoes",
      brand: "Ridgeline Footwear",
      title: "First run in the Ridge 2",
      category: "Fitness",
      payoutCents: 25000,
      slots: 5,
      deadline: inDays(9, now),
      platforms: ["instagram", "youtube"],
      summary: "Take the Ridge 2 trail shoes on a real run and share first impressions.",
      steps: [
        "Shoot at least one clip outdoors on a trail or park path.",
        "Mention grip and comfort, good or bad.",
        "Keep it under 90 seconds.",
      ],
      hashtags: ["#Ridge2", "#TrailRun"],
      exampleUrls: [
        "https://www.instagram.com/reel/RR-example-1/",
        "https://youtube.com/shorts/rrExample01",
      ],
      createdAt: created,
    },
    {
      id: "cmp-study-app",
      brand: "FocusNest",
      title: "Study with me, Pomodoro style",
      category: "Education",
      payoutCents: 8000,
      slots: 20,
      deadline: inDays(0, now),
      platforms: ["tiktok", "youtube"],
      summary: "Record a time-lapse study session using the FocusNest timer.",
      steps: ["Show the timer on screen.", "Add a caption with what you studied.", "Link FocusNest in your bio or description."],
      hashtags: ["#StudyWithMe", "#FocusNest"],
      exampleUrls: [],
      createdAt: created,
    },
    {
      id: "cmp-skincare-closed",
      brand: "Dew Theory",
      title: "Night routine, no filter",
      category: "Beauty",
      payoutCents: 15000,
      slots: 8,
      deadline: inDays(-4, now),
      platforms: ["tiktok", "instagram"],
      summary: "Walk through your night routine featuring the Dew Theory gel cleanser.",
      steps: ["No beauty filters.", "Show the texture on your hand."],
      hashtags: ["#DewTheory"],
      exampleUrls: [],
      createdAt: created,
    },
  ];
  const submissions: Submission[] = [
    {
      id: "sub-seed-1",
      campaignId: "cmp-skincare-closed",
      creator: "you",
      url: "https://www.tiktok.com/@you/video/7299999999999999999",
      platform: "tiktok",
      status: "approved",
      note: "Great lighting, thanks!",
      submittedAt: created,
      reviewedAt: created,
    },
    {
      id: "sub-seed-2",
      campaignId: "cmp-trail-shoes",
      creator: "maya.moves",
      url: "https://www.instagram.com/reel/MayaRun01/",
      platform: "instagram",
      status: "pending",
      note: "",
      submittedAt: created,
      reviewedAt: null,
    },
  ];
  return { version: STATE_VERSION, creator: "you", campaigns, submissions };
}

export const STATE_VERSION = 1;
