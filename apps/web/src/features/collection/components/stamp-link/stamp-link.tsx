"use client";

import type { Stamp } from "@scend/contracts";
import { useQueryClient } from "@tanstack/react-query";
import type { ComponentProps, CSSProperties, MouseEvent } from "react";
import { StampThumbnail } from "@/components/stamp-thumbnail/stamp-thumbnail";
import { getTiltDirection } from "@/lib/get-tilt-direction";
import { getStampPanel } from "@/lib/panel/panel";
import { usePanelHref } from "@/lib/panel/use-panel";
import { seedStamp } from "@/lib/stamps/stamp-queries";
import { useNearViewportMarker } from "@/lib/use-near-viewport-marker";
import { AppLink } from "@/ui/app-link";
import tiltStyles from "../../styles/stamp-tilt.module.css";
import styles from "./stamp-link.module.css";

type StampLinkProps = Omit<ComponentProps<typeof AppLink>, "href" | "children" | "style"> & {
  stamp: Stamp;
  index: number;
  isHoverPaused: boolean;
};

function getTransitionNameStyle(id: Stamp["id"], index: number) {
  return {
    "--collection-stamp-name": `collection-stamp-${id}`,
    "--collection-slot-name": `collection-slot-${index}`,
  } as CSSProperties;
}

export function StampLink({
  stamp,
  index,
  isHoverPaused,
  className,
  onClick,
  ...props
}: StampLinkProps) {
  const markNearViewport = useNearViewportMarker();
  const panelHref = usePanelHref();
  const queryClient = useQueryClient();

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);

    if (!event.defaultPrevented) {
      seedStamp(queryClient, stamp);
    }
  }

  return (
    <AppLink
      ref={markNearViewport}
      href={panelHref(getStampPanel(stamp))}
      className={`${styles.link} ${tiltStyles.tilt} ${className ?? ""}`}
      style={getTransitionNameStyle(stamp.id, index)}
      data-tilt={getTiltDirection(stamp.id)}
      data-hover-paused={isHoverPaused}
      onClick={handleClick}
      {...props}
    >
      <StampThumbnail stamp={stamp} />
    </AppLink>
  );
}
