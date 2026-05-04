// Template — visual test surface.
//
// Conventions:
//   - One story per meaningful variant axis declared in ComponentName.meta.ts → variants.axes.
//   - Stories serve as the visual regression baseline; keep them deterministic (no time, no random).
//   - Compose stories from the documented `commonPatterns` in ComponentName.meta.ts → aiHints.usage.

import type { Meta, StoryObj } from "@storybook/react-vite";

import { ComponentName } from "./ComponentName";

type Story = StoryObj<typeof ComponentName>;

const config: Meta<typeof ComponentName> = {
  component: ComponentName,
};

export default config;

export const Default: Story = {};
