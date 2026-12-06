import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CollectionInput } from "@components/Collection/CollectionInput";
import { DeckInputList } from "@components/Decks/DeckInputList";
import { ConfirmModal } from "@components/ui/ConfirmModal";
import { DecoRule } from "@components/ui/DecoRule";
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
    <div className="space-y-8">
      {/* Hero: level I ornament (skyline) on md+, type-only on mobile */}
      <div className="relative -mx-4 -mt-8 overflow-hidden px-4 pt-10 pb-6 sm:-mx-6 sm:px-6 md:pt-40 lg:-mx-8 lg:px-8">
        <Skyline className="absolute inset-0 hidden h-full w-full mask-[linear-gradient(90deg,transparent,black_10%,black_90%,transparent)] md:block" />
        <div className="relative text-center">
          <h1 className="mb-4 font-display text-4xl leading-tight tracking-inscription text-ivory sm:text-5xl lg:text-6xl">
            MTG Collection <span className="text-brass-bright">Matcher</span>
          </h1>
          <p className="mx-auto max-w-2xl text-ivory-veiled">
            Import your card collection and paste the decks you want to build.
            We'll show you what you already have and what you're missing.
          </p>
          <DecoRule className="mx-auto mt-8 max-w-md" />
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

      {/* Action buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pb-8">
        <button
          onClick={loadExampleData}
          className="px-6 py-3 text-sm font-medium bg-slate-800 text-white hover:bg-slate-700 border border-slate-700 rounded-xl transition-all"
        >
          Load example data
        </button>

        {hasData && (
          <button
            onClick={() => setShowResetModal(true)}
            className="px-6 py-3 text-sm font-medium text-gray-400 hover:text-red-400 border border-gray-700 hover:border-red-500/50 rounded-xl transition-all"
          >
            Reset all
          </button>
        )}
        <button
          onClick={handleCompare}
          disabled={!canCompare}
          className={`px-8 py-3 text-lg font-semibold rounded-xl transition-all shadow-lg ${
            canCompare
              ? "bg-linear-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white shadow-amber-500/25 hover:shadow-amber-500/40 cursor-pointer"
              : "bg-gray-700 text-gray-500 cursor-not-allowed shadow-none"
          }`}
        >
          Compare Collection
        </button>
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
