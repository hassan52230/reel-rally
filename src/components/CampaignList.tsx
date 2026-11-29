import { useMemo, useState } from "react";
import { deadlineLabel, daysLeft, formatMoney, isOpen, slotsLeft, sortByUrgency } from "../lib/campaigns";
import type { Campaign, Platform, Submission } from "../lib/types";
import { BrandMark, PlatformBadge } from "./Badges";
import { PLATFORM_LABEL } from "../lib/platform";

interface Props {
  campaigns: Campaign[];
  submissions: Submission[];
  now: Date;
  onOpen: (id: string) => void;
}

export default function CampaignList({ campaigns, submissions, now, onOpen }: Props) {
  const [platform, setPlatform] = useState<Platform | "all">("all");
  const [category, setCategory] = useState("all");
  const [showClosed, setShowClosed] = useState(false);

  const categories = useMemo(() => [...new Set(campaigns.map((c) => c.category))].sort(), [campaigns]);
  const visible = sortByUrgency(campaigns, now).filter(
    (c) =>
      (platform === "all" || c.platforms.includes(platform)) &&
      (category === "all" || c.category === category) &&
      (showClosed || isOpen(c, now)),
  );

  return (
    <section>
      <div className="filters">
        <select value={platform} onChange={(e) => setPlatform(e.target.value as Platform | "all")} aria-label="Platform">
          <option value="all">All platforms</option>
          {(Object.keys(PLATFORM_LABEL) as Platform[]).map((p) => (
            <option key={p} value={p}>
              {PLATFORM_LABEL[p]}
            </option>
          ))}
        </select>
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category">
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <label className="check">
          <input type="checkbox" checked={showClosed} onChange={(e) => setShowClosed(e.target.checked)} /> Show closed
        </label>
      </div>

      {visible.length === 0 && <p className="empty">No campaigns match these filters.</p>}

      <div className="grid">
        {visible.map((c) => {
          const days = daysLeft(c, now);
          const left = slotsLeft(c, submissions);
          return (
            <button key={c.id} className={`card campaign-card${isOpen(c, now) ? "" : " closed"}`} onClick={() => onOpen(c.id)}>
              <div className="card-head">
                <BrandMark brand={c.brand} />
                <div>
                  <div className="brand">{c.brand}</div>
                  <div className="title">{c.title}</div>
                </div>
              </div>
              <div className="payout">
                {formatMoney(c.payoutCents)} <span>per approved video</span>
              </div>
              <div className="badges">
                {c.platforms.map((p) => (
                  <PlatformBadge key={p} platform={p} />
                ))}
                <span className="badge">{c.category}</span>
              </div>
              <div className="meta">
                <span className={days >= 0 && days <= 2 ? "urgent" : ""}>{deadlineLabel(c, now)}</span>
                <span>{left === 0 ? "No slots left" : `${left} of ${c.slots} slots left`}</span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
