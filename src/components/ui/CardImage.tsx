import { useState, useCallback } from "react";
import { createPortal } from "react-dom";
import type { CardPrice } from "@types";
import { useApp } from "@hooks/useApp";
import { LoadingSpinner } from "@components/ui/LoadingSpinner";
import { Emblem } from "@components/ui/Emblem";

interface CardImageProps {
  cardName: string;
  prices: Map<string, CardPrice>;
  children: React.ReactNode;
}

// Preview width and the real card ratio (63 × 88 mm) so the placeholder and
// the image occupy exactly the same box — no jump when the image arrives.
const PREVIEW_WIDTH = 320;
const PREVIEW_HEIGHT = Math.round((PREVIEW_WIDTH * 88) / 63);

// Images already downloaded in this session: shown at once on later hovers
const loadedImages = new Set<string>();

type PreviewState = "fetching" | "loading" | "ready" | "error" | "none";

/** Card-sized marble slot with the house emblem and a status line */
function PreviewSlot({ busy, message }: { busy: boolean; message: string }) {
  return (
    <div
      className="marble absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-[4.5%/3.2%] border border-brass-line"
      role="status"
    >
      <Emblem className="h-16 w-16 text-brass-line" />
      {busy && <LoadingSpinner size="md" />}
      <span className="engraved px-6 text-center text-patina">{message}</span>
    </div>
  );
}

export function CardImage({ cardName, prices, children }: CardImageProps) {
  const { pricesLoading } = useApp();
  const [tooltip, setTooltip] = useState<{ x: number; y: number } | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const price = prices.get(cardName.toLowerCase());
  const imageUrl = price?.imageUrl ?? null;

  let state: PreviewState;
  if (!imageUrl) {
    // No data yet: either Scryfall is still answering or the card has no image
    state = pricesLoading && !price ? "fetching" : "none";
  } else if (failedSrc === imageUrl) {
    state = "error";
  } else if (loadedSrc === imageUrl || loadedImages.has(imageUrl)) {
    state = "ready";
  } else {
    state = "loading";
  }

  const handleMouseEnter = useCallback((e: React.MouseEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setTooltip({ x: rect.left + rect.width / 2, y: rect.top });
  }, []);

  const handleMouseLeave = useCallback(() => {
    setTooltip(null);
  }, []);

  const handleLoad = () => {
    if (!imageUrl) return;
    loadedImages.add(imageUrl);
    setLoadedSrc(imageUrl);
  };

  const handleError = () => {
    if (imageUrl) setFailedSrc(imageUrl);
  };

  // Calculate position: show above if enough space, otherwise below
  const getStyle = (): React.CSSProperties => {
    if (!tooltip) return {};
    const frameHeight = PREVIEW_HEIGHT + 30;
    const showAbove = tooltip.y > frameHeight + 20;

    return {
      position: "fixed",
      left: `${Math.min(Math.max(tooltip.x, 200), window.innerWidth - 200)}px`,
      ...(showAbove
        ? {
            top: `${tooltip.y - 8}px`,
            transform: "translateX(-50%) translateY(-100%)",
          }
        : { top: `${tooltip.y + 28}px`, transform: "translateX(-50%)" }),
      zIndex: 9999,
      pointerEvents: "none" as const,
    };
  };

  const messages: Record<Exclude<PreviewState, "ready">, string> = {
    fetching: "Fetching card…",
    loading: "Loading preview…",
    error: "Preview unavailable",
    none: "No preview available",
  };

  return (
    <span
      className="inline-block"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {children}
      {tooltip &&
        createPortal(
          <div style={getStyle()}>
            {/* Brass mat: the card is presented like an item on a vault tray */}
            <div className="border border-brass-aged bg-obsidian-deep p-2 shadow-[0_24px_48px_-16px_rgb(0_0_0/0.85)]">
              <div className="border border-brass-line p-1.5">
                <div
                  className="relative"
                  style={{ width: PREVIEW_WIDTH, height: PREVIEW_HEIGHT }}
                >
                  {state !== "ready" && (
                    <PreviewSlot
                      busy={state === "fetching" || state === "loading"}
                      message={messages[state]}
                    />
                  )}
                  {imageUrl && state !== "error" && (
                    <img
                      src={imageUrl}
                      alt={cardName}
                      onLoad={handleLoad}
                      onError={handleError}
                      className={`absolute inset-0 block h-full w-full rounded-[4.5%/3.2%] transition-opacity duration-300 ease-vault ${
                        state === "ready" ? "opacity-100" : "opacity-0"
                      }`}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </span>
  );
}
