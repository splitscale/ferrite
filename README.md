<div align="center">

# Ferrite

**A dense React component system for data-heavy desktop tools.**

Base UI behavior · Tailwind CSS v4 tokens · shadcn-style APIs · install from npm or as a shadcn registry

[Documentation](apps/docs) · [Components](#components) · [Data grid](#data-grid) · [Theming](#theming)

</div>

![The Ferrite fleet demo: a canvas grid with 500,000 live drone rows, speed and altitude charts, coordinates, and status badges](docs/assets/ferrite-data-grid.png)

---

Ferrite is the Splitscale design system. It is built for screens where people review, compare, and act on many records at once: operations consoles, analyst workbenches, and ERP back offices.

- **Compact by default.** Controls are 28 px tall and table rows are 28 px. Comfortable density is one attribute away.
- **One token source.** Every color, size, radius, and z-index comes from `--frte-*` CSS variables. Components never use raw palette values.
- **Accessible behavior.** Focus management, keyboard navigation, and overlays come from [Base UI](https://base-ui.com).
- **Two ways to adopt.** Import versioned packages from npm, or copy the source into your app with the shadcn CLI.

## Status

Ferrite is **experimental** (version `0.1.0`). APIs can change between minor versions. Components have been verified by type checks, builds, and the data grid test suite. Browser and screen-reader testing has not been completed.

## Requirements

| Requirement | Version |
| --- | --- |
| React and React DOM | 18.3 or 19 |
| Tailwind CSS | 4.1 or later |
| Browsers | Versions that support `color-mix()` and CSS `@layer` |

To work on this repository, you need [Bun](https://bun.sh) 1.3 or later.

## Packages

| Package | Contents |
| --- | --- |
| [`@splitscale/ferrite`](packages/react) | Components, hooks, and the `cn` utility |
| [`@splitscale/ferrite-grid`](packages/grid) | `DataGrid`, a virtualized grid with per-cell updates, and `CanvasGrid` for very large streaming tables |
| [`@splitscale/ferrite-tokens`](packages/tokens) | `ferrite.css`: palette, semantic tokens, density, and dark mode |

## Installation

Ferrite is not yet published to npm. The commands below are the intended install path once the packages are released.

### Option 1: npm packages

1. Add the packages:

   ```bash
   bun add @splitscale/ferrite @splitscale/ferrite-grid @splitscale/ferrite-tokens
   ```

2. Import the styles after Tailwind in your global CSS file:

   ```css
   @import "tailwindcss";
   @import "@splitscale/ferrite/styles.css";
   @import "@splitscale/ferrite-grid/styles.css";
   ```

   Each `styles.css` imports the tokens and tells Tailwind to scan the package for class names.

### Option 2: shadcn registry

1. Add the Ferrite registry to your `components.json`. This step is optional; it lets you use short `@ferrite/...` names:

   ```json
   {
     "registries": {
       "@ferrite": "https://splitscale.github.io/ferrite/r/{name}.json"
     }
   }
   ```

2. Add components. The CLI also installs their hooks, helpers, and npm dependencies:

   ```bash
   bun x shadcn@latest add @ferrite/button @ferrite/data-grid
   ```

   Without step 1, use full URLs instead: `bun x shadcn@latest add https://splitscale.github.io/ferrite/r/button.json`.

3. Import `styles/ferrite.css` in your global CSS file, after `@import "tailwindcss";`.

## Usage

```tsx
import { Button, Badge } from "@splitscale/ferrite";
import { CheckCircle2 } from "lucide-react";

export function DeployRow() {
  return (
    <div className="flex items-center gap-[var(--frte-gap)]">
      <Badge intent="success">
        <CheckCircle2 />
        Healthy
      </Badge>
      <Button intent="primary">Deploy</Button>
      <Button variant="ghost">Cancel</Button>
    </div>
  );
}
```

Two props set every component's appearance:

- `variant` sets the weight: `default`, `outline`, `ghost`, or `link`.
- `intent` sets the meaning: `none`, `primary`, `success`, `warning`, or `danger`.

To check your setup, render a `<Button intent="primary">`. It shows a filled blue button that darkens one step on hover and two steps when pressed.

## Components

Ferrite uses shadcn names and compound parts, for example `DialogContent` and `DropdownMenuItem`. Every part has a `data-slot` attribute for styling hooks.

| Group | Components |
| --- | --- |
| Forms | Button, ButtonGroup, Input, InputGroup, Label, Field, Textarea, NumberField, Checkbox, RadioGroup, Switch, Slider, Toggle, ToggleGroup, NativeSelect, Editable, TagsInput |
| Display | Badge, Card, Item, Collapsible, Alert, Separator, Empty, Progress, Spinner, Skeleton, Table, Breadcrumb, OverflowTags, Tree, Navbar, Tabs, Kbd |
| Overlays | Dialog, Sheet, AlertDialog, Popover, Tooltip, DropdownMenu, ContextMenu, Toast, Hotkeys, PanelStack |
| Select and date | Select, Combobox, Command, Calendar, DatePicker, DateRangePicker, TimePicker, TimezoneSelect |
| Data | DataGrid |

## Data grid

`DataGrid` renders large remote datasets with a fixed row height and lazy page loading.

- Each cell subscribes to its own value, so a live update re-renders only the changed cell.
- Pages load around the viewport and unload when far away. Selected rows are kept.
- It supports frozen columns, column resizing, cell-range selection, copy as TSV, inline editing, and manual sorting.
- It follows the ARIA grid pattern with full keyboard navigation.

```tsx
import { DataGrid, createCellStore, type DataGridColumn } from "@splitscale/ferrite-grid";

type Machine = { name: string; outputKw: number };

const store = createCellStore<Machine>();

const columns: DataGridColumn<Machine>[] = [
  { id: "name", header: "Machine" },
  { id: "outputKw", header: "Output (kW)", align: "right" },
];

export function Machines() {
  return (
    <DataGrid
      totalCount={100_000}
      store={store}
      columns={columns}
      numFrozenColumns={1}
      fetchPage={(pageIndex, pageSize, signal) => fetchMachines({ pageIndex, pageSize, signal })}
    />
  );
}
```

`fetchMachines` is your data loader. It must return `{ id, ...fields }` rows for the requested page and stop when `signal` aborts.

## React Flow

Build node editors with [React Flow](https://reactflow.dev): a themed canvas, and composable parts for your own nodes, handles, and edges. Copy them into your app with the shadcn CLI and change them freely.

```bash
bun x shadcn@latest add https://splitscale.github.io/ferrite/r/flow-node.json
```

## Theming

Ferrite has its own cool palette in OKLCH: `ink`, `steel`, and `frost` neutrals plus five-step ramps for each intent. Interactive states move along the ramp: step 3 at rest, step 2 on hover, step 1 when pressed. Minimal controls use translucent layers.

- **Dark mode:** add the `dark` class to the root element.
- **Comfortable density:** add `data-density="comfortable"` to any container.

See [`packages/tokens/src/ferrite.css`](packages/tokens/src/ferrite.css) for every token.

## API documentation

The documentation site in [`apps/docs`](apps/docs) has a live preview, source, and install commands for every component. Run it locally:

```bash
bun install
bun run dev
```

Then open `http://localhost:3000/docs`.

## Development

| Command | Action |
| --- | --- |
| `bun run dev` | Builds the packages, then watches them and starts the docs site |
| `bun run build` | Builds all packages with tsdown |
| `bun run typecheck` | Type-checks all packages |
| `bun run test` | Runs the data grid tests with Vitest |
| `bun run registry` | Generates `registry.json` from the package source and builds the registry into `apps/docs/public/r`. The output is not committed |
| `bun run docs:build` | Builds the packages, the registry, and the docs site |

Project conventions are in [`.ts-practices.md`](.ts-practices.md).

## Support

Report bugs and request features in [GitHub Issues](https://github.com/splitscale/ferrite/issues).

## License

Ferrite is open source under the [Apache License 2.0](LICENSE). Copyright 2026 Splitscale.

Ferrite's design direction takes inspiration from [Blueprint](https://github.com/palantir/blueprint) (Apache 2.0). Ferrite does not copy Blueprint source files.
