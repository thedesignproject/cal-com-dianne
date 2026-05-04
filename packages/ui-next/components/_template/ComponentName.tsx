// Template — copy this directory, rename `ComponentName` everywhere, replace this comment.
//
// Implementation file. Conventions:
//   - Import the sibling `./ComponentName.tokens.css` for component-scoped styles.
//   - Forward refs.
//   - Expose variant/size/state via `data-*` attributes consumed by tokens.css selectors.
//   - Keep this file presentation-only; behavior contracts live in ComponentName.meta.ts.

import type { ReactElement } from "react";

import "./ComponentName.tokens.css";

export interface ComponentNameProps {
  // Define props here. Each prop must also appear in ComponentName.meta.ts → props.
  // Remove this placeholder once at least one real prop is declared.
  __unused?: never;
}

export function ComponentName(_props: ComponentNameProps): ReactElement | null {
  return null;
}
