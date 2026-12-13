## Quick start

**Prerequisite:** Node.js 18 or newer.

From this project folder, run:

```bash
npm install
npm run dev
```

To verify the project and run its tests:

```bash
npm run build
npm test
```

On Windows PowerShell, use `npm.cmd` instead of `npm` if PowerShell blocks the npm script, for example `npm.cmd install`.

# FE-060 · JSON Tree Viewer

A standalone React + TypeScript prototype for exploring fictional JSON data. No real company integration, API, database, or credentials are used.

## Features

- Expand/collapse nested objects and arrays, including **Expand all** and **Collapse all**.
- Case-insensitive key search. Matching branches are revealed automatically; values are not searched.
- Typed, reusable `JsonTreeViewer` component with documented props.
- Loading, error, invalid-root, empty-object/array, and no-search-results states.
- Keyboard-operable native buttons and search input, accessible labels, `aria-expanded`, and visible focus styling.
- Responsive layout for narrow screens.

## Requirements

- Node.js 20.19+ or 22.12+ recommended.
- npm.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Verify

```bash
npm test
npm run build
```

## Component API

```tsx
<JsonTreeViewer
  data={jsonValue}
  title="Payload explorer"
  initialExpandedDepth={1}
  loading={false}
  error={null}
  searchLabel="Search keys"
/>
```

| Prop | Type | Default | Purpose |
|---|---|---|---|
| `data` | `JsonValue` | required | JSON-compatible root value. Root must be an object or array. |
| `title` | `string` | `JSON explorer` | Heading and accessible section label. |
| `initialExpandedDepth` | `number` | `1` | Initial expansion depth (root is level 0). |
| `loading` | `boolean` | `false` | Shows a loading status. |
| `error` | `string \| null` | `null` | Shows an error message when supplied. |
| `searchLabel` | `string` | `Search keys` | Accessible name for search field. |

`JsonValue` is a recursive union of string, number, boolean, null, arrays, and string-keyed objects. The component expects JSON-compatible data, not cyclic JavaScript objects, functions, `undefined`, or `BigInt` values.

## Architecture

- `src/components/JsonTreeViewer.tsx`: reusable UI, prop types, traversal helpers, state, and accessible controls.
- `src/components/JsonTreeViewer.css`: component-scoped presentation.
- `src/data/sampleData.ts`: synthetic fictional business data.
- `src/App.tsx`: demo page composition.
- `src/components/JsonTreeViewer.test.tsx`: component interaction and edge-state tests.

Search walks object keys recursively and opens the ancestors of matching keys. It deliberately does not search scalar values, matching the assignment's key-search requirement. Expand/collapse state is local to the component instance; the input dataset is not mutated.

## Accessibility and responsive behavior

The search control has a programmatic label; disclosure buttons expose `aria-expanded` and descriptive labels; loading, error, and no-result messages use status/alert roles. All interactions use native controls and can be operated by keyboard. At narrow widths the toolbar stacks and the tree area scrolls horizontally when necessary.

## Three-day execution plan and completion evidence

1. **Day 1 — API, data, states, interaction sketch:** define recursive `JsonValue` and component props; create sample dataset; design tree, search, and state surfaces.
2. **Day 2 — implementation and accessibility:** implement traversal, disclosures, key search, controls, synthetic data, and accessible labels.
3. **Day 3 — verification and documentation:** cover normal and edge states with Vitest/Testing Library; run production build; document API and integration example; prepare slides.

See `IMPLEMENTATION_NOTES.md` for design decisions, test coverage, and evaluator walkthrough.

## GitHub submission

Create a new public repository (or a private repository with evaluator access), then from this directory run:

```bash
git init
git add .
git commit -m "Build FE-060 JSON tree viewer"
git branch -M main
git remote add origin https://github.com/YOUR-ACCOUNT/fe060-json-tree-viewer.git
git push -u origin main
```

Replace the remote with your actual repository URL. Do not commit `node_modules`, credentials, or real customer data. This workspace cannot publish to GitHub without your authenticated account and repository permission.
