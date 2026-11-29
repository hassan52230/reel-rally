import { detectPlatform, normalizeUrl } from "../src/lib/platform";

describe("detectPlatform", () => {
  it.each([
    ["https://www.tiktok.com/@maya.moves/video/7301234567890123456", "tiktok"],
    ["tiktok.com/@a_b/video/123?is_from_webapp=1", "tiktok"],
    ["https://vm.tiktok.com/ZMabc123/", "tiktok"],
    ["https://www.instagram.com/reel/C1a2B3c4D5e/", "instagram"],
    ["HTTPS://Instagram.com/p/AbC-12_x", "instagram"],
    ["https://youtube.com/shorts/dQw4w9WgXcQ?feature=share", "youtube"],
    ["https://youtu.be/dQw4w9WgXcQ", "youtube"],
  ])("%s → %s", (url, platform) => {
    expect(detectPlatform(url)).toBe(platform);
  });

  it.each([
    "",
    "hello",
    "https://www.tiktok.com/@maya.moves",
    "https://www.instagram.com/maya.moves/",
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "https://tiktok.com.evil.example/@a/video/1",
    "https://example.com/reel/abc",
  ])("rejects %j", (url) => {
    expect(detectPlatform(url)).toBeNull();
  });
});

describe("normalizeUrl", () => {
  it("drops scheme, query, fragment and trailing slashes, and lowercases only the host", () => {
    expect(normalizeUrl(" https://WWW.Instagram.com/reel/AbC/?igsh=x#top ")).toBe("www.instagram.com/reel/AbC");
  });
});
