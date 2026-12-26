import { Fragment } from "react";
import { KNOWN_EMOJIS, fluentEmojiSrc } from "@/lib/emoji";

interface EmojiProps {
  emoji: string;
  /** Pixels, or a CSS length such as "1.15em" to follow the text size. */
  size?: number | string;
  className?: string;
}

/**
 * An emoji drawn with Fluent Emoji 3D artwork, so it looks the same on every
 * device. Decorative: the text next to it carries the meaning. Falls back to
 * the plain emoji when there is no artwork for it.
 */
export function Emoji({ emoji, size = 24, className = "" }: EmojiProps) {
  const src = fluentEmojiSrc(emoji);
  if (!src) {
    return (
      <span className={className} aria-hidden>
        {emoji}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- tiny static WebP; the image optimizer would only add a server round trip
    <img
      src={src}
      alt=""
      aria-hidden
      width={typeof size === "number" ? size : undefined}
      height={typeof size === "number" ? size : undefined}
      style={{ width: size, height: size }}
      decoding="async"
      draggable={false}
      className={`inline-block shrink-0 select-none align-[-0.15em] ${className}`}
    />
  );
}

const EMOJI_PATTERN = new RegExp(
  `(${KNOWN_EMOJIS.map((e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})\\uFE0F?`,
  "u",
);

/** Text with its known emojis drawn as Fluent artwork, sized to the text. */
export function EmojiText({ text, size = "1.15em" }: { text: string; size?: number | string }) {
  const parts = text.split(EMOJI_PATTERN);
  return (
    <>
      {parts.map((part, i) =>
        // split() with a capture group puts the matches at odd indexes.
        i % 2 === 1 ? <Emoji key={i} emoji={part} size={size} /> : <Fragment key={i}>{part}</Fragment>,
      )}
    </>
  );
}
