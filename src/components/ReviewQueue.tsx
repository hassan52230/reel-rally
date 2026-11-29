import { useState, type Dispatch } from "react";
import { formatMoney, slotsLeft } from "../lib/campaigns";
import type { Action } from "../lib/store";
import type { AppState } from "../lib/types";
import { PlatformBadge, StatusBadge } from "./Badges";

interface Props {
  state: AppState;
  dispatch: Dispatch<Action>;
}

export default function ReviewQueue({ state, dispatch }: Props) {
  const [notes, setNotes] = useState<Record<string, string>>({});
  const campaigns = new Map(state.campaigns.map((c) => [c.id, c]));
  const pending = state.submissions.filter((s) => s.status === "pending");
  const reviewed = state.submissions.filter((s) => s.status !== "pending").slice(0, 10);

  const review = (id: string, status: "approved" | "rejected") => {
    dispatch({ type: "review", id, status, note: notes[id] ?? "", at: new Date().toISOString() });
    setNotes(({ [id]: _, ...rest }) => rest);
  };

  return (
    <section>
      <h2>Waiting for review</h2>
      {pending.length === 0 && <p className="empty">All caught up. New submissions show up here.</p>}
      <div className="review-list">
        {pending.map((s) => {
          const c = campaigns.get(s.campaignId);
          const full = c ? slotsLeft(c, state.submissions) === 0 : false;
          return (
            <div key={s.id} className="card review-card">
              <div className="review-head">
                <div>
                  <div className="brand">{c ? `${c.brand}: ${c.title}` : "Deleted campaign"}</div>
                  <div className="creator">@{s.creator} · {new Date(s.submittedAt).toLocaleString()}</div>
                </div>
                <PlatformBadge platform={s.platform} />
              </div>
              <a href={s.url} target="_blank" rel="noreferrer" className="video-link">{s.url}</a>
              {c && <div className="hint">Pays {formatMoney(c.payoutCents)} if approved{full ? " · all slots are filled" : ""}</div>}
              <input
                placeholder="Feedback for the creator (optional)"
                value={notes[s.id] ?? ""}
                onChange={(e) => setNotes({ ...notes, [s.id]: e.target.value })}
                aria-label="Feedback"
              />
              <div className="actions">
                <button className="primary" disabled={full} onClick={() => review(s.id, "approved")}>Approve</button>
                <button className="danger" onClick={() => review(s.id, "rejected")}>Reject</button>
              </div>
            </div>
          );
        })}
      </div>

      {reviewed.length > 0 && (
        <>
          <h2>Recently reviewed</h2>
          <ul className="sub-list">
            {reviewed.map((s) => (
              <li key={s.id}>
                @{s.creator} · {campaigns.get(s.campaignId)?.title ?? "Deleted campaign"} <StatusBadge status={s.status} />
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
