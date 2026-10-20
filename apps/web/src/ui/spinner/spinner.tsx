import { ProgressBar } from "react-aria-components";
import styles from "./spinner.module.css";

type SpinnerProps = {
  label: string;
};

export function Spinner({ label }: SpinnerProps) {
  return (
    <ProgressBar className={styles.spinner} aria-label={label} isIndeterminate>
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="2" strokeOpacity="0.3" />
        <circle
          cx="8"
          cy="8"
          r="7"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray="30 100"
          transform="rotate(-90 8 8)"
        />
      </svg>
    </ProgressBar>
  );
}
