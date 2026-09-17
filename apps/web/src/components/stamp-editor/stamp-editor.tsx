"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./stamp-editor.module.css";
import { Group, Layer, Stage, Transformer } from "react-konva";
import {
  EDITOR_HEIGHT,
  EDITOR_INSTRUCTIONS,
  EDITOR_WIDTH,
  INITIAL_STAMP_STATE,
} from "./utils/constants";
import { drawStampOutline } from "./utils/helpers/drawStampOutline";
import { StampState, StampTextBlock } from "./utils/types";
import Background from "./components/background";
import BottleImage from "./components/bottle-image";
import Texts from "./components/texts";
import TextControls from "./components/text-controls";
import StampControls from "./components/stamp-controls";
import InlineTextEditor from "./components/inline-text-editor";
import Konva from "konva";
import { handleEditorKeyboardControls } from "./utils/helpers/handleEditorKeyboardControls";

function createText(id: string, text: string, x: number, y: number, fontSize = 24): StampTextBlock {
  return { id, text, x, y, fontSize, fill: "#242020", scaleX: 1, scaleY: 1, rotation: 0 };
}

export default function StampEditor() {
  const [stampState, setStampState] = useState<StampState>(INITIAL_STAMP_STATE);
  const [selectedCanvasObjectId, setSelectedCanvasObjectId] = useState<string | null>("bottle");
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [objectNodes, setObjectNodes] = useState<Map<string, Konva.Image | Konva.Text>>(
    () => new Map(),
  );

  const canvasRef = useRef<HTMLDivElement>(null);
  const transformerRef = useRef<Konva.Transformer>(null);

  const handleNodeChange = useCallback((id: string, node: Konva.Image | Konva.Text | null) => {
    setObjectNodes((current) => {
      if (node ? current.get(id) === node : !current.has(id)) return current;
      const next = new Map(current);
      if (node) next.set(id, node);
      else next.delete(id);
      return next;
    });
  }, []);

  const selectedNode = selectedCanvasObjectId ? objectNodes.get(selectedCanvasObjectId) : undefined;

  useEffect(() => {
    const transformer = transformerRef.current;
    if (!transformer) return;

    transformer.nodes(selectedNode && !editingTextId ? [selectedNode] : []);
    return () => {
      transformer.nodes([]);
    };
  }, [selectedNode, editingTextId]);

  const editingText = stampState.texts.find((text) => text.id === editingTextId);
  const selectedText = stampState.texts.find((text) => text.id === selectedCanvasObjectId);

  function startEditing(text: StampTextBlock) {
    setSelectedCanvasObjectId(text.id);
    setEditingTextId(text.id);
  }

  function updateText(id: string, changes: Partial<Omit<StampTextBlock, "id">>) {
    setStampState((current) => ({
      ...current,
      texts: current.texts.map((text) => (text.id === id ? { ...text, ...changes } : text)),
    }));
  }

  function deleteSelectedText() {
    setStampState((current) => ({
      ...current,
      texts: current.texts.filter((text) => text.id !== selectedCanvasObjectId),
    }));
    if (editingTextId === selectedCanvasObjectId) setEditingTextId(null);
    setSelectedCanvasObjectId(null);
  }

  return (
    <section aria-label="Stamp editor">
      <p id="editor-instructions">{EDITOR_INSTRUCTIONS}</p>
      <div
        ref={canvasRef}
        className={styles.canvas}
        role="group"
        aria-label="Perfume bottle on a stamp background"
        aria-describedby="editor-instructions"
        tabIndex={0}
        onKeyDown={(event) =>
          handleEditorKeyboardControls(event, {
            editingText: Boolean(editingText),
            isImageReady: objectNodes.has("bottle"),
            texts: stampState.texts,
            selectedCanvasObjectId,
            setSelectedCanvasObjectId,
            selectedText,
            startEditing,
            updateText,
            deleteSelectedText,
            setImageTransform: (updater) =>
              setStampState((current) => ({
                ...current,
                image: current.image ? { ...current.image, ...updater(current.image) } : null,
              })),
            setImagePosition: (updater) =>
              setStampState((current) => ({
                ...current,
                image: current.image ? { ...current.image, ...updater(current.image) } : null,
              })),
            imageWidth: objectNodes.get("bottle")?.width() ?? 0,
          })
        }
      >
        <Stage
          width={EDITOR_WIDTH}
          height={EDITOR_HEIGHT}
          onMouseDown={(event) => {
            if (event.target === event.target.getStage()) setSelectedCanvasObjectId(null);
          }}
          onTouchStart={(event) => {
            if (event.target === event.target.getStage()) setSelectedCanvasObjectId(null);
          }}
        >
          <Layer>
            <Group clipFunc={drawStampOutline}>
              <Background color={stampState.backgroundColor} noise={stampState.noise} />
              {stampState.image && (
                <BottleImage
                  key={stampState.image.src}
                  onNodeChange={handleNodeChange}
                  image={stampState.image}
                  noise={stampState.noise}
                  onSelect={() => setSelectedCanvasObjectId("bottle")}
                  onChange={(changes) => {
                    setStampState((current) =>
                      current.image
                        ? { ...current, image: { ...current.image, ...changes } }
                        : current,
                    );
                  }}
                />
              )}
              <Texts
                texts={stampState.texts}
                noise={stampState.noise}
                editingTextId={editingTextId}
                onSelect={setSelectedCanvasObjectId}
                onEdit={startEditing}
                onChange={updateText}
                onNodeChange={handleNodeChange}
              />
            </Group>
            {selectedCanvasObjectId && !editingText && (
              <Transformer
                ref={transformerRef}
                enabledAnchors={["top-left", "top-right", "bottom-left", "bottom-right"]}
                keepRatio
                flipEnabled={false}
                rotateEnabled
                anchorSize={12}
                anchorCornerRadius={3}
                boundBoxFunc={(oldBox, newBox) =>
                  newBox.width < 20 || newBox.height < 20 ? oldBox : newBox
                }
              />
            )}
          </Layer>
        </Stage>
        {editingText && (
          <InlineTextEditor
            key={editingText.id}
            {...editingText}
            onFinish={(value, restoreFocus) => {
              if (value !== null) updateText(editingText.id, { text: value });
              setEditingTextId(null);
              if (restoreFocus) canvasRef.current?.focus({ preventScroll: true });
            }}
          />
        )}
      </div>
      <TextControls
        isEditing={Boolean(editingText)}
        selectedText={selectedText}
        onAdd={() => {
          const id = crypto.randomUUID();
          setStampState((current) => ({
            ...current,
            texts: [...current.texts, createText(id, "New text", 50, 260)],
          }));
          setSelectedCanvasObjectId(id);
        }}
        onEdit={startEditing}
        onChange={updateText}
        onDelete={deleteSelectedText}
      />
      <StampControls
        texts={stampState.texts}
        hasImage={Boolean(stampState.image)}
        selectedCanvasObjectId={selectedCanvasObjectId}
        onSelect={setSelectedCanvasObjectId}
        backgroundColor={stampState.backgroundColor}
        noise={stampState.noise}
        onBackgroundColorChange={(backgroundColor) =>
          setStampState((current) => ({ ...current, backgroundColor }))
        }
        onNoiseChange={(noise) => setStampState((current) => ({ ...current, noise }))}
      />
    </section>
  );
}
