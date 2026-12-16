# Ferrite: the Splitscale Design System

**Status:** Draft v0.3
**Name:** Ferrite. Publish under the Splitscale scope (`@splitscale/ferrite`). The bare npm name `ferrite` is already taken by an unrelated Node job scheduler, so do not rely on it. Token prefix is `--frte-` (short for Ferrite).
**Base:** Tailwind CSS defaults, with Splitscale overrides and additions
**Target:** Data-dense apps and dynamic workflows, web first

> How to read this doc: every value is tagged.
> - **[TW]** Tailwind default, unchanged.
> - **[FR]** Ferrite override or addition.
>
> Assumes Tailwind v4 (CSS-first `@theme` config). Confirm syntax against the Tailwind docs for the version you install.

---

## 1. Principles

1. **Density by default.** The default experience is compact. Comfortable is an opt-in mode, not the baseline.
2. **Task over data.** Screens are built around what a person does next (review, approve, assign), not around raw tables.
3. **One source of truth.** Tokens are defined once (CSS variables) and everything else (Tailwind classes, components, this doc) derives from them.
4. **Semantic over raw.** Components use semantic tokens (`surface`, `text-muted`, `intent-danger`), never raw palette values.
5. **Behavior is not our job.** Overlays, focus trapping, keyboard navigation, and comboboxes come from a headless library (Radix or Base UI). This doc covers look and feel only.
6. **Accessible by default.** Contrast, focus visibility, and keyboard reachability are requirements, not polish.

---

## 2. Token architecture

Three layers. Components may only reference layer 3.

| Layer | Purpose | Example |
|---|---|---|
| 1. Palette | Raw colors and scales | `--color-zinc-900`, `--color-blue-500` |
| 2. Semantic | Meaning, light and dark mapped | `--frte-surface`, `--frte-text`, `--frte-intent-primary` |
| 3. Component | Per-component decisions | `--frte-button-height`, `--frte-table-row-height` |

Naming: Ferrite tokens use the `--frte-` prefix. Tailwind tokens keep their own namespaces (`--color-*`, `--text-*`, `--radius-*`, etc.).

---

## 3. Color

### 3.1 Palette

| Role | Scale | Source |
|---|---|---|
| Neutral | Tailwind `zinc` | [TW] |
| Primary | Tailwind `blue` | [TW] |
| Success | Tailwind `green` | [TW] |
| Warning | Tailwind `amber` | [TW] |
| Danger | Tailwind `red` | [TW] |
| Info | Tailwind `sky` | [TW] |

We use Tailwind's scales as-is. Any custom brand color is added as `--color-brand-*` and recorded in the changelog.

### 3.2 Semantic tokens

Each token has a light and a dark value. Values reference Tailwind palette names. Steps are proposals.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--frte-surface` | white | zinc-950 | App background |
| `--frte-surface-raised` | zinc-50 | zinc-900 | Panels, cards |
| `--frte-surface-overlay` | white | zinc-900 | Popovers, dialogs |
| `--frte-surface-hover` | zinc-100 | zinc-800 | Row and item hover |
| `--frte-surface-selected` | blue-50 | blue-950 | Selected row or item |
| `--frte-border` | zinc-200 | zinc-800 | Default dividers |
| `--frte-border-strong` | zinc-300 | zinc-700 | Inputs, emphasized edges |
| `--frte-text` | zinc-900 | zinc-100 | Primary text |
| `--frte-text-muted` | zinc-600 | zinc-400 | Secondary text, labels |
| `--frte-text-disabled` | zinc-400 | zinc-600 | Disabled text |
| `--frte-intent-primary` | blue-600 | blue-500 | Primary actions |
| `--frte-intent-success` | green-600 | green-500 | Success states |
| `--frte-intent-warning` | amber-600 | amber-500 | Warning states |
| `--frte-intent-danger` | red-600 | red-500 | Destructive, errors |
| `--frte-focus-ring` | blue-500 | blue-400 | Focus outline |

### 3.3 State derivation

Interactive colors follow `rest → hover → active → disabled`.

- **Hover:** one Tailwind step darker in light mode, one step lighter in dark mode (e.g. blue-600 → blue-700 light, blue-500 → blue-400 dark).
- **Active:** two steps from rest, same direction.
- **Disabled:** 50% opacity on the rest color, plus `--frte-text-disabled` for text. Never remove the border.
- Alternative once browser support is acceptable: derive states with `color-mix()` or relative color syntax from a single base. Provide a static fallback for older browsers.

### 3.4 Contrast requirements

- Body text against its background: at least 4.5:1.
- Large text and UI boundaries (inputs, icons conveying meaning): at least 3:1.
- Never convey status by color alone. Pair color with an icon or label.

---

## 4. Typography

| Token          | Value                                                                 | Source |
| -------------- | --------------------------------------------------------------------- | ------ |
| `--font-sans`  | Roboto Flex, Roboto, Noto Sans, system UI, sans-serif                 | [FR]   |
| `--font-mono`  | JetBrains Mono, Tailwind default mono stack                           | [FR]   |
| Weights        | normal 400, medium 500, semibold 600, bold 700                        | [TW]   |
| Optical sizing | Automatic (`font-optical-sizing: auto`)                               | [FR]   |
| Width          | Default width (100); adjust only when a component has a measured need | [FR]   |

### 4.1 Font selection and rendering

**Roboto Flex is the primary interface font.** Use it for application UI, navigation, forms, tables, labels, and headings. Keep the default width and let optical sizing respond to the rendered text size. Do not compress the whole interface with a condensed width setting just to fit more content; solve density through layout first.

- Load the variable family with weights 400–700 and optical sizes 8–144. Use the official Google Fonts stylesheet or self-host the variable font.
- Use `Roboto`, then `Noto Sans`, then the system UI stack as fallbacks. This keeps the sans-serif character consistent if the web font fails to load or a glyph is missing.
- Use JetBrains Mono for code, technical identifiers, and values where character-by-character scanning matters. Keep tabular figures enabled for numeric columns.
- Avoid light 300 text in dense application UI. Use 400 for body text, 500 for controls and table headers, and 600–700 for emphasis.
- Validate the actual rendered interface at 85–100 PPI, including a 1080p desktop display. Check 11–16px text, punctuation, ascenders and descenders, and similar-looking characters at 100% browser zoom. PPI is a test condition, not a guarantee of legibility by itself.

Suggested web font setup:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Roboto+Flex:opsz,wght@8..144,100..1000&display=swap" rel="stylesheet">
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet">
```

Suggested CSS:

```css
:root {
  font-family: "Roboto Flex", Roboto, "Noto Sans", system-ui, sans-serif;
  font-optical-sizing: auto;
  font-weight: 400;
  font-synthesis: none;
}

code, kbd, samp, pre, .font-mono {
  font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, Consolas, monospace;
}

table, .tabular {
  font-variant-numeric: tabular-nums;
}
```

Roboto Flex is a variable font. Its weight and optical-size axes can be used without shipping separate files for each weight. Keep other axes at their defaults unless a measured UI test justifies a change.

### 4.2 Size scale

Tailwind's defaults assume a 16px body. Dense UIs run smaller, so Splitscale defines its own scale and uses it in place of `text-base`.

| Token | Size | Line height | Use |
|---|---|---|---|
| `--text-2xs` | 11px | 14px | Dense metadata, badges |
| `--text-body-sm` | 12px | 16px | Table cells in compact mode, captions |
| `--text-body` | 13px | 18px | Default body and controls |
| `--text-body-lg` | 14px | 20px | Comfortable mode body, descriptions |
| `--text-title` | 16px | 22px | Panel and section titles |
| `--text-heading` | 20px | 26px | Page headings |

Tailwind's own `text-xs` (12px), `text-sm` (14px), and `text-base` (16px) [TW] remain available but are discouraged inside app chrome. Use them for marketing or documentation pages.

### 4.3 Rules

- Numbers in tables use tabular figures (`font-variant-numeric: tabular-nums`).
- Identifiers, IDs, and code use JetBrains Mono.
- Do not go below 11px. Do not use light (300) weights on small text.
- Test small text at 100% zoom on ordinary desktop displays, not only on high-density laptop screens.

---

## 5. Spacing and density

### 5.1 Base unit

Tailwind's spacing unit is 0.25rem (4px) [TW]. Splitscale keeps it. All spacing is a multiple of 4px, and 2px is allowed only for borders and tight icon gaps.

### 5.2 Density modes

Density is switched by a data attribute on the app root: `data-density="compact"` (default) or `data-density="comfortable"`.

| Token | Compact (default) | Comfortable |
|---|---|---|
| `--frte-control-height-sm` | 24px | 28px |
| `--frte-control-height-md` | 28px | 32px |
| `--frte-control-height-lg` | 32px | 40px |
| `--frte-table-row-height` | 28px | 36px |
| `--frte-panel-padding` | 8px | 16px |
| `--frte-gap` | 8px | 12px |
| `--frte-body-size` | `--text-body` (13px) | `--text-body-lg` (14px) |

All values are [FR] proposals. Validate row and control heights with real users and a touch-target check before finalizing.

### 5.3 Touch targets

If the UI runs on touch devices, interactive targets need at least 44×44px of hit area. Compact controls can keep a small visual size with padding or a pseudo-element extending the hit area.

---

## 6. Shape and elevation

### 6.1 Radius

Tailwind v4 defaults include `sm` 0.25rem, `md` 0.375rem, `lg` 0.5rem, `xl` 0.75rem [TW]. Splitscale uses tighter values.

| Token | Value | Use |
|---|---|---|
| `--radius-xs` | 2px | Badges, tags |
| `--radius-sm` | 3px | Inputs, buttons |
| `--radius-md` | 4px | Cards, panels |
| `--radius-lg` | 6px | Dialogs, popovers |

### 6.2 Borders

- Default width 1px. Use borders for structure and shadows for elevation.
- In dense layouts prefer borders and background steps over shadows to separate panels.

### 6.3 Elevation

| Level | Use | Treatment |
|---|---|---|
| 0 | Page, panels | No shadow, 1px border |
| 1 | Dropdowns, tooltips | Small shadow plus border |
| 2 | Popovers, menus | Medium shadow plus border |
| 3 | Dialogs, drawers | Large shadow, backdrop |

Shadow values: use Tailwind's `shadow-sm`, `shadow-md`, `shadow-lg` [TW] as the starting point. In dark mode, rely on a lighter surface color and a border rather than heavier shadows.

### 6.4 Z-index

[FR] A fixed scale prevents stacking wars.

| Token | Value | Use |
|---|---|---|
| `--frte-z-sticky` | 10 | Sticky headers, frozen columns |
| `--frte-z-dropdown` | 100 | Menus, selects |
| `--frte-z-overlay` | 200 | Backdrops |
| `--frte-z-modal` | 300 | Dialogs, drawers |
| `--frte-z-popover` | 400 | Popovers opened from modals |
| `--frte-z-toast` | 500 | Toasts |

Overlays render in a portal at the document root.

---

## 7. Interaction and motion

- **Focus:** 2px outline using `--frte-focus-ring`, 1px offset. Never remove the outline without replacing it. Use `:focus-visible` so mouse clicks do not show rings.
- **Transitions:** 100–150ms for hover and focus, 150–200ms for overlays. Tailwind's default easing `cubic-bezier(0.4, 0, 0.2, 1)` [TW].
- **Reduced motion:** respect `prefers-reduced-motion`. Replace movement with opacity changes or no animation.
- **Loading:** show skeletons for layouts, spinners only for short actions. Disable the triggering control during submission.

---

## 8. Component rules

These cover appearance only. Behavior comes from the headless library.

### 8.1 Buttons

- Heights from `--frte-control-height-*`. Horizontal padding 8px (sm), 12px (md), 16px (lg).
- Variants: primary (filled intent), secondary (border), ghost (no border), danger.
- One primary button per view area. Destructive actions need confirmation.

### 8.2 Inputs

- Same height tokens as buttons so they align in rows.
- Border `--frte-border-strong`, radius `--radius-sm`. Error state: danger border plus message text, not color alone.
- Labels above inputs by default. Inline labels only for filters and toolbars.

### 8.3 Tables and grids

- Row height `--frte-table-row-height`. Header row same height, `--frte-surface-raised` background, medium weight.
- Hover and selection use `--frte-surface-hover` and `--frte-surface-selected`.
- Right-align numbers, left-align text, use tabular figures.
- Sticky header and first column use `--frte-z-sticky` and a solid background.
- Always provide empty, loading, and error states.

### 8.4 Panels and layout

- Panels use `--frte-surface-raised`, 1px border, `--radius-md`, padding `--frte-panel-padding`.
- Resizable multi-pane workspaces use a visible 1px divider with a larger invisible drag target.

### 8.5 Overlays

- Dialogs: max width 480px (small), 640px (medium), 960px (large).
- Popovers and menus: 1px border, elevation 2, max height with internal scroll.
- Toasts: bottom right, auto-dismiss only for non-critical messages.

### 8.6 Status and feedback

- Intent colors are used for status badges, banners, and inline messages.
- Always include an icon or text label in addition to color.

---

## 9. Dark mode

- Class-based: add `.dark` on the app root. In Tailwind v4 this is configured with a custom variant, for example `@custom-variant dark (&:where(.dark, .dark *));`.
- Only semantic tokens change between modes. Components never branch on mode.
- Dark surfaces are lifted with lighter background steps, not shadows.
- Re-check contrast for every intent color in dark mode. Saturated colors often need a lighter step.

---

## 10. Responsive behavior

Tailwind breakpoints: sm 640px, md 768px, lg 1024px, xl 1280px, 2xl 1536px [TW].

- Splitscale is desktop-first for dense views. Below `md`, switch to a single-pane task flow instead of shrinking tables.
- Wide content (tables, code, diagrams) scrolls inside its own container. The page body never scrolls sideways.

---

## 11. Accessibility checklist

- [ ] Everything reachable and operable by keyboard
- [ ] Visible focus on every interactive element
- [ ] Contrast meets section 3.4 in both themes
- [ ] Status never conveyed by color alone
- [ ] Form fields have labels and associated error text
- [ ] Overlays trap focus and restore it on close (provided by the headless library)
- [ ] Respects `prefers-reduced-motion` and `prefers-color-scheme`

---

## 12. Implementation

### 12.1 Tailwind v4 theme (starter)

```css
@import "tailwindcss";

@custom-variant dark (&:where(.dark, .dark *));

@theme {
  /* Typography [SS] */
  --font-sans: "Roboto Flex", Roboto, "Noto Sans", system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Consolas, monospace;
  --text-2xs: 11px;
  --text-2xs--line-height: 14px;
  --text-body-sm: 12px;
  --text-body-sm--line-height: 16px;
  --text-body: 13px;
  --text-body--line-height: 18px;
  --text-body-lg: 14px;
  --text-body-lg--line-height: 20px;
  --text-title: 16px;
  --text-title--line-height: 22px;
  --text-heading: 20px;
  --text-heading--line-height: 26px;

  /* Radius [SS] */
  --radius-xs: 2px;
  --radius-sm: 3px;
  --radius-md: 4px;
  --radius-lg: 6px;
}

:root {
  /* Semantic tokens, light [SS] */
  --frte-surface: #ffffff;
  --frte-surface-raised: var(--color-zinc-50);
  --frte-surface-overlay: #ffffff;
  --frte-surface-hover: var(--color-zinc-100);
  --frte-surface-selected: var(--color-blue-50);
  --frte-border: var(--color-zinc-200);
  --frte-border-strong: var(--color-zinc-300);
  --frte-text: var(--color-zinc-900);
  --frte-text-muted: var(--color-zinc-600);
  --frte-text-disabled: var(--color-zinc-400);
  --frte-intent-primary: var(--color-blue-600);
  --frte-intent-success: var(--color-green-600);
  --frte-intent-warning: var(--color-amber-600);
  --frte-intent-danger: var(--color-red-600);
  --frte-focus-ring: var(--color-blue-500);

  /* Density, compact default [SS] */
  --frte-control-height-sm: 24px;
  --frte-control-height-md: 28px;
  --frte-control-height-lg: 32px;
  --frte-table-row-height: 28px;
  --frte-panel-padding: 8px;
  --frte-gap: 8px;

  /* Z-index [SS] */
  --frte-z-sticky: 10;
  --frte-z-dropdown: 100;
  --frte-z-overlay: 200;
  --frte-z-modal: 300;
  --frte-z-popover: 400;
  --frte-z-toast: 500;
}

.dark {
  --frte-surface: var(--color-zinc-950);
  --frte-surface-raised: var(--color-zinc-900);
  --frte-surface-overlay: var(--color-zinc-900);
  --frte-surface-hover: var(--color-zinc-800);
  --frte-surface-selected: var(--color-blue-950);
  --frte-border: var(--color-zinc-800);
  --frte-border-strong: var(--color-zinc-700);
  --frte-text: var(--color-zinc-100);
  --frte-text-muted: var(--color-zinc-400);
  --frte-text-disabled: var(--color-zinc-600);
  --frte-intent-primary: var(--color-blue-500);
  --frte-intent-success: var(--color-green-500);
  --frte-intent-warning: var(--color-amber-500);
  --frte-intent-danger: var(--color-red-500);
  --frte-focus-ring: var(--color-blue-400);
}

[data-density="comfortable"] {
  --frte-control-height-sm: 28px;
  --frte-control-height-md: 32px;
  --frte-control-height-lg: 40px;
  --frte-table-row-height: 36px;
  --frte-panel-padding: 16px;
  --frte-gap: 12px;
}
```

### 12.2 Recommended building blocks

| Need | Choice | Notes |
|---|---|---|
| Accessible behavior | Radix UI or Base UI (headless) | Styled with the tokens above |
| Data grid | AG Grid or TanStack Table with virtualization | Theme with `--frte-*` tokens |
| Workflow canvas | React Flow | Builder side, not end-user default |
| Multi-pane workspace | react-mosaic or similar | Style dividers with `--frte-border` |

These are suggestions, not decisions. Record the final picks in the changelog.

---

## 13. Governance

- **Source of truth:** the CSS token file. Token tables in this doc should eventually be generated from it, so the two cannot drift.
- **Changing a token:** update the CSS, update this doc, add a changelog entry with the reason.
- **Adding a token:** it needs a semantic name, a light and dark value, and a stated use. If it is used by only one component, make it a component token (layer 3).
- **Deprecating:** keep the old token as an alias for one release, then remove.

---

## 14. Attribution and inspiration

The token architecture (palette, semantic, component layers; state naming; dark mode as overrides) takes inspiration from Blueprint's design token system. Blueprint is licensed under Apache 2.0.

- This doc defines its own values and does not copy Blueprint files.
- If any Blueprint source (token JSON, Sass, docs text) is later copied into this repository, keep the Apache 2.0 license and notices, and mark changed files.
- Do not use Blueprint or Palantir names or marks to describe or brand Splitscale.

Tailwind CSS defaults referenced here are covered by Tailwind's own license (MIT).

---

## 15. Open questions

1. Brand color: use Tailwind `blue` as-is or define `--color-brand-*`?
	1. baby blue
2. Is touch or mobile in scope for v1? (affects section 5.3)
	1. yes, even on react flow
3. Final headless library choice (Radix vs Base UI)
	1. base
4. Final grid library and licensing check (AG Grid has paid tiers)
	1. maybe we find or mix and match an opensource grid with similar capability with AG grid
5. Decide whether Roboto Flex is loaded from Google Fonts or self-hosted for production.
	1. Robot flex as default

---

## 16. Changelog

| Version | Date | Change |
|---|---|---|
| 0.1 | 2026-12-16 | Initial draft. All [SS] values are proposals. |
| 0.2 | 2026-12-16 | Named the system Ferrite. Package name `@splitscale/ferrite`. |
| 0.3 | 2026-12-16 | Renamed token prefix from `--ss-` to `--frte-` (all tokens, including the CSS starter). Breaking change for any code written against v0.1 or v0.2. |
| 0.4 | 2026-12-16 | Selected Roboto Flex as the primary UI font and JetBrains Mono for code and technical identifiers. Added variable-font loading guidance and small-text QA for 85–100 PPI displays. |
