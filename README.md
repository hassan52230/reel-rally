# ▶ Reel Rally

**A two-sided marketplace for paid UGC campaigns.** Brands post short-video campaigns with a
brief and a payout per approved video. Creators browse them, submit their TikTok, Instagram Reel
or YouTube Shorts links, and track approvals and earnings. Brands review submissions in a queue.

Runs entirely in the browser: no backend, no account, no API keys.

## Features

**Creator side**
- Campaign board sorted by urgency (open campaigns by soonest deadline, closed ones last), with
  platform and category filters.
- Campaign page with the brief, numbered requirements, hashtags and example videos.
- Link submission with live platform detection. A submission is rejected when the link isn't a
  video link, the platform isn't accepted, the campaign has closed, all paid slots are taken, or
  the same video was already submitted (`?utm=` junk and `https://` differences are ignored).
- "My submissions" with status, brand feedback, withdraw for pending ones, and an earnings
  summary (earned / waiting / rejected).

**Brand side**
- Review queue with approve / reject and optional feedback for the creator.
- Approving is blocked once a campaign's paid slots are filled, so a brand never overspends.
- Payout report: total owed to creators, and a CSV download with one row per creator and
  campaign (approved videos and amount), ready for accounting.
- "New campaign" form with validation (payout, slots, deadline, platforms, requirements,
  example links).

Data lives in `localStorage`, versioned, with a fallback to the sample data if it's missing or
unreadable. "Reset demo data" in the footer restores the samples. Sample deadlines are relative
to the day you first open the app, so the demo never starts out expired.

## Tech stack

React 18 · TypeScript (strict) · Vite 5 · Vitest. No UI library: plain CSS with light and dark
themes and a mobile layout.

## Getting started

```bash
git clone https://github.com/hassan52230/reel-rally.git
cd reel-rally
npm install
npm run dev        # http://localhost:5173
```

```bash
npm test           # unit tests
npm run build      # type-check + production build into dist/
```

## Project structure

```
src/
├── lib/
│   ├── types.ts        # Campaign, Submission, AppState
│   ├── platform.ts     # Video link normalising and platform detection
│   ├── campaigns.ts    # Deadlines, slots, sorting, earnings, submission + form validation
│   ├── payouts.ts      # Payout report and CSV export
│   ├── store.ts        # Reducer and localStorage persistence
│   └── seed.ts         # Sample campaigns
├── components/         # CampaignList, CampaignDetail, MySubmissions, ReviewQueue, NewCampaign
├── App.tsx             # Role switch (creator / brand) and navigation
└── styles.css
tests/                  # Vitest tests for all of src/lib
```

All the business rules are pure functions in `src/lib`, so they're tested without a browser and
can move to a server unchanged.

## Ideas for next steps

- A real backend (for example Supabase) so brands and creators share data across devices.
- Fetch video thumbnails and view counts through the platforms' oEmbed endpoints.
- Payouts through Stripe Connect once a submission is approved.

## Author

**Hassan Ghaffar** · GitHub: [@hassan52230](https://github.com/hassan52230)

Questions, ideas or bug reports are welcome: open an issue on this repository.

## License

MIT
