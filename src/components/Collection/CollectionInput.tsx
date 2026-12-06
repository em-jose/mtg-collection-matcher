import { useRef } from "react";
import { useApp } from "@hooks/useApp";
import { Plaque } from "@components/ui/Plaque";
import { Button } from "@components/ui/Button";
import { textareaClass } from "@components/ui/fieldStyles";

export function CollectionInput() {
  const { collectionText, importCollection, collection } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleTextChange = (text: string) => {
    importCollection(text);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      importCollection(text);
    };
    reader.readAsText(file);

    // Reset input so the same file can be re-uploaded
    e.target.value = "";
  };

  return (
    <section
      className="space-y-4"
      aria-labelledby="collection-heading"
      data-guide="collection"
    >
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
        <div>
          <p className="engraved text-brass">Cards you own</p>
          <h2
            id="collection-heading"
            className="font-display text-2xl text-ivory"
          >
            Your Collection
          </h2>
        </div>
        {collection && collection.cards.length > 0 && (
          <span className="figures text-sm text-verdigris">
            {collection.uniqueCards} unique cards ({collection.totalCards}{" "}
            total)
          </span>
        )}
      </div>

      <Plaque contentClassName="space-y-4 p-4 sm:p-5">
        <textarea
          value={collectionText}
          onChange={(e) => handleTextChange(e.target.value)}
          placeholder={`Paste your Moxfield collection here...\n\nFormat examples:\n1 Sol Ring\n4 Lightning Bolt\n1x Counterspell (MKM)\n\nOr upload a Moxfield CSV export below.`}
          aria-label="Collection list"
          className={`${textareaClass} h-56`}
        />

        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm" onClick={() => fileInputRef.current?.click()}>
            Upload file (.txt, .csv)
          </Button>
          {collectionText && (
            <Button
              size="sm"
              variant="quiet"
              onClick={() => importCollection("")}
            >
              Clear
            </Button>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.csv"
            onChange={handleFileUpload}
            className="hidden"
          />
        </div>
      </Plaque>
    </section>
  );
}
