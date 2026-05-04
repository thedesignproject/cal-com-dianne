// Template — single canonical export. Consumers import from this file only, never from sibling files directly.
//
// Export shape:
//   - The component itself
//   - Its public props type
//   - Its meta, named `<ComponentName>Meta`, so AI tools can discover it via the registry

export type { ComponentNameProps } from "./ComponentName";
export { ComponentName } from "./ComponentName";
export { meta as ComponentNameMeta } from "./ComponentName.meta";
