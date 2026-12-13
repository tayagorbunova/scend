import { TEXT_ICON_VERSIONS } from "../../lab/text-icon/text-icon-versions";
import { useExploration } from "../../lab/use-exploration";

export function TextIcon() {
  const { current, values } = useExploration("text-icon");
  const Version = TEXT_ICON_VERSIONS[current] ?? TEXT_ICON_VERSIONS.plain!;

  return (
    <svg viewBox="0 0 20 20" width="100%" height="100%" fill="currentColor" aria-hidden="true">
      <Version values={values} />
    </svg>
  );
}
