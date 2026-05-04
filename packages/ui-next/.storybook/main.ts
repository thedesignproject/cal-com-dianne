import { defineMain } from "@storybook/react-vite/node";

export default defineMain({
  framework: "@storybook/react-vite",
  // Match every component story except the scaffolding template,
  // whose `./ComponentName` import does not resolve.
  stories: ["../components/!(_template)/**/*.stories.@(ts|tsx|mdx)"],
  addons: ["@storybook/addon-docs"],
});
