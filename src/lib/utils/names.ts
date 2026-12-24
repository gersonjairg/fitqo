/** Spanish name particles that stay lowercase inside a name ("María de los Ángeles"). */
const PARTICLES = new Set(["de", "del", "la", "las", "los", "y", "e", "da", "do", "dos", "van", "von"]);

function capitalizeWord(word: string): string {
  // Each part of "maría-josé" / "o'neill" starts with a capital.
  return word.replace(/(^|[-'’])(\p{L})/gu, (_, sep: string, letter: string) => sep + letter.toLocaleUpperCase("es"));
}

/**
 * Capitalize a person's name as it is typed: the first letter of every word,
 * except particles after the first word. Only first letters change (the rest
 * is kept as typed), so the text length and the cursor stay put.
 */
export function capitalizeName(text: string): string {
  let index = 0;
  return text.replace(/\S+/g, (word) => {
    const first = index++ === 0;
    if (!first && PARTICLES.has(word.toLocaleLowerCase("es"))) return word.toLocaleLowerCase("es");
    return capitalizeWord(word);
  });
}

/** Clean a name for saving: trimmed, single spaces, capitalized. */
export function normalizeName(text: string): string {
  return capitalizeName(text.trim().replace(/\s+/g, " "));
}
