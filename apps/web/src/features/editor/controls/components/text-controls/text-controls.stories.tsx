import { MAX_TEXT_BLOCKS } from "@scend/contracts";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, screen, waitFor } from "storybook/test";
import { IconButton } from "@/ui/icon-button";
import { TextIcon } from "@/ui/icons";
import { PopoverTrigger } from "@/ui/popover";
import { DEFAULT_EDGE_SIZES, NEW_TEXT } from "../../../constants/editor-defaults";
import { EditorProvider } from "../../../state/editor-provider";
import type { EditorState, StampText } from "../../../types/editor-state";
import { TextControls } from "./text-controls";
import styles from "./text-controls.module.css";

type TextStoryArgs = {
  texts: StampText[];
  selectedIndex: number | null;
  backgroundColor?: EditorState["backgroundColor"];
};

const CATALOG_NAMES = [
  "Baccarat Rouge 540",
  "Wood Sage & Sea Salt",
  "Oud Wood",
  "Gypsy Water",
  "Santal 33",
  "Philosykos",
  "Portrait of a Lady",
  "Replica by the Fireplace",
  "Every Storm a Serenade",
  "Fico di Amalfi",
  "Shalimar",
  "Flowerbomb",
  "Black Orchid",
  "Lime Basil & Mandarin",
  "Aventus",
  "Delina",
  "Chergui",
  "Molecule 01",
  "Khamrah",
  "Ithaque",
];

const STRESS_TEXTS = [
  "Eau de Parfum Intense\nÉdition Limitée 2026 — a second line much longer than the popover is wide",
  "W",
  "",
  "   ",
  "Wore it to my sister's wedding in Lisbon on a rainy Tuesday, and three people stopped me to ask what it was",
  "🌸🌸🌸 spring 🌸",
  "Коко Мадемуазель",
  "شانيل كوكو مدموزيل",
  "ココ・マドモアゼル オードゥ パルファム",
  "1 000 000 000 000 ml",
  "Supercalifragilisticexpialidociousnesswithoutanyspacesatall",
];

function createTexts(strings: string[]): StampText[] {
  return strings.map((text, index) => ({ ...NEW_TEXT, id: `text-${index}`, text, zIndex: index }));
}

function createState({ texts, selectedIndex, backgroundColor }: TextStoryArgs): EditorState {
  const selected = selectedIndex === null ? undefined : texts[selectedIndex];

  return {
    backgroundColor: backgroundColor ?? "#e0458b",
    noise: 0.25,
    edge: { kind: "perforated", sizes: DEFAULT_EDGE_SIZES },
    frame: null,
    texts,
    photos: [],
    interaction: selected ? { kind: "text", id: selected.id, isEditing: false } : { kind: "none" },
  };
}

const meta = {
  parameters: {
    controls: { disable: true },
    a11y: { context: { exclude: [`.${styles.chip}`] } },
  },
  args: {
    texts: createTexts(["Chanel", "Coco\nMademoiselle", "Oct 22, 2026"]),
    selectedIndex: 0,
  },
  render: (args) => (
    <EditorProvider createInitialState={() => createState(args)}>
      <PopoverTrigger
        isFullBleed
        trigger={
          <IconButton variant="ghost" label="Text">
            <TextIcon />
          </IconButton>
        }
      >
        <TextControls />
      </PopoverTrigger>
    </EditorProvider>
  ),
} satisfies Meta<TextStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

const openPanel: Story["play"] = async ({ canvas, userEvent }) => {
  await userEvent.click(canvas.getByRole("button", { name: "Text" }));
};

export const Playground: Story = {};

export const Default: Story = {
  tags: TEST_ONLY,
  play: async (context) => {
    await openPanel(context);

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Chanel", pressed: true })).toHaveFocus(),
    );
    await expect(
      screen.getByRole("button", { name: "Coco Mademoiselle", pressed: false }),
    ).toBeVisible();
    await expect(screen.getByRole("slider", { name: "Size" })).toHaveValue("24");
  },
};

export const NothingSelected: Story = {
  tags: TEST_ONLY,
  args: { selectedIndex: null },
  play: async (context) => {
    await openPanel(context);

    await expect(await screen.findByText("Pick a text to change its size.")).toBeVisible();
    await expect(screen.queryByRole("slider", { name: "Size" })).not.toBeInTheDocument();
  },
};

export const Editing: Story = {
  tags: TEST_ONLY,
  play: async (context) => {
    await openPanel(context);
    await context.userEvent.click(screen.getByRole("button", { name: "Add text" }));

    const field = screen.getByRole("textbox", { name: "Edit text" });

    await waitFor(() => expect(field).toHaveFocus());
    await expect(field).toHaveValue("New text");
  },
};

export const OneText: Story = {
  tags: TEST_ONLY,
  args: { texts: createTexts(["Chanel"]) },
  play: openPanel,
};

export const Empty: Story = {
  tags: TEST_ONLY,
  args: { texts: [], selectedIndex: null },
  play: async (context) => {
    await openPanel(context);

    await expect(await screen.findByText("No text on this stamp yet.")).toBeVisible();
    await waitFor(() => expect(screen.getByRole("button", { name: "Add text" })).toHaveFocus());
  },
};

export const Many: Story = {
  tags: TEST_ONLY,
  args: { texts: createTexts(CATALOG_NAMES.slice(0, 12)), selectedIndex: 4 },
  play: openPanel,
};

export const LimitReached: Story = {
  tags: TEST_ONLY,
  args: { texts: createTexts(CATALOG_NAMES), selectedIndex: MAX_TEXT_BLOCKS - 1 },
  play: async (context) => {
    await openPanel(context);

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Ithaque", pressed: true })).toHaveFocus(),
    );
    await expect(screen.getByRole("button", { name: "Add text" })).toBeDisabled();
    await expect(screen.getByText(`A stamp holds up to ${MAX_TEXT_BLOCKS} texts.`)).toBeVisible();
  },
};

export const Stress: Story = {
  tags: TEST_ONLY,
  args: {
    texts: createTexts(
      Array.from(
        { length: MAX_TEXT_BLOCKS },
        (_, index) => STRESS_TEXTS[index % STRESS_TEXTS.length] ?? "",
      ),
    ).map((text, index) => (index === 0 ? { ...text, fontSize: 64, scaleX: 2, scaleY: 2 } : text)),
    selectedIndex: 0,
    backgroundColor: "#f6f1e7",
  },
  decorators: [
    (Story) => (
      <div style={{ width: "20rem" }}>
        <Story />
      </div>
    ),
  ],
  play: async (context) => {
    await openPanel(context);

    await expect(screen.getByRole("slider", { name: "Size" })).toHaveValue("128");
  },
};

export const EnterKeepsTheWords: Story = {
  name: "Enter keeps the words and returns focus to the row",
  tags: TEST_ONLY,
  play: async (context) => {
    await openPanel(context);
    await waitFor(() => expect(screen.getByRole("button", { name: "Chanel" })).toHaveFocus());

    await context.userEvent.keyboard("{Enter}");
    await context.userEvent.keyboard("No 5{Enter}");

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "No 5", pressed: true })).toHaveFocus(),
    );
  },
};

export const EscapePutsTheWordsBack: Story = {
  name: "Escape puts the words back",
  tags: TEST_ONLY,
  play: async (context) => {
    await openPanel(context);
    await waitFor(() => expect(screen.getByRole("button", { name: "Chanel" })).toHaveFocus());

    await context.userEvent.keyboard("{Enter}");
    await context.userEvent.keyboard("Oops{Escape}");

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Chanel", pressed: true })).toHaveFocus(),
    );
    await expect(screen.getByRole("dialog")).toBeVisible();
  },
};

export const RemovingTheLastTextFocusesThePlus: Story = {
  name: "Removing the last text moves focus to the plus",
  tags: TEST_ONLY,
  args: { texts: createTexts(["Chanel"]) },
  play: async (context) => {
    await openPanel(context);
    await waitFor(() => expect(screen.getByRole("button", { name: "Chanel" })).toHaveFocus());

    await context.userEvent.tab();
    await context.userEvent.keyboard("{Enter}");

    await waitFor(() => expect(screen.getByRole("button", { name: "Add text" })).toHaveFocus());
    await expect(screen.getByText("No text on this stamp yet.")).toBeVisible();
  },
};
