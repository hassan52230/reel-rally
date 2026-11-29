import { useState, type Dispatch } from "react";
import { earnings, formatMoney } from "../lib/campaigns";
import type { Action } from "../lib/store";
import type { AppState, SubmissionStatus } from "../lib/types";
import { PlatformBadge, StatusBadge } from "./Badges";

interface Props {
  state: AppState;
  dispatch: Dispatch<Action>;
  onOpen: (campaignId: string) => void;
}

export default function MySubmissions({ state, dispatch, onOpen }: Props) {
  const [filter, setFilter] = useState<SubmissionStatus | "all">("all");
  const [name, setName] = useState(state.creator);
  const totals = earnings(state.creator, state.campaigns, state.submissions);
  const campaigns = new Map(state.campaigns.map((c) => [c.id, c]));
  const mine = state.submissions.filter((s) => s.creator === state.creator && (filter === "all" || s.status === filter));

  return (
    <section>
      <form
        className="creator-name"
        onSubmit={(e) => {
          e.preventDefault();
          dispatch({ type: "set-creator", name });
        }}
      >
        <label htmlFor="creator">Creator handle</label>
        <input id="creator" value={name} onChange={(e) => setName(e.target.value)} />
        <button type="submit">Switch</button>
      </form>

      <div className="stats">
        <div><strong>{formatMoney(totals.approvedCents)}</strong><span>earned ({totals.approved} approved)</span></div>
        <div><strong>{formatMoney(totals.pendingCents)}</strong><span>waiting ({totals.pending} pending)</span></div>
        <div><strong>{totals.rejected}</strong><span>rejected</span></div>
      </div>

      <div className="filters">
        {(["all", "pending", "approved", "rejected"] as const).map((f) => (
          <button key={f} className={`chip${filter === f ? " active" : ""}`} onClick={() => setFilter(f)}>
            {f[0].toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {mine.length === 0 ? (
        <p className="empty">No submissions here yet. Pick a campaign and send your first video.</p>
      ) : (
        <table className="table">
          <thead>
            <tr><th>Campaign</th><th>Video</th><th>Status</th><th>Submitted</th><th /></tr>
          </thead>
          <tbody>
            {mine.map((s) => {
              const c = campaigns.get(s.campaignId);
              return (
                <tr key={s.id}>
                  <td>
                    {c ? <button className="link" onClick={() => onOpen(c.id)}>{c.brand}: {c.title}</button> : "Deleted campaign"}
                  </td>
                  <td>
                    <PlatformBadge platform={s.platform} />{" "}
                    <a href={s.url} target="_blank" rel="noreferrer">open</a>
                  </td>
                  <td>
                    <StatusBadge status={s.status} />
                    {s.note && <div className="note">“{s.note}”</div>}
                  </td>
                  <td>{new Date(s.submittedAt).toLocaleDateString()}</td>
                  <td>
                    {s.status === "pending" && (
                      <button className="link danger" onClick={() => dispatch({ type: "withdraw", id: s.id })}>Withdraw</button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}
