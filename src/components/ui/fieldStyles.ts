/*
 * Shared Neo-Deco field styles: an obsidian well capped by a double brass
 * moulding, square corners, brass border on focus (no glow ring).
 */
const field =
  "w-full bg-obsidian-deep text-ivory placeholder:text-patina/80 " +
  "border border-brass-line border-t-[3px] border-t-brass-aged border-double " +
  "transition-colors duration-200 ease-vault " +
  "hover:border-brass-aged focus:border-brass focus:outline-none";

export const textInputClass = `${field} min-h-11 px-3 py-2 text-[0.9375rem]`;

export const textareaClass = `${field} figures px-4 py-3 text-[0.9375rem] leading-relaxed resize-y`;

/** Engraved Roman numeral for ordinal labels (decks are "commissions") */
export function toRoman(n: number): string {
  const table: Array<[number, string]> = [
    [1000, "M"],
    [900, "CM"],
    [500, "D"],
    [400, "CD"],
    [100, "C"],
    [90, "XC"],
    [50, "L"],
    [40, "XL"],
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ];
  let rest = Math.max(0, Math.floor(n));
  let out = "";
  for (const [value, glyph] of table) {
    while (rest >= value) {
      out += glyph;
      rest -= value;
    }
  }
  return out;
}
