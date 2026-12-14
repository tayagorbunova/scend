import { getEmptyTextName, getPhotoName } from "../../../helpers/layer-names";
import type { EditorState, StampText } from "../../../types/editor-state";
import type { Alignment } from "../../helpers/alignment";
import { getPhotoNodeId, getTextNodeId } from "./get-selection-box";

type Items = Pick<EditorState, "photos" | "texts">;

const NAMED_ITEMS = 2;
const NAME_LENGTH = 24;
const LIST_FORMAT = new Intl.ListFormat("en");

function getTextName(texts: StampText[], text: StampText) {
  const line = text.text
    .split("\n")
    .map((candidate) => candidate.trim())
    .find((candidate) => candidate !== "");

  if (!line) {
    return getEmptyTextName(texts, text);
  }

  return line.length > NAME_LENGTH ? `${line.slice(0, NAME_LENGTH)}…` : line;
}

function getItemNames(nodeId: string, items: Items) {
  const text = items.texts.find((candidate) => getTextNodeId(candidate.id) === nodeId);

  if (text) {
    return [getTextName(items.texts, text)];
  }

  const photo = items.photos.find((candidate) => getPhotoNodeId(candidate.id) === nodeId);

  return photo ? [getPhotoName(items.photos, photo)] : [];
}

function describeCentring(alignment: Alignment) {
  if (alignment.isCentredX && alignment.isCentredY) {
    return ["centred"];
  }

  if (alignment.isCentredX) {
    return ["centred horizontally"];
  }

  return alignment.isCentredY ? ["centred vertically"] : [];
}

function describeLinedUp(names: string[]) {
  if (names.length === 0) {
    return [];
  }

  const listed =
    names.length > NAMED_ITEMS + 1
      ? [...names.slice(0, NAMED_ITEMS), `${names.length - NAMED_ITEMS} more items`]
      : names;

  return [`lined up with ${LIST_FORMAT.format(listed)}`];
}

export function describeAlignment(alignment: Alignment, items: Items) {
  const nodeIds = new Set(alignment.matches.map((match) => match.nodeId));
  const names = [...nodeIds].flatMap((nodeId) => getItemNames(nodeId, items));
  const sentence = [...describeCentring(alignment), ...describeLinedUp(names)].join(", ");

  return sentence.charAt(0).toUpperCase() + sentence.slice(1);
}
