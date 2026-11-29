import { useState, type Dispatch } from "react";
import { checkSubmission, deadlineLabel, formatMoney, isOpen, slotsLeft } from "../lib/campaigns";
import { detectPlatform } from "../lib/platform";
import { newId, type Action } from "../lib/store";
import type { AppState, Campaign } from "../lib/types";
import { BrandMark, PlatformBadge, StatusBadge } from "./Badges";

interface Props {
  campaign: Campaign | undefined;
  state: AppState;
  now: Date;
  dispatch: Dispatch<Action>;
  onBack: () => void;
}

export default function CampaignDetail({ campaign, state, now, dispatch, onBack }: Props) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  if (!campaign) {
    return (
      <section>
        <button className="link" onClick={onBack}>← All campaigns</button>
        <p className="empty">This campaign no longer exists.</p>
      </section>
    );
  }

  const mine = state.submissions.filter((s) => s.campaignId === campaign.id && s.creator === state.creator);
  const detected = url.trim() ? detectPlatform(url) : null;
  const open = isOpen(campaign, now);
  const left = slotsLeft(campaign, state.submissions);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const check = checkSubmission(url, campaign, state.submissions, now);
    if (!check.ok) {
      setError(check.error);
      setSent(false);
      return;
    }
    dispatch({
      type: "submit",
      submission: {
        id: newId("sub"),
        campaignId: campaign.id,
        creator: state.creator,
        url: check.url,
        platform: check.platform,
        status: "pending",
        note: "",
        submittedAt: new Date().toISOString(),
        reviewedAt: null,
      },
    });
    setUrl("");
    setError("");
    setSent(true);
  };

  return (
    <section className="detail">
      <button className="link" onClick={onBack}>← All campaigns</button>

      <div className="detail-head">
        <BrandMark brand={campaign.brand} />
        <div>
          <div className="brand">{campaign.brand}</div>
          <h1>{campaign.title}</h1>
          <div className="badges">
            {campaign.platforms.map((p) => (
              <PlatformBadge key={p} platform={p} />
            ))}
            <span className="badge">{campaign.category}</span>
          </div>
        </div>
      </div>

      <div className="stats">
        <div><strong>{formatMoney(campaign.payoutCents)}</strong><span>per approved video</span></div>
        <div><strong>{deadlineLabel(campaign, now)}</strong><span>deadline {campaign.deadline}</span></div>
        <div><strong>{left}</strong><span>paid slots left</span></div>
      </div>

      <div className="columns">
        <div>
          <h2>The brief</h2>
          {campaign.summary && <p>{campaign.summary}</p>}
          <ol className="steps">
            {campaign.steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
          {campaign.hashtags.length > 0 && (
            <p className="hashtags">
              {campaign.hashtags.map((h) => (
                <code key={h}>{h}</code>
              ))}
            </p>
          )}
          {campaign.exampleUrls.length > 0 && (
            <>
              <h2>Examples to learn from</h2>
              <ul className="examples">
                {campaign.exampleUrls.map((u) => (
                  <li key={u}>
                    <a href={u} target="_blank" rel="noreferrer">{u.replace(/^https?:\/\//, "")}</a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <div>
          <h2>Submit your video</h2>
          {open && left > 0 ? (
            <form onSubmit={submit} className="submit-form">
              <label htmlFor="video-url">Video link</label>
              <input
                id="video-url"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  setError("");
                  setSent(false);
                }}
                placeholder="https://www.tiktok.com/@you/video/…"
                autoComplete="off"
              />
              <div className="hint">
                {detected ? <>Detected: <PlatformBadge platform={detected} /></> : "Paste a public TikTok, Instagram Reel or YouTube Shorts link."}
              </div>
              {error && <div className="error" role="alert">{error}</div>}
              {sent && <div className="success" role="status">Submitted! The brand will review it soon.</div>}
              <button type="submit" className="primary">Submit for review</button>
            </form>
          ) : (
            <p className="empty">{open ? "All paid slots are filled." : "This campaign has closed."}</p>
          )}

          <h2>Your submissions</h2>
          {mine.length === 0 ? (
            <p className="empty">Nothing yet.</p>
          ) : (
            <ul className="sub-list">
              {mine.map((s) => (
                <li key={s.id}>
                  <a href={s.url} target="_blank" rel="noreferrer">{s.url.replace(/^https?:\/\//, "")}</a>
                  <StatusBadge status={s.status} />
                  {s.note && <div className="note">“{s.note}”</div>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
