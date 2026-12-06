import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CollectionInput } from "@components/Collection/CollectionInput";
import { DeckInputList } from "@components/Decks/DeckInputList";
import { ConfirmModal } from "@components/ui/ConfirmModal";
import { DecoRule } from "@components/ui/DecoRule";
import { Button } from "@components/ui/Button";
import { Skyline } from "@components/ui/Skyline";
import { useApp } from "@hooks/useApp";

export function HomePage() {
  const {
    canCompare,
    runComparison,
    resetAll,
    loadExampleData,
    collectionText,
    deckInputs,
  } = useApp();
  const navigate = useNavigate();
  const [showResetModal, setShowResetModal] = useState(false);
  const [loadingExample, setLoadingExample] = useState(false);

  // Example data is fetched on demand; disable the button meanwhile
  const handleLoadExample = async () => {
    setLoadingExample(true);
    try {
      await loadExampleData();
    } finally {
      setLoadingExample(false);
    }
  };

  const handleCompare = () => {
    runComparison();
    navigate("/results");
  };

  const handleReset = () => {
    resetAll();
    setShowResetModal(false);
  };

  // Show reset button only if there's data to clear
  const hasData =
    collectionText.trim() ||
    deckInputs.some((d) => d.content.trim() || d.name.trim());

  return (
    // On md+ the page fills the viewport below the header (64px bar + 5px
    // moulding) and main's 32px top padding, minus the bar's -32px bottom
    // margin, so the action bar's mt-auto keeps it at the bottom even with
    // little content; the footer then sits below the fold.
    <div className="flex flex-col space-y-6 md:min-h-[calc(100svh-133px)] md:space-y-8">
      {/*
       * Hero: compact so the inputs start high on the first screen.
       * Level I ornament (skyline) on md+, type-only on mobile.
       */}
      <div className="relative -mx-4 -mt-8 overflow-hidden px-4 pt-8 pb-2 sm:-mx-6 sm:px-6 md:pt-14 lg:-mx-8 lg:px-8">
        {/* Night sky painted by the container; the city sits on its floor */}
        <div
          className="absolute inset-0 hidden bg-linear-to-b from-obsidian to-marble mask-[linear-gradient(90deg,transparent,black_10%,black_90%,transparent)] md:block"
          aria-hidden="true"
        >
          <Skyline className="absolute inset-0 h-full w-full" />
        </div>
        <div className="relative text-center">
          <h1 className="mb-2 font-display text-3xl leading-tight tracking-inscription text-ivory sm:text-4xl lg:text-5xl">
            MTG Collection <span className="text-brass-bright">Matcher</span>
          </h1>
          <p className="mx-auto max-w-2xl text-sm text-ivory-veiled sm:text-base">
            Import your card collection and paste the decks you want to build.
            We'll show you what you already have and what you're missing.
          </p>
          <DecoRule className="mx-auto mt-5 max-w-md" />
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Left column: Collection */}
        <div>
          <CollectionInput />
        </div>

        {/* Right column: Decks */}
        <div>
          <DeckInputList />
        </div>
      </div>

      {/*
       * Action bar: docked to the bottom of the viewport on md+ so the
       * actions are visible without scrolling; in normal flow on mobile.
       */}
      <div
        data-guide-dock
        className="z-30 mx-[calc(50%-50vw)] -mb-8 bg-obsidian-deep pb-[env(safe-area-inset-bottom,0px)] md:sticky md:bottom-0 md:mt-auto"
      >
        <div
          className="h-[5px] border-y border-brass-aged max-sm:h-px max-sm:border-b-0"
          aria-hidden="true"
        />
        <div className="flex flex-col-reverse items-center justify-center gap-3 px-4 py-4 sm:flex-row sm:gap-4 sm:px-6 lg:px-8">
          <Button
            onClick={handleLoadExample}
            disabled={loadingExample}
            aria-busy={loadingExample}
          >
            Load example data
          </Button>

          {hasData && (
            <Button variant="danger" onClick={() => setShowResetModal(true)}>
              Reset all
            </Button>
          )}
          <Button
            variant="primary"
            size="lg"
            onClick={handleCompare}
            disabled={!canCompare}
            data-guide="compare"
          >
            Compare Collection
          </Button>
        </div>
      </div>

      <ConfirmModal
        open={showResetModal}
        title="Reset everything?"
        message="This will clear your collection, all decks, and any results. This action cannot be undone."
        confirmLabel="Reset all"
        cancelLabel="Cancel"
        onConfirm={handleReset}
        onCancel={() => setShowResetModal(false)}
      />
    </div>
  );
}
