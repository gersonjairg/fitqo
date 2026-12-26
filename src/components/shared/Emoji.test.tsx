import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { Emoji, EmojiText } from "./Emoji";
import { fluentEmojiSrc } from "@/lib/emoji";

describe("fluentEmojiSrc", () => {
  it("finds the artwork with or without the variation selector", () => {
    expect(fluentEmojiSrc("🔥")).toBe("/emoji/fire.webp");
    expect(fluentEmojiSrc("⚖️")).toBe("/emoji/balance-scale.webp");
    expect(fluentEmojiSrc("⚖")).toBe("/emoji/balance-scale.webp");
    expect(fluentEmojiSrc("❤️‍🔥")).toBe("/emoji/heart-on-fire.webp");
  });

  it("returns null for emojis without artwork", () => {
    expect(fluentEmojiSrc("🦄")).toBeNull();
  });
});

describe("Emoji", () => {
  it("draws known emojis as decorative images", () => {
    const { container } = render(<Emoji emoji="🧊" size={20} />);
    const img = container.querySelector("img");
    expect(img?.getAttribute("src")).toBe("/emoji/ice.webp");
    expect(img?.getAttribute("alt")).toBe("");
  });

  it("falls back to the plain emoji", () => {
    const { container } = render(<Emoji emoji="🦄" />);
    expect(container.textContent).toBe("🦄");
  });
});

describe("EmojiText", () => {
  it("keeps the text and swaps the emojis", () => {
    const { container } = render(<EmojiText text="¡Hola, Ana! 👋 Último paso 🎯" />);
    expect(container.textContent).toBe("¡Hola, Ana!  Último paso ");
    expect([...container.querySelectorAll("img")].map((i) => i.getAttribute("src"))).toEqual([
      "/emoji/waving-hand.webp",
      "/emoji/bullseye.webp",
    ]);
  });
});
