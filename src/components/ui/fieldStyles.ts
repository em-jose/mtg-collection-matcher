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
