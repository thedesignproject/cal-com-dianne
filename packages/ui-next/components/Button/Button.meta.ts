import type { ComponentMeta } from "@calcom/ui-next/metadata";

export const meta: ComponentMeta = {
  component: {
    name: "Button",
    category: "atoms",
    type: "interactive",
    description:
      "Trigger a single, decisive action. The most common interactive primitive — use exactly one per intent and let visual variant signal hierarchy.",
    path: "packages/ui-next/components/Button",
    figma: { nodeId: "198:41491" },
  },

  props: {
    variant: {
      name: "variant",
      type: '"primary" | "secondary" | "minimal" | "destructive"',
      description:
        "Visual hierarchy. Primary = the surface's main CTA (one per region). Secondary = supporting action. Minimal = low-emphasis inline action. Destructive = irreversible / data-losing.",
      default: "primary",
    },
    size: {
      name: "size",
      type: '"default" | "sm"',
      description:
        "Default size for standalone CTAs and forms. Sm for dense surfaces (toolbars, list rows, inline edits).",
      default: "default",
    },
    loading: {
      name: "loading",
      type: "boolean",
      description:
        "Async pending state. Disables click and announces aria-busy. Drive this from the same state as the underlying request.",
      default: false,
    },
    disabled: {
      name: "disabled",
      type: "boolean",
      description:
        "Imperative disable. Prefer surfacing why the action is unavailable (tooltip, helper text) — disabled buttons are unreachable to keyboard users.",
      default: false,
    },
    leadingIcon: {
      name: "leadingIcon",
      type: "ReactNode",
      description:
        "16px icon rendered before the label. Use to clarify intent (download arrow, plus). Replaced by the spinner during loading; never replaces the label.",
    },
    trailingIcon: {
      name: "trailingIcon",
      type: "ReactNode",
      description:
        "16px icon rendered after the label. Reserved for navigation/disclosure (chevron, external link). Hidden during loading.",
    },
    type: {
      name: "type",
      type: '"button" | "submit" | "reset"',
      description:
        'Defaults to "button" so accidental form submission is impossible. Set to "submit" only inside <form> for the primary submission action.',
      default: "button",
    },
    onClick: {
      name: "onClick",
      type: "(event: MouseEvent<HTMLButtonElement>) => void",
      description:
        "Click handler. Suppressed when disabled or loading. Should be idempotent if a double-trigger is possible during a transition.",
    },
    children: {
      name: "children",
      type: "ReactNode",
      description:
        "Action label. Use a verb phrase ('Save changes', 'Delete invoice'). Avoid 'OK' / 'Submit' — name the outcome.",
      required: true,
    },
  },

  variants: {
    axes: {
      variant: ["primary", "secondary", "minimal", "destructive"] as const,
      size: ["default", "sm"] as const,
    },
    purpose: {
      "variant.primary": "The single most important action on the surface. Exactly one per logical region.",
      "variant.secondary": "Supporting actions next to a primary — cancel, back, alternate path.",
      "variant.minimal": "Low-emphasis inline actions in dense UI where chrome would distract.",
      "variant.destructive": "Irreversible or data-losing actions. Always pair with a confirmation step.",
      "size.default": "Standalone CTAs, dialog footers, full-width forms.",
      "size.sm": "Dense surfaces — toolbars, table rows, inline edits.",
    },
    invalidCombinations: [
      {
        axes: { variant: "primary" },
        reason:
          "More than one primary in the same logical region breaks visual hierarchy. Demote duplicates to secondary or minimal.",
      },
    ],
  },

  relationships: {
    optionalSibling: ["Button"],
    commonPartners: ["Dialog", "Form", "Toolbar"],
    blocksWhen: [
      {
        when: "loading",
        effect:
          "Click handler is suppressed, aria-busy is set, and the spinner replaces the leading icon while the label stays visible.",
      },
      {
        when: "disabled",
        effect: "Click handler is suppressed, focus is unreachable, opacity reduces.",
      },
    ],
    role: "button",
    keyboardSupport:
      "Enter and Space activate. Tab moves focus when not disabled; Shift+Tab moves focus backward.",
    screenReader:
      "Announces the visible label as the accessible name. While loading, announces aria-busy=true so assistive tech can defer or repeat.",
  },

  tokens: {
    color: {
      primaryBg: "--ui-button-bg-brand",
      primaryBgHover: "--ui-button-bg-brand-hover",
      primaryFg: "--ui-button-content-inverted",
      neutralBg: "--ui-button-bg-default",
      neutralBgMuted: "--ui-button-bg-muted",
      neutralBorder: "--ui-button-border-default",
      neutralBorderEmphasis: "--ui-button-border-emphasis",
      neutralFg: "--ui-button-content-emphasis",
      destructiveBg: "--ui-button-bg-error",
      destructiveBorderStrong: "--ui-button-border-error-strong",
      destructiveBorderSubtle: "--ui-button-border-error-subtle",
      destructiveFg: "--ui-button-content-error",
      ringNeutral: "--ui-button-ring-color-neutral",
      ringDestructive: "--ui-button-ring-color-error",
    },
    spacing: {
      paddingBlockDefault: "8px",
      paddingInlineDefault: "10px",
      paddingBlockSm: "6px",
      paddingInlineSm: "8px",
      gap: "4px",
    },
    typography: {
      fontFamily: "--font-sans",
      fontSize: "14px",
      lineHeight: "16px",
      fontWeight: "500",
    },
    border: {
      radius: "8px",
      width: "1px",
      ringWidth: "2px",
    },
    motion: {
      transition: "120ms ease",
    },
  },

  aiHints: {
    priority: "high",
    keywords: ["button", "cta", "action", "submit", "confirm", "save", "cancel", "delete"],
    selectionCriteria: {
      "primary CTA on the surface": "variant=primary",
      "supporting action next to a primary": "variant=secondary",
      "low-emphasis inline action": "variant=minimal",
      "delete / destroy / leave-without-saving": "variant=destructive",
      "in a toolbar or table row": "size=sm",
      "navigates between pages or to an external URL":
        "Use a Link component instead — Button is for in-place actions.",
      "long-running batch job (>3s)":
        "loading=true is for sub-second waits; use a progress UI for longer tasks rather than a stuck button.",
    },
    usage: {
      useCases: [
        "Submit a form",
        "Confirm a dialog",
        "Trigger an inline mutation (favorite, archive)",
        "Cancel an in-flight action",
        "Open a side panel or modal",
      ],
      commonPatterns: [
        {
          name: "Dialog footer",
          composition:
            "<Dialog.Footer><Button variant='secondary'>Cancel</Button><Button variant='primary' type='submit'>Save</Button></Dialog.Footer>",
        },
        {
          name: "Destructive confirm",
          composition:
            "<Button variant='secondary'>Keep</Button><Button variant='destructive'>Delete</Button>",
        },
        {
          name: "Async submit",
          composition: "<Button type='submit' loading={isPending}>Save changes</Button>",
        },
      ],
      antiPatterns: [
        {
          scenario: "Two primary buttons side-by-side",
          reason: "Breaks the 'one CTA per region' contract — users can't tell which action is recommended.",
          alternative: "Keep one primary; demote the alternate to secondary or minimal.",
        },
        {
          scenario: "Using Button for navigation between pages",
          reason: "Buttons aren't anchors — right-click, middle-click, and screen-reader nav all break.",
          alternative: "Use a Link (or an anchor styled as a button) for href-based navigation.",
        },
        {
          scenario: "Disabled with no explanation",
          reason:
            "Disabled buttons are unreachable to keyboard and screen-reader users; the user can't discover why.",
          alternative:
            "Pair disabled with a tooltip / inline helper, or — better — keep enabled and surface validation errors on click.",
        },
        {
          scenario: "Generic labels like 'OK' / 'Submit' / 'Click here'",
          reason: "Forces the user to read surrounding context to know what will happen.",
          alternative: "Name the outcome: 'Save changes', 'Delete account', 'Send invitation'.",
        },
      ],
    },
  },
};
