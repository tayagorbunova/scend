import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ComponentProps } from "react";
import { fn } from "storybook/test";
import { ExistingStampNotice } from "./existing-stamp-notice";

type NoticeProps = ComponentProps<typeof ExistingStampNotice>;

const STATES: {
  label: string;
  props: Pick<NoticeProps, "fragranceName" | "status">;
  width?: string;
}[] = [
  { label: "Saved", props: { fragranceName: "Coco Mademoiselle", status: "saved" } },
  { label: "Draft", props: { fragranceName: "Oud Wood", status: "draft" } },
  {
    label: "Very long name",
    props: {
      fragranceName:
        "Eau de Parfum Extraordinaire Intense Pour Femme, Édition Limitée Printemps 2026",
      status: "draft",
    },
  },
  { label: "Very short name", props: { fragranceName: "X", status: "saved" } },
  {
    label: "Other scripts and emoji",
    props: { fragranceName: "Ночь в Париже 🌙 東京", status: "saved" },
  },
  {
    label: "Narrowest width",
    props: { fragranceName: "Coco Mademoiselle", status: "draft" },
    width: "17rem",
  },
];

const meta = {
  component: ExistingStampNotice,
  args: {
    fragranceName: "Coco Mademoiselle",
    status: "saved",
    onOpen: fn(),
    onSearchAgain: fn(),
  },
  argTypes: {
    fragranceName: { control: "text" },
    status: { control: "inline-radio", options: ["saved", "draft"] },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "18rem", background: "var(--color-surface)" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ExistingStampNotice>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div style={{ display: "grid", gap: "2rem" }}>
      {STATES.map((state) => (
        <section key={state.label} aria-label={state.label} style={{ width: state.width }}>
          <ExistingStampNotice {...args} {...state.props} />
        </section>
      ))}
    </div>
  ),
};
