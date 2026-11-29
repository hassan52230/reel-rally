export type Platform = "tiktok" | "instagram" | "youtube";

export type SubmissionStatus = "pending" | "approved" | "rejected";

export interface Campaign {
  id: string;
  brand: string;
  title: string;
  category: string;
  /** Paid for each approved video, in whole cents. */
  payoutCents: number;
  /** Maximum number of videos the brand will approve. */
  slots: number;
  /** ISO date (YYYY-MM-DD); submissions close at the end of this day. */
  deadline: string;
  platforms: Platform[];
  summary: string;
  steps: string[];
  hashtags: string[];
  exampleUrls: string[];
  createdAt: string;
}

export interface Submission {
  id: string;
  campaignId: string;
  creator: string;
  url: string;
  platform: Platform;
  status: SubmissionStatus;
  note: string;
  submittedAt: string;
  reviewedAt: string | null;
}

export interface AppState {
  version: number;
  creator: string;
  campaigns: Campaign[];
  submissions: Submission[];
}
