import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "react-router-dom";
import { useApp } from "@hooks/useApp";
import { useGuide } from "@hooks/useGuide";
import { Plaque } from "@components/ui/Plaque";
import { Button } from "@components/ui/Button";
import { DecoRule } from "@components/ui/DecoRule";

interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface Layout {
  anchor: Box | null;
  vw: number;
}

const MOBILE_MAX = 768;
const CARD_WIDTH = 352;
const GAP = 24;
/**
 * Desktop card offset from the bottom: clears the home page's docked action
 * bar (about 90px tall) and is kept on every page so the card never moves.
 */
const DESKTOP_BOTTOM = 112;

const anchorSelector = (id: string) => `[data-guide="${id}"]`;

/** Top edge of the home page's action bar while it is docked */
function readDockTop(): number | null {
  const dock = document.querySelector("[data-guide-dock]");
  if (!dock) return null;
  const r = dock.getBoundingClientRect();
  const vh = window.innerHeight;
  return r.top < vh && r.bottom >= vh - 1 ? r.top : null;
}

function readLayout(selector: string | null): Layout {
  const el = selector ? document.querySelector(selector) : null;
  const r = el?.getBoundingClientRect();
  return {
    anchor:
      r && r.width > 0
        ? { top: r.top, left: r.left, width: r.width, height: r.height }
        : null,
    vw: document.documentElement.clientWidth,
  };
}

/**
 * Follows the anchor every frame while the guide is on screen, so the
 * highlight keeps up with scrolling, resizing and content that grows
 * (e.g. a deck being added).
 */
function useTrackedLayout(selector: string | null, enabled: boolean): Layout {
  const [layout, setLayout] = useState<Layout>(() => ({
    anchor: null,
    vw: document.documentElement.clientWidth,
  }));

  useEffect(() => {
    if (!enabled) return;
    let frame = 0;
    let previous = "";
    const tick = () => {
      const next = readLayout(selector);
      const key = JSON.stringify(next);
      if (key !== previous) {
        previous = key;
        setLayout(next);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [selector, enabled]);

  return layout;
}

/**
 * While the card is up, pad the end of the page by the strip it covers, so
 * anything under it (e.g. "Add another deck") can be scrolled clear of it.
 */
function useBottomSpacer(
  cardRef: React.RefObject<HTMLElement | null>,
  active: boolean,
) {
  useEffect(() => {
    const card = cardRef.current;
    if (!active || !card) return;
    const update = () => {
      const covered = window.innerHeight - card.getBoundingClientRect().top;
      document.body.style.paddingBottom = `${Math.max(0, covered + 16)}px`;
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(card);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
      document.body.style.paddingBottom = "";
    };
  }, [cardRef, active]);
}

/** Brings the step's anchor into view if it is hidden or under the card */
function useScrollIntoView(
  selector: string | null,
  cardRef: React.RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    if (!selector) return;
    const frame = requestAnimationFrame(() => {
      const el = document.querySelector(selector);
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const top =
        (document.querySelector("header")?.getBoundingClientRect().bottom ??
          0) + 16;
      // Anchors inside the docked action bar (Compare) are always in view
      const inDock = !!el.closest("[data-guide-dock]");
      const floor = inDock ? vh : (readDockTop() ?? vh);
      const card = cardRef.current?.getBoundingClientRect();
      const sharesColumns =
        !!card && r.left < card.right && r.right > card.left;
      const covered =
        sharesColumns && r.top < card!.bottom && r.bottom > card!.top;
      if (r.top >= top && r.bottom <= floor && !covered) return;

      // Leave room for the card when it shares the anchor's columns
      // (always on mobile, where the card spans the full width)
      const bottom = sharesColumns
        ? Math.min(floor, card!.top) - 16
        : floor - 16;
      const room = bottom - top;
      const offset =
        r.height > room * 0.8 ? top : top + (room - r.height) / 2;
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      window.scrollTo({
        top: window.scrollY + r.top - offset,
        behavior: reduce ? "auto" : "smooth",
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [selector, cardRef]);
}

/**
 * The card never changes place: bottom-right on desktop, full width at the
 * bottom on mobile.
 */
function cardPosition(vw: number): CSSProperties {
  if (vw < MOBILE_MAX) return { left: 12, right: 12, bottom: 12 };
  return { right: GAP, bottom: DESKTOP_BOTTOM, width: CARD_WIDTH };
}

/**
 * Onboarding guide: asks once on the home page whether the user wants a
 * step-by-step tour, then walks through each step with a card docked in a
 * corner. The rest of the page is dimmed around a brass-framed window on
 * the part the step refers to. The dimming lets clicks through: the page
 * stays fully usable meanwhile, since the user has to fill it in.
 */
export function GuideTour() {
  const guide = useGuide();
  const { canCompare } = useApp();
  const { pathname } = useLocation();
  const cardRef = useRef<HTMLDivElement>(null);

  const showPrompt = guide.status === "unasked" && pathname === "/";
  const step = guide.step && guide.step.route === pathname ? guide.step : null;
  const selector = step ? anchorSelector(step.id) : null;

  const layout = useTrackedLayout(selector, showPrompt || !!step);
  useScrollIntoView(selector, cardRef);
  // Only during the steps: the welcome prompt is answered in place
  useBottomSpacer(cardRef, !!step);

  if (!showPrompt && !step) return null;

  const { anchor } = layout;
  const ringInset = 8;

  return createPortal(
    <>
      {/*
       * Spotlight: the frame's huge spread shadow dims everything outside
       * it. Below the header (z-40), which stays lit as navigation.
       */}
      {step && anchor && (
        <div
          className="pointer-events-none fixed z-[35] border border-brass-bright shadow-[0_0_0_3px_var(--color-obsidian-deep),0_0_0_4px_var(--color-brass-aged),0_0_0_200vmax_rgb(11_20_19/0.72)] transition-[top,left,width,height] duration-300 ease-vault"
          style={{
            top: anchor.top - ringInset,
            left: anchor.left - ringInset,
            width: anchor.width + ringInset * 2,
            height: anchor.height + ringInset * 2,
          }}
          aria-hidden="true"
        />
      )}

      <div
        ref={cardRef}
        className="fixed z-[45]"
        style={cardPosition(layout.vw)}
        role="dialog"
        aria-modal="false"
        aria-labelledby="guide-title"
        aria-describedby="guide-body"
        onKeyDown={(e) => {
          if (e.key !== "Escape") return;
          if (showPrompt) guide.decline();
          else guide.finish();
        }}
      >
        <Plaque contentClassName="space-y-4 p-5">
          {showPrompt ? (
            <>
              <div>
                <p className="engraved text-brass">First visit?</p>
                <h2
                  id="guide-title"
                  className="font-display text-xl text-ivory"
                >
                  Want a step-by-step guide?
                </h2>
              </div>
              <DecoRule className="max-w-40" />
              <p id="guide-body" className="text-sm text-ivory-veiled">
                A short walkthrough: add your collection, add your decks,
                compare them and read the results. You can start it again from
                Guide at the top of the page.
              </p>
              <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
                <Button size="sm" variant="quiet" onClick={guide.decline}>
                  No, thanks
                </Button>
                <Button size="sm" variant="primary" onClick={guide.accept}>
                  Show me how
                </Button>
              </div>
            </>
          ) : (
            step && (
              <>
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <p className="engraved figures text-brass">
                      Step {guide.stepNumber} of {guide.totalSteps}
                    </p>
                    <StepPips
                      current={guide.stepNumber}
                      total={guide.totalSteps}
                    />
                  </div>
                  <h2
                    id="guide-title"
                    className="font-display text-xl text-ivory"
                  >
                    {step.title}
                  </h2>
                </div>
                <div id="guide-body" aria-live="polite" className="space-y-2">
                  <p className="text-sm text-ivory-veiled">{step.body}</p>
                  {step.id === "compare" && !canCompare && (
                    <p className="text-sm text-brass-bright">
                      Add your collection and at least one deck first, or try
                      Load example data.
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <Button size="sm" variant="quiet" onClick={guide.finish}>
                    End guide
                  </Button>
                  <div className="flex gap-3">
                    {!guide.isFirst && (
                      <Button size="sm" onClick={guide.back}>
                        Back
                      </Button>
                    )}
                    {guide.isLast ? (
                      <Button size="sm" variant="primary" onClick={guide.finish}>
                        Finish
                      </Button>
                    ) : (
                      // The compare step advances when the comparison runs
                      step.id !== "compare" && (
                        <Button size="sm" variant="primary" onClick={guide.next}>
                          Next
                        </Button>
                      )
                    )}
                  </div>
                </div>
              </>
            )
          )}
        </Plaque>
      </div>
    </>,
    document.body,
  );
}

/** Row of lozenges: filled up to the current step */
function StepPips({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex items-center gap-1.5" aria-hidden="true">
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={`h-1.5 w-1.5 rotate-45 ${
            i < current ? "bg-brass-bright" : "bg-brass-line"
          }`}
        />
      ))}
    </div>
  );
}
