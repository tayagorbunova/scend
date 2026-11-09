import type { Wear } from "@/features/wear-log/mock-wears";
import { parseDate } from "@/features/wear-log/shared";
import "./ticket.css";

export function TicketEdge({ wear }: { wear: Wear }) {
  const date = parseDate(wear.date);

  return (
    <span className="tk-edge" aria-hidden="true">
      <span className="tk-date">
        <span className="tk-date__weekday">
          {date.toLocaleDateString("en-GB", { weekday: "short" })}
        </span>
        <span className="tk-date__day">{date.getDate()}</span>
        <span className="tk-date__month">
          {date.toLocaleDateString("en-GB", { month: "short" })}
        </span>
      </span>
    </span>
  );
}
