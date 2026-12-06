import { useApp } from "@hooks/useApp";
import { DeckInput } from "@components/Decks/DeckInput";
import { Button } from "@components/ui/Button";

export function DeckInputList() {
  const { deckInputs, addDeckInput } = useApp();

  return (
    <section
      className="space-y-4"
      aria-labelledby="decks-heading"
      data-guide="decks"
    >
      <div>
        <p className="engraved text-brass">Decks you want</p>
        <h2 id="decks-heading" className="font-display text-2xl text-ivory">
          Decks to Build
        </h2>
      </div>

      <div className="space-y-4">
        {deckInputs.map((deck, i) => (
          <DeckInput
            key={deck.id}
            deck={deck}
            index={i + 1}
            canRemove={deckInputs.length > 1}
          />
        ))}
      </div>

      <Button onClick={addDeckInput} className="w-full">
        <span
          className="font-display text-base leading-none"
          aria-hidden="true"
        >
          +
        </span>
        Add another deck
      </Button>
    </section>
  );
}
