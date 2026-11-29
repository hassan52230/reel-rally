import { PLATFORM_LABEL } from "../lib/platform";
import type { Platform, SubmissionStatus } from "../lib/types";

export function PlatformBadge({ platform }: { platform: Platform }) {
  return <span className={`badge platform-${platform}`}>{PLATFORM_LABEL[platform]}</span>;
}

export function StatusBadge({ status }: { status: SubmissionStatus }) {
  const label = { pending: "Pending review", approved: "Approved", rejected: "Rejected" }[status];
  return <span className={`badge status-${status}`}>{label}</span>;
}

export function BrandMark({ brand }: { brand: string }) {
  const initials = brand
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  let hue = 0;
  for (const ch of brand) hue = (hue * 31 + ch.charCodeAt(0)) % 360;
  return (
    <div className="brand-mark" style={{ background: `hsl(${hue} 60% 45%)` }} aria-hidden>
      {initials}
    </div>
  );
}
