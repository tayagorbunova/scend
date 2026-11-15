import { getTiltDirection } from "@/features/collection/get-tilt-direction";
import { groupByPeriod } from "@/features/wear-log/periods";
import { answerParts, formatDay, parseDate } from "@/features/wear-log/shared";
import { EMOJI } from "@/features/wear-log/options";
import type { Wear } from "@/features/wear-log/wear";
import { editLabel, otherNames, type WearListProps } from "./wear-names";

function ringText(date: string) {
  const parsed = parseDate(date);
  const weekday = parsed.toLocaleDateString("en-GB", { weekday: "short" });
  const month = parsed.toLocaleDateString("en-GB", { month: "short" });

  const once = `${weekday} · ${parsed.getDate()} ${month} ${parsed.getFullYear()} · `.toUpperCase();

  return once.repeat(2);
}

function centreEmoji(wear: Wear) {
  const first = [...wear.moods, ...wear.timesOfDay, ...wear.occasions, ...wear.weather, ...wear.temperatures][0];

  return first ? EMOJI[first] : "✶";
}

function Postmark({ wear }: { wear: Wear }) {
  const ringId = `postmark-ring-${wear.id}`;

  return (
    <svg className="postmark__mark" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="47" className="postmark__ring" />
      <circle cx="50" cy="50" r="33" className="postmark__ring postmark__ring--inner" />
      <path id={ringId} d="M 50,50 m -40,0 a 40,40 0 1,1 80,0 a 40,40 0 1,1 -80,0" fill="none" />
      <text className="postmark__ring-text">
        <textPath href={`#${ringId}`} textLength="246" lengthAdjust="spacing">
          {ringText(wear.wornOn)}
        </textPath>
      </text>
      <text x="50" y="52" className="postmark__emoji">
        {centreEmoji(wear)}
      </text>
    </svg>
  );
}

export function PostmarkWears({ log, days, byId, cardStampId }: WearListProps) {
  return (
    <div className="postmarks">
      {groupByPeriod(days).map((group) => (
        <section key={group.key} className="postmarks__period" aria-label={group.title}>
          <h3 className="postmarks__title">{group.title}</h3>
          <ul className="postmarks__grid">
            {group.wears.map((wear) => {
              const others = otherNames(wear, byId, cardStampId);
              const answers = answerParts(wear);

              return (
                <li key={wear.id} className="postmark" data-tilt={getTiltDirection(wear.id)}>
                  <Postmark wear={wear} />
                  {others && <span className="postmark__layered">+ {others}</span>}
                  {answers.length > 0 && <span className="postmark__answers">{answers.join(" · ")}</span>}
                  {wear.note && <span className="postmark__note">“{wear.note}”</span>}
                  <button
                    type="button"
                    className="wl-wear__open"
                    aria-label={editLabel(wear, byId, formatDay(wear.wornOn))}
                    onClick={() => log.startEditing(wear)}
                  />
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
