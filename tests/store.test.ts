import { seedState } from "../src/lib/seed";
import { loadState, reducer, saveState } from "../src/lib/store";

describe("store", () => {
  it("reviews only pending submissions and withdraws only pending ones", () => {
    const state = seedState(new Date(2026, 10, 20));
    const pending = state.submissions.find((s) => s.status === "pending")!;
    const approved = state.submissions.find((s) => s.status === "approved")!;

    const reviewed = reducer(state, { type: "review", id: pending.id, status: "rejected", note: " Too dark ", at: "t" });
    expect(reviewed.submissions.find((s) => s.id === pending.id)).toMatchObject({ status: "rejected", note: "Too dark", reviewedAt: "t" });

    const again = reducer(reviewed, { type: "review", id: pending.id, status: "approved", note: "", at: "t2" });
    expect(again.submissions.find((s) => s.id === pending.id)?.status).toBe("rejected");

    expect(reducer(state, { type: "withdraw", id: approved.id }).submissions).toHaveLength(state.submissions.length);
    expect(reducer(state, { type: "withdraw", id: pending.id }).submissions).toHaveLength(state.submissions.length - 1);
  });

  it("keeps the old creator name when the new one is blank", () => {
    const state = seedState();
    expect(reducer(state, { type: "set-creator", name: "  " }).creator).toBe("you");
    expect(reducer(state, { type: "set-creator", name: " sam " }).creator).toBe("sam");
  });

  it("round-trips through storage and falls back to sample data on bad input", () => {
    const memory = new Map<string, string>();
    const storage = { getItem: (k: string) => memory.get(k) ?? null, setItem: (k: string, v: string) => void memory.set(k, v) };
    const state = reducer(seedState(), { type: "set-creator", name: "sam" });
    saveState(state, storage);
    expect(loadState(storage).creator).toBe("sam");

    memory.set("reel-rally:v1", "{not json");
    expect(loadState(storage).creator).toBe("you");
    expect(loadState(undefined).campaigns.length).toBe(4);
  });

  it("seeds deadlines relative to today", () => {
    const state = seedState(new Date(2026, 0, 30));
    expect(state.campaigns.map((c) => c.deadline)).toEqual(["2026-02-02", "2026-02-08", "2026-01-30", "2026-01-26"]);
  });
});
