import type { Fragrance } from "@scend/contracts";
import { CONCENTRATION_LABELS } from "../../constants";
import styles from "./fragrance-results.module.css";

type FragranceResultsProps = {
  fragrances: Fragrance[];
  onChoose: (fragrance: Fragrance) => void;
};

function getAccessibleName(fragrance: Fragrance) {
  const parts = [
    fragrance.name,
    fragrance.brand.name,
    CONCENTRATION_LABELS[fragrance.concentration],
  ];

  if (fragrance.isPrivate) {
    parts.push("added by you");
  }

  return parts.join(", ");
}

export default function FragranceResults({ fragrances, onChoose }: FragranceResultsProps) {
  return (
    <ul className={styles.results} aria-label="Perfumes found">
      {fragrances.map((fragrance) => (
        <li key={fragrance.id}>
          <button
            type="button"
            className={styles.result}
            aria-label={getAccessibleName(fragrance)}
            onClick={() => onChoose(fragrance)}
          >
            <span className={styles.name}>{fragrance.name}</span>
            <span className={styles.details}>
              {fragrance.brand.name} · {CONCENTRATION_LABELS[fragrance.concentration]}
            </span>
            {fragrance.isPrivate && <span className={styles.badge}>Added by you</span>}
          </button>
        </li>
      ))}
    </ul>
  );
}
