import { useState } from "react";
import { parseCampaignDraft, type CampaignDraft } from "../lib/campaigns";
import { PLATFORM_LABEL } from "../lib/platform";
import { newId } from "../lib/store";
import type { Campaign, Platform } from "../lib/types";

const EMPTY: CampaignDraft = {
  brand: "",
  title: "",
  category: "",
  payout: "",
  slots: "5",
  deadline: "",
  platforms: ["tiktok"],
  summary: "",
  steps: "",
  hashtags: "",
  exampleUrls: "",
};

export default function NewCampaign({ now, onCreate }: { now: Date; onCreate: (c: Campaign) => void }) {
  const [draft, setDraft] = useState(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof CampaignDraft, string>>>({});

  const set = <K extends keyof CampaignDraft>(key: K, value: CampaignDraft[K]) => setDraft({ ...draft, [key]: value });
  const togglePlatform = (p: Platform) =>
    set("platforms", draft.platforms.includes(p) ? draft.platforms.filter((x) => x !== p) : [...draft.platforms, p]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = parseCampaignDraft(draft, now);
    setErrors(result.errors);
    if (result.campaign) {
      onCreate({ ...result.campaign, id: newId("cmp"), createdAt: new Date().toISOString() });
      setDraft(EMPTY);
    }
  };

  const field = (key: keyof CampaignDraft, label: string, input: React.ReactNode) => (
    <div className="field">
      <label htmlFor={key}>{label}</label>
      {input}
      {errors[key] && <div className="error">{errors[key]}</div>}
    </div>
  );
  const text = (key: Exclude<keyof CampaignDraft, "platforms">, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <input id={key} value={draft[key]} onChange={(e) => set(key, e.target.value)} {...props} />
  );
  const area = (key: Exclude<keyof CampaignDraft, "platforms">, placeholder: string) => (
    <textarea id={key} rows={4} value={draft[key]} onChange={(e) => set(key, e.target.value)} placeholder={placeholder} />
  );

  return (
    <form className="new-campaign" onSubmit={submit} noValidate>
      <h2>Launch a campaign</h2>
      <div className="form-grid">
        {field("brand", "Brand name", text("brand"))}
        {field("title", "Campaign title", text("title"))}
        {field("category", "Category", text("category", { placeholder: "Food, Fitness, Tech…" }))}
        {field("payout", "Payout per approved video (USD)", text("payout", { inputMode: "decimal", placeholder: "100" }))}
        {field("slots", "Paid slots", text("slots", { inputMode: "numeric" }))}
        {field("deadline", "Deadline", text("deadline", { type: "date" }))}
      </div>
      {field(
        "platforms",
        "Platforms",
        <div className="checks">
          {(Object.keys(PLATFORM_LABEL) as Platform[]).map((p) => (
            <label key={p} className="check">
              <input type="checkbox" checked={draft.platforms.includes(p)} onChange={() => togglePlatform(p)} /> {PLATFORM_LABEL[p]}
            </label>
          ))}
        </div>,
      )}
      {field("summary", "Summary", area("summary", "What should creators make?"))}
      {field("steps", "Requirements (one per line)", area("steps", "Film vertically\nShow the product in the first 3 seconds"))}
      {field("hashtags", "Hashtags", text("hashtags", { placeholder: "#YourBrand #Launch" }))}
      {field("exampleUrls", "Example video links (one per line, optional)", area("exampleUrls", "https://www.instagram.com/reel/…"))}
      <button type="submit" className="primary">Publish campaign</button>
    </form>
  );
}
