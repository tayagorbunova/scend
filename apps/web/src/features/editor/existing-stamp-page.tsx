import type { Stamp } from "@scend/contracts";
import { ExistingStampEditor } from "./existing-stamp-editor";
import { getStamp } from "./get-stamp";

type ExistingStampPageProps = {
  id: Stamp["id"];
};

export async function ExistingStampPage({ id }: ExistingStampPageProps) {
  return <ExistingStampEditor stamp={await getStamp(id)} />;
}
