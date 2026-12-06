import { useApp } from "@hooks/useApp";
import type { DeckInput as DeckInputType } from "@types";
import { Plaque } from "@components/ui/Plaque";
import { textInputClass, textareaClass } from "@components/ui/fieldStyles";
import { toRoman } from "@utils/roman";

interface DeckInputProps {
  deck: DeckInputType;
  canRemove: boolean;
  /** 1-based position, engraved as a Roman numeral */
  index?: number;
}

export function DeckInput({ deck, canRemove, index }: DeckInputProps) {
  const { updateDeckInput, removeDeckInput } = useApp();

  return (
    <Plaque contentClassName="space-y-3 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        {index !== undefined && (
          <span className="engraved text-brass">
            Deck <span className="font-display">{toRoman(index)}</span>
          </span>
        )}
        {canRemove && (
          <button
            type="button"
            onClick={() => removeDeckInput(deck.id)}
            className="-my-2 -mr-2 ml-auto flex h-11 w-11 items-center justify-center text-patina transition-colors hover:text-oxide"
            title="Remove deck"
            aria-label="Remove deck"
          >
            {/* Engraved saltire: two thin strokes, square caps */}
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 16 16"
              aria-hidden="true"
            >
              <path strokeWidth={1.5} d="M2 2l12 12M14 2L2 14" />
            </svg>
          </button>
        )}
      </div>

      <input
        type="text"
        value={deck.name}
        onChange={(e) => updateDeckInput(deck.id, "name", e.target.value)}
        placeholder="Deck name (optional)"
        aria-label="Deck name"
        className={`${textInputClass} font-display text-lg`}
      />

      <textarea
        value={deck.content}
        onChange={(e) => updateDeckInput(deck.id, "content", e.target.value)}
        placeholder={`Paste decklist here...\n\n4 Lightning Bolt\n4 Counterspell\n2 Snapcaster Mage\n\nSideboard\n2 Negate\n1 Dispel`}
        aria-label="Decklist"
        className={`${textareaClass} h-44`}
      />
    </Plaque>
  );
}
