"use client";

import type { Wear } from "@scend/contracts";
import type { CSSProperties, ReactNode } from "react";
import { useNearViewportMarker } from "@/lib/use-near-viewport-marker";
import type { WearPeriod } from "../../helpers/group-by-period";
import styles from "./wear-period-list.module.css";

type WearPeriodListProps = {
  periods: WearPeriod[];
  transitions: "named" | "none";
  renderWear: (wear: Wear) => ReactNode;
};

function transitionName(isNamed: boolean, property: string, name: string) {
  return isNamed ? ({ [property]: name } as CSSProperties) : undefined;
}

// Named transitions belong to History's own page; elsewhere they'd animate apart from their panel.
export function WearPeriodList({ periods, transitions, renderWear }: WearPeriodListProps) {
  const markNearViewport = useNearViewportMarker();
  const isNamed = transitions === "named";
  const marker = isNamed ? markNearViewport : undefined;

  return (
    <div className={styles.periods}>
      {periods.map((period) => (
        <section key={period.key} className={styles.period} aria-label={period.title}>
          <h3
            ref={marker}
            className={styles.periodTitle}
            style={transitionName(
              isNamed,
              "--wear-period-list-name",
              `wear-log-period-${period.key}`,
            )}
          >
            {period.title}
          </h3>
          <ul className={styles.wears}>
            {period.wears.map((wear) => (
              <li
                key={wear.id}
                ref={marker}
                className={styles.wear}
                style={transitionName(
                  isNamed,
                  "--wear-period-list-wear-name",
                  `wear-log-wear-${wear.id}`,
                )}
              >
                {renderWear(wear)}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
