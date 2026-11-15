import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useId, useRef } from "react";
import { expect } from "storybook/test";
import { VisuallyHidden } from "./visually-hidden";

const meta = {
  component: VisuallyHidden,
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof VisuallyHidden>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

function HiddenHeadingSection() {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId}>
      <VisuallyHidden elementType="h2" id={headingId}>
        Hidden heading
      </VisuallyHidden>
      <p>A section named by a heading only screen readers hear.</p>
    </section>
  );
}

export const States: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "1rem" }}>
      <p>
        A text only screen readers hear follows: <VisuallyHidden>Hidden text</VisuallyHidden>
      </p>
      <p>
        A status follows: <VisuallyHidden role="status">Loading</VisuallyHidden>
      </p>
      <HiddenHeadingSection />
    </div>
  ),
};

function FocusableHeading() {
  const headingRef = useRef<HTMLHeadingElement>(null);

  return (
    <>
      <VisuallyHidden elementType="h2" ref={headingRef} tabIndex={-1}>
        Scend diary
      </VisuallyHidden>
      <button type="button" onClick={() => headingRef.current?.focus()}>
        Move focus to the heading
      </button>
    </>
  );
}

export const HeadingTakesFocusFromCode: Story = {
  tags: TEST_ONLY,
  render: () => <FocusableHeading />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Move focus to the heading" }));

    await expect(canvas.getByRole("heading", { name: "Scend diary", level: 2 })).toHaveFocus();
  },
};
