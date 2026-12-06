import { Link, useLocation } from "react-router-dom";
import { Emblem } from "@components/ui/Emblem";
import { useGuide } from "@hooks/useGuide";

// Navigation reads like the floors of a building: I, II...
const NAV = [
  { to: "/", label: "Input", floor: "I" },
  { to: "/results", label: "Results", floor: "II" },
];

/**
 * Header as an elevator lintel: opaque obsidian band closed by a double
 * brass hairline. Emblem + logotype on the left, floor-numbered tabs right.
 */
export function Header() {
  const location = useLocation();
  const { restart } = useGuide();

  return (
    <header className="sticky top-0 z-40 bg-obsidian-deep">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link
            to="/"
            className="group flex min-w-0 items-center gap-3"
            aria-label="MTG Collection Matcher — home"
          >
            <Emblem className="h-10 w-10 shrink-0 text-brass transition-colors group-hover:text-brass-bright" />
            <span
              className="hidden truncate font-logo text-xl tracking-[0.12em] text-ivory sm:block"
              aria-hidden="true"
            >
              MTG COLLECTION <span className="text-brass-bright">MATCHER</span>
            </span>
          </Link>

          <nav className="flex items-stretch self-stretch">
            {NAV.map(({ to, label, floor }) => {
              const active = location.pathname === to;
              return (
                <Link
                  key={to}
                  to={to}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex min-w-11 items-center gap-2 px-3 sm:px-4 text-xs font-medium uppercase tracking-engraved transition-colors ${
                    active
                      ? "text-brass-bright after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:bg-brass after:content-['']"
                      : "text-ivory-veiled hover:text-ivory"
                  }`}
                >
                  <span
                    className="font-display text-sm tracking-normal text-brass"
                    aria-hidden="true"
                  >
                    {floor}
                  </span>
                  {/* Small lozenge so the Roman numeral never reads as a pipe */}
                  <span
                    className="h-1 w-1 rotate-45 bg-brass-aged"
                    aria-hidden="true"
                  />
                  {label}
                </Link>
              );
            })}
            {/* Restarts the step-by-step guide; "?" alone on small screens */}
            <button
              type="button"
              onClick={restart}
              aria-label="Show the step-by-step guide"
              className="relative flex min-w-11 cursor-pointer items-center justify-center gap-2 px-3 text-xs font-medium uppercase tracking-engraved text-ivory-veiled transition-colors hover:text-ivory sm:px-4"
            >
              <span
                className="flex h-5 w-5 items-center justify-center border border-brass-aged font-display text-xs tracking-normal text-brass"
                aria-hidden="true"
              >
                ?
              </span>
              <span className="hidden sm:inline" aria-hidden="true">
                Guide
              </span>
            </button>
          </nav>
        </div>
      </div>
      {/* Lintel moulding: double hairline, single on small screens */}
      <div
        className="h-[5px] border-y border-brass-aged max-sm:h-px max-sm:border-b-0"
        aria-hidden="true"
      />
    </header>
  );
}
