import { seedState, STATE_VERSION } from "./seed";
import type { AppState, Campaign, Submission, SubmissionStatus } from "./types";

export type Action =
  | { type: "add-campaign"; campaign: Campaign }
  | { type: "submit"; submission: Submission }
  | { type: "review"; id: string; status: Exclude<SubmissionStatus, "pending">; note: string; at: string }
  | { type: "withdraw"; id: string }
  | { type: "set-creator"; name: string }
  | { type: "reset"; state: AppState };

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "add-campaign":
      return { ...state, campaigns: [action.campaign, ...state.campaigns] };
    case "submit":
      return { ...state, submissions: [action.submission, ...state.submissions] };
    case "review":
      return {
        ...state,
        submissions: state.submissions.map((s) =>
          s.id === action.id && s.status === "pending"
            ? { ...s, status: action.status, note: action.note.trim(), reviewedAt: action.at }
            : s,
        ),
      };
    case "withdraw":
      // Only pending submissions can be withdrawn; reviewed ones are part of the payout record.
      return {
        ...state,
        submissions: state.submissions.filter((s) => !(s.id === action.id && s.status === "pending")),
      };
    case "set-creator":
      return { ...state, creator: action.name.trim() || state.creator };
    case "reset":
      return action.state;
  }
}

const KEY = "reel-rally:v1";

/** Reads saved state. Falls back to sample data if storage is empty, blocked or from another version. */
export function loadState(storage: Pick<Storage, "getItem"> | undefined = globalThis.localStorage): AppState {
  try {
    const raw = storage?.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (parsed.version === STATE_VERSION && Array.isArray(parsed.campaigns) && Array.isArray(parsed.submissions)) {
        return parsed;
      }
    }
  } catch {
    // ignore unreadable storage
  }
  return seedState();
}

export function saveState(state: AppState, storage: Pick<Storage, "setItem"> | undefined = globalThis.localStorage): void {
  try {
    storage?.setItem(KEY, JSON.stringify(state));
  } catch {
    // storage full or blocked: the app keeps working in memory
  }
}

export function newId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
