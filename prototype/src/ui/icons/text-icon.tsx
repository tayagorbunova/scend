import { useExploration } from "../../lab/use-exploration";

const CENTER = 10;

export function TextIcon() {
  const { values } = useExploration("layers");
  const height = Number(values.textSize);
  const weight = Number(values.textWeight);
  const width = height * 0.87;
  const top = CENTER - height / 2;
  const left = CENTER - width / 2;
  const ear = weight + height * 0.13;
  const foot = height * 0.38;

  return (
    <svg viewBox="0 0 20 20" width="100%" height="100%" fill="currentColor" aria-hidden="true">
      <path d="M0.585938 4.46231C0.909531 4.46231 1.17188 4.19996 1.17188 3.87637V1.17188H3.87637C4.19996 1.17188 4.46231 0.909531 4.46231 0.585938C4.46231 0.262344 4.19996 0 3.87637 0H0.585938C0.262344 0 0 0.262344 0 0.585938V3.87637C0 4.2 0.262344 4.46231 0.585938 4.46231Z" />
      <path d="M19.4141 0H16.1237C15.8001 0 15.5377 0.262344 15.5377 0.585938C15.5377 0.909531 15.8001 1.17188 16.1237 1.17188H18.8281V3.87637C18.8281 4.19996 19.0905 4.46231 19.4141 4.46231C19.7377 4.46231 20 4.19996 20 3.87637V0.585938C20 0.262344 19.7377 0 19.4141 0Z" />
      <path d="M19.4141 15.5381C19.0905 15.5381 18.8281 15.8004 18.8281 16.124V18.8285H16.1237C15.8001 18.8285 15.5377 19.0909 15.5377 19.4145C15.5377 19.738 15.8001 20.0004 16.1237 20.0004H19.4141C19.7377 20.0004 20 19.738 20 19.4145V16.124C20 15.8004 19.7377 15.5381 19.4141 15.5381Z" />
      <path d="M3.87637 18.8285H1.17188V16.124C1.17188 15.8004 0.909531 15.5381 0.585938 15.5381C0.262344 15.5381 0 15.8004 0 16.124V19.4145C0 19.738 0.262344 20.0004 0.585938 20.0004H3.87637C4.19996 20.0004 4.46231 19.738 4.46231 19.4145C4.46231 19.0909 4.2 18.8285 3.87637 18.8285Z" />
      <rect x={left} y={top} width={width} height={weight} rx={0.3} />
      <rect x={left} y={top} width={weight} height={ear} rx={0.3} />
      <rect x={left + width - weight} y={top} width={weight} height={ear} rx={0.3} />
      <rect x={CENTER - weight / 2} y={top} width={weight} height={height} rx={0.3} />
      <rect x={CENTER - foot / 2} y={top + height - weight} width={foot} height={weight} rx={0.3} />
    </svg>
  );
}
