import { CalendarDate, getLocalTimeZone, today } from "@internationalized/date";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useRef, useState } from "react";
import { fn, within } from "storybook/test";
import { CalendarPopover } from "./calendar-popover";

const meta = {
  component: CalendarPopover,
  parameters: {
    controls: { exclude: ["triggerRef", "isOpen", "placement", "value", "onOpenChange"] },
  },
  args: {
    triggerRef: { current: null },
    isOpen: true,
    placement: "left top",
    value: today(getLocalTimeZone()),
    onChange: fn(),
    onOpenChange: fn(),
  },
  decorators: [
    (Story) => (
      <div style={{ display: "flex", justifyContent: "flex-end", minHeight: "26rem" }}>
        <Story />
      </div>
    ),
  ],
  render: function Render(args) {
    const triggerRef = useRef<HTMLButtonElement>(null);
    const [isOpen, setIsOpen] = useState(args.isOpen);
    const [value, setValue] = useState(args.value);

    return (
      <>
        <button
          ref={triggerRef}
          type="button"
          style={{ height: "8rem", alignSelf: "flex-start" }}
          onClick={() => setIsOpen(!isOpen)}
        >
          {value.toString()}
        </button>
        <CalendarPopover
          {...args}
          triggerRef={triggerRef}
          isOpen={isOpen}
          value={value}
          onChange={(next) => {
            setValue(next);
            setIsOpen(false);
          }}
          onOpenChange={setIsOpen}
        />
      </>
    );
  },
} satisfies Meta<typeof CalendarPopover>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const AnotherMonth: Story = {
  tags: TEST_ONLY,
  args: { value: new CalendarDate(2026, 3, 14) },
};

export const FarAwayYear: Story = {
  tags: TEST_ONLY,
  args: { value: new CalendarDate(1998, 7, 4) },
};

export const Narrow: Story = {
  tags: TEST_ONLY,
  args: { placement: "bottom end" },
  decorators: [
    (Story) => (
      <div style={{ width: "20rem" }}>
        <Story />
      </div>
    ),
  ],
};

export const DayHovered: Story = {
  tags: TEST_ONLY,
  args: { value: new CalendarDate(2026, 3, 14) },
  play: async ({ canvasElement, userEvent }) => {
    const day = within(canvasElement.ownerDocument.body).getByRole("button", {
      name: /16 March 2026/,
    });

    await userEvent.hover(day);
  },
};

export const DayPressed: Story = {
  tags: TEST_ONLY,
  args: { value: new CalendarDate(2026, 3, 14) },
  play: async ({ canvasElement, userEvent }) => {
    const day = within(canvasElement.ownerDocument.body).getByRole("button", {
      name: /16 March 2026/,
    });

    await userEvent.pointer({ keys: "[MouseLeft>]", target: day });
  },
};

export const DayFocusVisible: Story = {
  tags: TEST_ONLY,
  args: { value: new CalendarDate(2026, 3, 14) },
  play: async ({ userEvent }) => {
    await userEvent.keyboard("{ArrowRight}");
  },
};
