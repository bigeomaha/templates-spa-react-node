# feature.window.searchbar.md
> Search row inside each window. Sits between header and body.
> Scoped to the current window's content only.
> Acts as a visual bridge between the dark header and lighter content area.

---

## ASCII Layout

```
┌──────────────────────────────────────────────────────────────────┐  34px
│ 13px                                                      13px  │
│ ┌───────────────────────────────────────────────┐  ┌─────────┐ │
│ │ [⌕]  Search this project...            [⌘F]  │  │ Filter  │ │
│ └───────────────────────────────────────────────┘  └─────────┘ │
└──────────────────────────────────────────────────────────────────┘

[⌕] = search icon, left-aligned inside input
[⌘F] = keyboard shortcut hint, right-aligned inside input
Filter = secondary action button, right of input
```

---

## Dimensions

```
Height:     34px (fixed)
Padding:    7px 13px
Background: #111425  (--color-surface-searchrow)
Border-bottom: 1px solid rgba(255,255,255,0.05)
```

> Background sits between header (#0e1120) and content (#161b2a).
> This intentional mid-tone creates a clear 3-layer depth hierarchy.

---

## Sub-components

### 1. Search Input

```
Container (.win-search-inner):
  flex:           1
  background:     rgba(255,255,255,0.040)
  border:         1px solid rgba(255,255,255,0.07)  (--color-border-input)
  border-radius:  7px  (--radius-md)
  display:        flex, align-items: center, gap: 7px
  padding:        6px 11px
  transition:     border-color 150ms, background 150ms

  Hover:
    background:   rgba(255,255,255,0.065)
    border-color: rgba(255,255,255,0.13)  (--color-border-input-hover)

  Focus (v2 — when actually interactive):
    border-color: var(--accent-color-of-window) at 40% opacity
    background:   rgba(255,255,255,0.075)
    outline:      none

Search icon (left):
  icon:       ti-search
  font-size:  13px
  color:      rgba(255,255,255,0.22)
  flex-shrink: 0

Placeholder text:
  font-size:  12px
  color:      rgba(255,255,255,0.20)
  flex:       1

Keyboard hint (right):
  text:       "⌘F"
  font-size:  9px
  color:      rgba(255,255,255,0.16)
  background: rgba(255,255,255,0.05)
  border:     1px solid rgba(255,255,255,0.09)
  border-radius: 3px  (--radius-sm)
  padding:    1px 5px
  flex-shrink: 0
```

### 2. Filter Button

```
Container (.win-search-filter):
  display:        flex, align-items: center, gap: 5px
  padding:        5px 10px
  border-radius:  7px  (--radius-md)
  background:     rgba(255,255,255,0.040)
  border:         1px solid rgba(255,255,255,0.07)
  cursor:         pointer
  transition:     all 150ms ease
  flex-shrink:    0

  Hover:
    background: rgba(255,255,255,0.08)
    color:      rgba(255,255,255,0.65)

Icon:
  ti-adjustments-horizontal
  font-size: 13px
  color:     rgba(255,255,255,0.28)

Label:
  text:       "Filter"
  font-size:  12px
  color:      rgba(255,255,255,0.28)

  On click (v2): opens filter dropdown or panel
                 filter state shown as accent-colored dot on button
```

---

## UX Notes

```
v1 behavior:
  - Search input is VISUAL ONLY — not functional in v1
  - Clicking input highlights border (focus ring) but no results
  - This is intentional — establishes the pattern for v2 implementation
  - Filter button has same placeholder behavior

v2 behavior:
  - Input filters visible content in the window's content area in real time
  - Results highlight matched terms
  - Empty state shows "No results for '[query]'"
  - Filter button opens a panel with category/date/tag filters
  - ⌘F keyboard shortcut focuses this input from anywhere in the window

Scope:
  - Search is ALWAYS scoped to the current window's content
  - It is NOT a global site search (that lives in pageBar)
  - Placeholder text confirms scope: "Search this project..."
                                     "Search your skills..."
                                     "Search timeline..."
  - Text changes per window type
```

---

## Placeholder Text by Window Type

```
Projects window:    "Search projects..."
Single project:     "Search this project..."
Skills Monitor:     "Search skills and technologies..."
Career Timeline:    "Search timeline..."
Screenshots:        "Search screenshots..."
Résumés & Docs:     "Search documents..."
About Eric:         "Search..."
Contact:            (no search row — contact window has no search)
```

---

## Accessibility

```
Input:
  role:        "searchbox"
  aria-label:  "Search [window content type]"
  aria-placeholder: same as visible placeholder

Filter button:
  aria-label:  "Filter results"
  aria-expanded: "false" (updates when panel opens in v2)

Keyboard:
  Tab into input from header → standard focus
  ⌘F anywhere in window → jumps focus to this input
  Escape → clears input, removes focus
```
