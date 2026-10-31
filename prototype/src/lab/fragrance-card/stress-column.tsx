import type { Stamp } from "@scend/contracts";
import { AlbumCard } from "./album-card";

const BROKEN_PICTURE_URL = "data:image/webp;base64,AAAA";

type StressCase = {
  label: string;
  stamp: Stamp;
  isNarrow?: boolean;
};

function withFragrance(stamp: Stamp, fragrance: Partial<Stamp["fragrance"]>, brandName?: string): Stamp {
  return {
    ...stamp,
    fragrance: {
      ...stamp.fragrance,
      ...fragrance,
      brand: { ...stamp.fragrance.brand, name: brandName ?? stamp.fragrance.brand.name },
    },
  };
}

function getCases(stamp: Stamp): StressCase[] {
  const long = withFragrance(
    stamp,
    { name: "Eau de Parfum Extraordinaire Intense Pour Femme, Édition Limitée Printemps 2026", concentration: "parfum" },
    "Maison Francis Kurkdjian Paris Collection Privée",
  );

  return [
    { label: "Very long text", stamp: long },
    {
      label: "Very short text, no concentration",
      stamp: withFragrance(stamp, { name: "X", concentration: "unknown" }, "Ô"),
    },
    {
      label: "Other scripts and emoji",
      stamp: withFragrance(stamp, { name: "Ночь в Париже 🌙" }, "東京の香り"),
    },
    {
      label: "Missing data: no concentration, no picture",
      stamp: { ...withFragrance(stamp, { concentration: "unknown" }), thumbnailUrl: BROKEN_PICTURE_URL },
    },
    { label: "Long text in a 320px frame", stamp: long, isNarrow: true },
  ];
}

type StressColumnProps = {
  stamp: Stamp;
  values: Record<string, number | string>;
};

export function StressColumn({ stamp, values }: StressColumnProps) {
  return (
    <div className="card-stress">
      {getCases(stamp).map((stressCase) => (
        <section key={stressCase.label} className="card-stress__case" aria-label={stressCase.label}>
          <p className="card-stress__label">{stressCase.label}</p>
          <div className={stressCase.isNarrow ? "card-stress__frame card-stress__frame--narrow" : "card-stress__frame"}>
            <AlbumCard stamp={stressCase.stamp} values={values} />
          </div>
        </section>
      ))}
    </div>
  );
}
