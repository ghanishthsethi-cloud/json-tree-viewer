# FE-060 Implementation Notes

## 1. Scope

The deliverable is a standalone JSON tree viewer prototype for a simulated environment. It uses React and TypeScript, CSS, synthetic data, and no real company integration.

## 2. Component API and data model

`JsonTreeViewer` is exported from `src/components/JsonTreeViewer.tsx`. It accepts a recursive `JsonValue` plus optional `title`, `initialExpandedDepth`, `loading`, `error`, and `searchLabel` props. The component owns its search text and expanded-node set, so separate instances can be reused independently with different datasets.

The sample payload models a fictional garden-supply customer, orders, and preferences. All contact details use the reserved `.test` domain and fictional telephone range.

## 3. Interaction and state design

- **Initial view:** root and first nested level are expanded by default.
- **Disclosure:** each object/array has a native button with `aria-expanded`; children render as nested lists.
- **Search:** input is trimmed and case-insensitive; only property/index keys are searched, not scalar values. Matching branches are opened so a deeply nested match can be found.
- **Bulk actions:** Expand all and Collapse all update the component's expanded-path set.
- **Loading/error:** supplied state props replace the tree and disable bulk actions.
- **Empty data:** empty arrays/objects receive an explicit label; unmatched searches show a no-results status; a scalar root is rejected with a clear alert.

## 4. Accessibility and layout

Native `button` and `input` elements provide keyboard operation. The search field has an accessible name, disclosure controls have descriptive labels and `aria-expanded`, and dynamic state messages use `role="status"` or `role="alert"`. Focus-visible styling is provided. The toolbar stacks on mobile and the tree region supports horizontal scrolling.

## 5. Test plan

The Vitest + React Testing Library suite checks:

1. Root rendering and nested expand behavior.
2. Case-insensitive search and automatic reveal of nested matching keys.
3. No-results feedback.
4. Expand all, collapse all, and empty-object handling.
5. Loading and error states.
6. Empty array and invalid scalar root handling.

Run `npm test` and `npm run build` from the project root. These commands should be run in an environment with dependencies installed (`npm install`).

## 6. Known boundaries / possible extensions

- The component expects JSON-compatible acyclic data; it is not a parser for raw JSON text.
- Search intentionally matches keys only, as requested. A future extension could add a separate value-search mode.
- Very large datasets may benefit from virtualization and debounced search.
- `initialExpandedDepth` controls initial expansion only; changing the prop after mount does not reset user interaction state.

## 7. Evaluator walkthrough

1. Start the app and inspect the customer, orders, and preferences sample branches.
2. Expand `orders`, then expand an individual order's `items` array.
3. Search `email` or `sku` and observe the matching branch open.
4. Search a nonexistent key and verify no-results feedback.
5. Use Expand all / Collapse all.
6. Review tests and the `JsonTreeViewerProps` interface for the reusable integration contract.
