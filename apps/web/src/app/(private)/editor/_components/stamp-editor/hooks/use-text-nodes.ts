import { useCallback, useState } from "react";
import type Konva from "konva";
import type { StampTextBlock } from "@scend/contracts";

export function useTextNodes() {
  const [textNodes, setTextNodes] = useState<Map<StampTextBlock["id"], Konva.Text>>(
    () => new Map(),
  );

  const handleTextNodeChange = useCallback((id: StampTextBlock["id"], node: Konva.Text | null) => {
    setTextNodes((current) => {
      if (node && current.get(id) === node) {
        return current;
      }

      if (!node && !current.has(id)) {
        return current;
      }

      const updatedNodes = new Map(current);

      if (node) {
        updatedNodes.set(id, node);
      } else {
        updatedNodes.delete(id);
      }

      return updatedNodes;
    });
  }, []);

  return { textNodes, handleTextNodeChange };
}
