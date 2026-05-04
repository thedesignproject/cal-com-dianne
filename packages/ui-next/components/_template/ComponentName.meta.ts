// Template — the agentic contract. AI tools read this to decide when and how to use this component.
//
// Fill in all four pillars (`component`, `props`, `variants`, `relationships`, `tokens`) plus `aiHints`.
// Every prop in ComponentName.tsx must have an entry in `props`.
// Every variant axis used in ComponentName.tokens.css must appear in `variants.axes`.
// `aiHints.antiPatterns` is required — name at least one wrong use case and its alternative.
//
// Typography (REQUIRED if the component renders text):
//   - tokens.typography.fontFamily must reference the host token: "--font-sans" (UI/body) or "--font-cal" (display).
//   - Components must NOT hardcode a family or use `font-family: inherit` — see ComponentName.tokens.css.

import type { ComponentMeta } from "@calcom/ui-next/metadata";

export const meta: ComponentMeta = {
  component: {
    name: "ComponentName",
    category: "atoms",
    type: "interactive",
    description: "",
    path: "packages/ui-next/components/ComponentName",
    figma: { nodeId: null },
  },
  props: {},
  variants: {
    axes: {},
    purpose: {},
  },
  relationships: {
    role: "",
    keyboardSupport: "",
    screenReader: "",
  },
  tokens: {},
  aiHints: {
    priority: "medium",
    keywords: [],
    selectionCriteria: {},
    usage: {
      useCases: [],
      commonPatterns: [],
      antiPatterns: [],
    },
  },
};
