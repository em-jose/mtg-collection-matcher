import { Emblem } from "@components/ui/Emblem";
import { DecoRule } from "@components/ui/DecoRule";

export function Footer() {
  return (
    <footer className="mt-auto bg-obsidian-deep">
      <DecoRule />
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-3 px-4 py-6 sm:px-6 lg:px-8">
        <Emblem className="h-8 w-8 text-brass-aged" />
        <p className="text-center text-xs leading-relaxed text-patina">
          Powered by{" "}
          <a
            href="https://scryfall.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-ivory-veiled underline decoration-brass-line underline-offset-4 transition-colors hover:text-brass-bright"
          >
            Scryfall
          </a>{" "}
          &middot; MTG Collection Matcher is not affiliated with Wizards of the
          Coast
        </p>
      </div>
    </footer>
  );
}
