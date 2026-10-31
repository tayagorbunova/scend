import type { Stamp } from "@scend/contracts";
import { StampError } from "@/app/stamp-error";
import { StampNotFound, useStamp } from "@/features/editor";
import { AlbumCard } from "@/lab/fragrance-card/album-card";
import { StressColumn } from "@/lab/fragrance-card/stress-column";
import { useExploration } from "@/lab/use-exploration";
import { useDocumentTitle } from "@/lib/use-document-title";

const BROKEN_PICTURE_URL = "data:image/webp;base64,AAAA";

type FragranceCardPageProps = {
  id: Stamp["id"];
};

export function FragranceCardPage({ id }: FragranceCardPageProps) {
  const stamp = useStamp(id);
  const { current, values, key } = useExploration("fragrance-card");

  useDocumentTitle(stamp.fragrance.name);

  switch (current) {
    case "no-concentration":
      return (
        <AlbumCard
          key={key}
          stamp={{ ...stamp, fragrance: { ...stamp.fragrance, concentration: "unknown" } }}
          values={values}
        />
      );
    case "picture-failed":
      return <AlbumCard key={key} stamp={{ ...stamp, thumbnailUrl: BROKEN_PICTURE_URL }} values={values} />;
    case "not-found":
      return <StampNotFound key={key} />;
    case "error":
      return <StampError key={key} retry={() => {}} />;
    case "stress":
      return <StressColumn key={key} stamp={stamp} values={values} />;
    default:
      return <AlbumCard key={key} stamp={stamp} values={values} />;
  }
}
