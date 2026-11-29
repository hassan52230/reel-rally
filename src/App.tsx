import { useEffect, useReducer, useState } from "react";
import { loadState, reducer, saveState } from "./lib/store";
import { seedState } from "./lib/seed";
import CampaignList from "./components/CampaignList";
import CampaignDetail from "./components/CampaignDetail";
import MySubmissions from "./components/MySubmissions";
import ReviewQueue from "./components/ReviewQueue";
import NewCampaign from "./components/NewCampaign";

export type View =
  | { name: "campaigns" }
  | { name: "campaign"; id: string }
  | { name: "mine" }
  | { name: "review" }
  | { name: "new" };

type Role = "creator" | "brand";

export default function App() {
  const [state, dispatch] = useReducer(reducer, undefined, () => loadState());
  const [role, setRole] = useState<Role>("creator");
  const [view, setView] = useState<View>({ name: "campaigns" });
  const now = new Date();

  useEffect(() => saveState(state), [state]);

  const switchRole = (next: Role) => {
    setRole(next);
    setView(next === "creator" ? { name: "campaigns" } : { name: "review" });
  };

  const pending = state.submissions.filter((s) => s.status === "pending").length;
  const tabs: { view: View; label: string }[] =
    role === "creator"
      ? [
          { view: { name: "campaigns" }, label: "Campaigns" },
          { view: { name: "mine" }, label: "My submissions" },
        ]
      : [
          { view: { name: "review" }, label: `Review queue${pending ? ` (${pending})` : ""}` },
          { view: { name: "new" }, label: "New campaign" },
        ];

  return (
    <div className="app">
      <header className="topbar">
        <div className="logo">
          <span className="logo-mark">▶</span> Reel Rally
        </div>
        <div className="role-switch" role="group" aria-label="Role">
          {(["creator", "brand"] as Role[]).map((r) => (
            <button key={r} className={role === r ? "active" : ""} onClick={() => switchRole(r)}>
              {r === "creator" ? "I'm a creator" : "I'm a brand"}
            </button>
          ))}
        </div>
      </header>

      <nav className="tabs">
        {tabs.map((t) => (
          <button
            key={t.view.name}
            className={view.name === t.view.name || (view.name === "campaign" && t.view.name === "campaigns") ? "active" : ""}
            onClick={() => setView(t.view)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <main>
        {view.name === "campaigns" && (
          <CampaignList campaigns={state.campaigns} submissions={state.submissions} now={now} onOpen={(id) => setView({ name: "campaign", id })} />
        )}
        {view.name === "campaign" && (
          <CampaignDetail
            campaign={state.campaigns.find((c) => c.id === view.id)}
            state={state}
            now={now}
            dispatch={dispatch}
            onBack={() => setView({ name: "campaigns" })}
          />
        )}
        {view.name === "mine" && <MySubmissions state={state} dispatch={dispatch} onOpen={(id) => setView({ name: "campaign", id })} />}
        {view.name === "review" && <ReviewQueue state={state} dispatch={dispatch} />}
        {view.name === "new" && (
          <NewCampaign
            now={now}
            onCreate={(campaign) => {
              dispatch({ type: "add-campaign", campaign });
              switchRole("creator");
              setView({ name: "campaign", id: campaign.id });
            }}
          />
        )}
      </main>

      <footer className="footer">
        Data is saved in this browser only.{" "}
        <button
          className="link"
          onClick={() => {
            if (confirm("Reset all campaigns and submissions to the sample data?")) dispatch({ type: "reset", state: seedState() });
          }}
        >
          Reset demo data
        </button>
      </footer>
    </div>
  );
}
