import type { Meta, StoryObj } from "@storybook/react-vite";

import { Button } from "./Button";

type Story = StoryObj<typeof Button>;

const VARIANTS = ["primary", "secondary", "minimal", "destructive"] as const;
const SIZES = ["default", "sm"] as const;
const STATES = ["default", "hover", "focus", "loading", "disabled"] as const;

const config: Meta<typeof Button> = {
  component: Button,
  args: {
    children: "Button text",
    variant: "primary",
    size: "default",
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["primary", "secondary", "minimal", "destructive"],
    },
    size: { control: "inline-radio", options: ["default", "sm"] },
    loading: { control: "boolean" },
    disabled: { control: "boolean" },
  },
};

export default config;

export const Primary: Story = { args: { variant: "primary" } };
export const Secondary: Story = { args: { variant: "secondary" } };
export const Minimal: Story = { args: { variant: "minimal" } };
export const Destructive: Story = { args: { variant: "destructive" } };
export const Small: Story = { args: { size: "sm" } };
export const Loading: Story = { args: { loading: true } };
export const Disabled: Story = { args: { disabled: true } };

export const VariantMatrix: Story = {
  parameters: { layout: "padded" },
  render: () => (
    <div style={{ display: "grid", gap: 24 }}>
      {SIZES.map((size) => (
        <div key={size} style={{ display: "grid", gridTemplateColumns: "repeat(4, max-content)", gap: 16 }}>
          {VARIANTS.map((variant) => (
            <Button key={`${variant}-${size}`} variant={variant} size={size}>
              {variant}
            </Button>
          ))}
        </div>
      ))}
    </div>
  ),
};

export const StateMatrix: Story = {
  parameters: { layout: "padded" },
  render: () => (
    <div style={{ display: "grid", gap: 24 }}>
      {VARIANTS.map((variant) => (
        <div
          key={variant}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(5, max-content)",
            gap: 16,
            alignItems: "center",
          }}>
          {STATES.map((state) => (
            <Button
              key={`${variant}-${state}`}
              variant={variant}
              loading={state === "loading"}
              disabled={state === "disabled"}
              autoFocus={state === "focus"}>
              {state}
            </Button>
          ))}
        </div>
      ))}
    </div>
  ),
};
