"use client";

import { useRef } from "react";
import { useFocusWhenRequested } from "@/lib/focus-after-navigation";
import { usePageHref } from "@/lib/panel/use-panel";
import { NEW_FOLDER_ROUTE } from "@/lib/routes";
import { AppLink } from "@/ui/app-link";
import { MAKING_TRANSITION } from "../folder-transition/folder-transition";
import styles from "./new-folder-link.module.css";

const DASH_LENGTH = 0.9;
const DASH_PERIOD = 2;
const DASH_PATTERN = `${DASH_LENGTH} ${DASH_PERIOD - DASH_LENGTH}`;
const OUTLINE_SIDES = [
  { d: "M1.629 1.629 A3 3 0 0 1 3.75 0.75 H108.25 A3 3 0 0 1 110.371 1.629", dashes: 17 },
  { d: "M110.371 1.629 A3 3 0 0 1 111.25 3.75 V73.25 A3 3 0 0 1 110.371 75.371", dashes: 11 },
  { d: "M110.371 75.371 A3 3 0 0 1 108.25 76.25 H3.75 A3 3 0 0 1 1.629 75.371", dashes: 17 },
  { d: "M1.629 75.371 A3 3 0 0 1 0.75 73.25 V3.75 A3 3 0 0 1 1.629 1.629", dashes: 11 },
];
const FLAPS = [
  { d: "M5 6.3 L32.7 41.1 C40.1 47.6 71.9 47.6 79.3 41.1 L107 6.3", dashes: 22 },
  { d: "M3.9 70 L23.6 34.8", dashes: 6 },
  { d: "M108.1 70 L88.4 34.8", dashes: 6 },
];

export const NEW_FOLDER_FOCUS = "new-folder";

export function NewFolderLink() {
  const linkRef = useRef<HTMLAnchorElement>(null);
  const pageHref = usePageHref();

  useFocusWhenRequested(NEW_FOLDER_FOCUS, linkRef);

  return (
    <div className={styles.tile}>
      <AppLink
        ref={linkRef}
        href={pageHref(NEW_FOLDER_ROUTE)}
        transitionTypes={[MAKING_TRANSITION]}
        className={styles.link}
      >
        <span className={styles.frame}>
          <svg className={styles.drawing} viewBox="0 0 112 77" aria-hidden="true">
            {OUTLINE_SIDES.map((side) => (
              <path
                key={side.d}
                d={side.d}
                pathLength={side.dashes * DASH_PERIOD}
                strokeDasharray={DASH_PATTERN}
                strokeDashoffset={DASH_LENGTH / 2}
              />
            ))}
            {FLAPS.map((flap) => (
              <path
                key={flap.d}
                d={flap.d}
                pathLength={flap.dashes * DASH_PERIOD + DASH_LENGTH}
                strokeDasharray={DASH_PATTERN}
              />
            ))}
          </svg>
        </span>
        <span className={styles.label}>New folder</span>
      </AppLink>
    </div>
  );
}
