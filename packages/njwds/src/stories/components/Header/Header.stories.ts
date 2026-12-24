import type { Meta, StoryObj } from "@storybook/web-components-vite";

import { Header, type HeaderProps } from "./Header";

const meta = {
  title: "Components/Header",
  tags: ["autodocs"],
  render: (args, context) =>
    Header({
      ...args,
      toggleValue: context.viewMode === "docs" ? undefined : context.id,
    }),
  argTypes: {
    variant: {
      control: { type: "select" },
      options: ["Default", "Extended"],
    },
  },
} satisfies Meta<HeaderProps>;

export default meta;
type Story = StoryObj<HeaderProps>;

export const Default: Story = {
  args: {
    megamenu: false,
    variant: "Default",
    logo: false,
  },
};

export const Megamenu: Story = {
  args: {
    megamenu: true,
    variant: "Default",
    logo: false,
  },
};

export const Extended: Story = {
  args: {
    megamenu: false,
    variant: "Extended",
    logo: false,
  },
};
