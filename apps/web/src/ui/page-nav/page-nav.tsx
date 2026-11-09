"use client";

import { Link } from "react-aria-components";
import { renderNextLink } from "../next-link";
import styles from "./page-nav.module.css";

type Page<Id extends string> = {
  id: Id;
  label: string;
  href: string;
};

type PageNavProps<Id extends string> = {
  label: string;
  pages: readonly Page<Id>[];
  currentId: Id;
};

const WAVE_WIDTH = 32;
const WAVE_HEIGHT = 12;
const WAVE_COUNT = 3;
const WAVE_AMPLITUDE = 5;

function getWavePath() {
  const middle = WAVE_HEIGHT / 2;
  const halfWave = WAVE_WIDTH / (WAVE_COUNT * 2);
  let path = `M0 ${middle}`;

  for (let index = 0; index < WAVE_COUNT * 2; index += 1) {
    const peak = index % 2 === 0 ? middle - WAVE_AMPLITUDE : middle + WAVE_AMPLITUDE;

    path += ` Q${halfWave * index + halfWave / 2} ${peak} ${halfWave * (index + 1)} ${middle}`;
  }

  return path;
}

const WAVE_PATH = getWavePath();

export function PageNav<Id extends string>({ label, pages, currentId }: PageNavProps<Id>) {
  return (
    <nav className={styles.pageNav} aria-label={label}>
      <ul className={styles.list}>
        {pages.map((page) => (
          <li key={page.id} className={styles.item}>
            <Link
              href={page.href}
              className={styles.link}
              aria-current={page.id === currentId && "page"}
              render={renderNextLink}
            >
              <span className={styles.mark} aria-hidden="true">
                <svg
                  className={styles.wave}
                  viewBox={`0 0 ${WAVE_WIDTH} ${WAVE_HEIGHT}`}
                  preserveAspectRatio="none"
                >
                  <path className={styles.line} d={WAVE_PATH} />
                </svg>
              </span>
              <span className={styles.label}>{page.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
