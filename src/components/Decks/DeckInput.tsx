import { useRef, useState } from "react";
import { useApp } from "@hooks/useApp";
import type { DeckInput as DeckInputType } from "@types";
import { Plaque } from "@components/ui/Plaque";
import { ConfirmModal } from "@components/ui/ConfirmModal";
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
  const [confirmingRemoval, setConfirmingRemoval] = useState(false);
  const removeButtonRef = useRef<HTMLButtonElement>(null);

  const deckLabel =
    deck.name.trim() ||
    (index !== undefined ? `Deck ${toRoman(index)}` : "This deck");
  const hasContent = Boolean(deck.name.trim() || deck.content.trim());

  // Empty decks go straight away; anything typed asks first, since an
  // accidental click on the X would otherwise discard the whole list.
  const handleRemoveClick = () => {
    if (hasContent) {
      setConfirmingRemoval(true);
    } else {
      removeDeckInput(deck.id);
    }
  };

  const handleCancelRemoval = () => {
    setConfirmingRemoval(false);
    // Return keyboard focus to the control that opened the dialog
    removeButtonRef.current?.focus();
  };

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
            ref={removeButtonRef}
            type="button"
            onClick={handleRemoveClick}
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

      <ConfirmModal
        open={confirmingRemoval}
        title="Remove this deck?"
        message={`"${deckLabel}" and its decklist will be removed from the comparison. This action cannot be undone.`}
        confirmLabel="Remove deck"
        cancelLabel="Keep deck"
        onConfirm={() => removeDeckInput(deck.id)}
        onCancel={handleCancelRemoval}
      />
    </Plaque>
  );
}
