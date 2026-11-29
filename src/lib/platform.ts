import type { Platform } from "./types";

export const PLATFORM_LABEL: Record<Platform, string> = {
  tiktok: "TikTok",
  instagram: "Instagram",
  youtube: "YouTube Shorts",
};

const PATTERNS: Record<Platform, RegExp> = {
  // tiktok.com/@user/video/123, vm.tiktok.com/ABC, tiktok.com/t/ABC
  tiktok: /^(?:www\.|m\.)?tiktok\.com\/(?:@[\w.-]+\/video\/\d+|t\/\w+)\/?$|^vm\.tiktok\.com\/\w+\/?$/,
  // instagram.com/reel/ABC, instagram.com/p/ABC
  instagram: /^(?:www\.)?instagram\.com\/(?:reels?|p)\/[\w-]+\/?$/,
  // youtube.com/shorts/ABC, youtu.be/ABC
  youtube: /^(?:www\.|m\.)?youtube\.com\/shorts\/[\w-]{6,}\/?$|^youtu\.be\/[\w-]{6,}\/?$/,
};

/** Strips the scheme, query string and fragment so links can be matched and compared. */
export function normalizeUrl(raw: string): string {
  let url = raw.trim();
  url = url.replace(/^https?:\/\//i, "");
  url = url.split(/[?#]/)[0];
  url = url.replace(/\/+$/, "");
  const slash = url.indexOf("/");
  const host = (slash === -1 ? url : url.slice(0, slash)).toLowerCase();
  return slash === -1 ? host : host + url.slice(slash);
}

/** Returns the platform a video link belongs to, or null if it isn't a recognised video link. */
export function detectPlatform(raw: string): Platform | null {
  const url = normalizeUrl(raw);
  if (!url) return null;
  for (const platform of Object.keys(PATTERNS) as Platform[]) {
    if (PATTERNS[platform].test(url)) return platform;
  }
  return null;
}
