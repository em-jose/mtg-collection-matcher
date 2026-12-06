import type { SharedCard, CardPrice } from "@types";
import { Badge } from "@components/ui/Badge";
import { CardImage } from "@components/ui/CardImage";
import { Plaque } from "@components/ui/Plaque";
import { SectionTitle } from "@components/ui/SectionTitle";

interface SharedCardsProps {
  sharedCards: SharedCard[];
  prices: Map<string, CardPrice>;
}

const th = "engraved py-2 font-medium text-patina";

export function SharedCards({ sharedCards, prices }: SharedCardsProps) {
  if (sharedCards.length === 0) return null;

  return (
    <Plaque as="section" aria-labelledby="shared-cards-heading">
      <SectionTitle
        eyebrow="Contested"
        title="Shared Cards Between Decks"
        id="shared-cards-heading"
        className="mb-5"
      />

      <div className="-mx-1 overflow-x-auto px-1">
        <table className="figures w-full min-w-xl text-[0.9375rem]">
          <thead>
            <tr className="border-b border-brass-aged">
              <th className={`${th} pr-4 text-left`}>Card</th>
              <th className={`${th} pr-4 text-left`}>Decks</th>
              <th className={`${th} pr-4 text-right`}>Needed</th>
              <th className={`${th} pr-4 text-right`}>Owned</th>
              <th className={`${th} text-right`}>Shortage</th>
            </tr>
          </thead>
          <tbody>
            {sharedCards.map((card) => (
              <tr
                key={card.name}
                className="border-b border-brass-line/60 transition-colors hover:bg-jade/30"
              >
                <td className="py-2.5 pr-4 text-ivory">
                  <CardImage cardName={card.name} prices={prices}>
                    <span className="cursor-help">{card.name}</span>
                  </CardImage>
                </td>
                <td className="py-2.5 pr-4">
                  <div className="flex flex-wrap gap-1">
                    {card.decks.map((deck, i) => (
                      <Badge
                        key={i}
                        variant="info"
                        className="whitespace-nowrap"
                      >
                        {deck}
                      </Badge>
                    ))}
                  </div>
                </td>
                <td className="py-2.5 pr-4 text-right text-ivory-veiled">
                  {card.totalNeeded}
                </td>
                <td className="py-2.5 pr-4 text-right text-ivory-veiled">
                  {card.owned}
                </td>
                <td
                  className={`py-2.5 text-right font-medium ${card.shortage > 0 ? "text-oxide" : "text-verdigris"}`}
                >
                  {card.shortage > 0 ? `${card.shortage}` : "OK"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Plaque>
  );
}
