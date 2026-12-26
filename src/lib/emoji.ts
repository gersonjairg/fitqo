/**
 * Emojis the app shows, mapped to Microsoft's Fluent Emoji 3D artwork
 * (MIT, github.com/microsoft/fluentui-emoji) in /public/emoji, 128 px WebP.
 * Same look on every device instead of each OS's own emoji font.
 * Pick by idea, not by literal emoji, and prefer objects over people:
 * full-body figures turn into blobs below ~32 px.
 * To add one: download its 3D PNG (default skin tone), convert it to
 * 128 px WebP in /public/emoji and add it here.
 */
const FLUENT_EMOJI: Record<string, string> = {
  "🔥": "fire",
  "💪": "flexed-biceps",
  "🧊": "ice",
  "🥗": "green-salad",
  "🚀": "rocket",
  "👋": "waving-hand",
  "🎯": "bullseye",
  "🍽️": "fork-and-knife-with-plate",
  "🍳": "cooking",
  "🌱": "seedling",
  "⚡": "high-voltage",
  "🥑": "avocado",
  "🛋️": "couch-and-lamp",
  "🔄": "counterclockwise-arrows-button",
  "📈": "chart-increasing",
  "💻": "laptop",
  "🐢": "turtle",
  "🐇": "rabbit",
  "🏗️": "building-construction",
  "🏆": "trophy",
  "🎉": "party-popper",
  "🍞": "bread",
  "🍚": "cooked-rice",
  "🍗": "poultry-leg",
  "🍌": "banana",
  "⚖️": "balance-scale",
  "♂️": "male-sign",
  "♀️": "female-sign",
  "✅": "check-mark-button",
  "📸": "camera-with-flash",
  "🍎": "red-apple",
  "🎂": "birthday-cake",
  "📏": "straight-ruler",
  "🔐": "locked-with-key",
  "🔗": "link",
  "📦": "package",
  "🛡️": "shield",
  "📝": "memo",
  "🚪": "door",
  "📅": "calendar",
  "⏱️": "stopwatch",
  "👟": "running-shoe",
  "🚲": "bicycle",
};

/** Strip the variation selector so "⚖️" and "⚖" match. */
function normalize(emoji: string): string {
  return emoji.replace(/\uFE0F/g, "");
}

const BY_EMOJI = new Map(Object.entries(FLUENT_EMOJI).map(([emoji, slug]) => [normalize(emoji), slug]));

/** Image path for an emoji, or null when it has no Fluent artwork yet. */
export function fluentEmojiSrc(emoji: string): string | null {
  const slug = BY_EMOJI.get(normalize(emoji));
  return slug ? `/emoji/${slug}.webp` : null;
}

/** Every known emoji, for splitting text (longest first so multi-codepoint ones win). */
export const KNOWN_EMOJIS = [...BY_EMOJI.keys()].sort((a, b) => b.length - a.length);
