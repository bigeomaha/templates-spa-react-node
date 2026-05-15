# feature.window.content.md
> Main content area of each window. Lightest layer — breathes.
> Contains reusable content patterns: metric cards, detail rows,
> section labels, and future content types.

---

## ASCII Layout

```
┌──────────────────────────────────────────────┐
│ 16px padding all sides                       │
│                                              │
│  KEY METRICS                                 │  ← section label (9px caps)
│  ┌──────────┐ ┌──────────┐ ┌──────────┐     │
│  │ Elim.    │ │ 15 min   │ │ 2025     │     │  ← metric cards (3-up grid)
│  │ Bottlenck│ │ Refresh  │ │ Deployed │     │
│  └──────────┘ └──────────┘ └──────────┘     │
│                                              │
│  ARCHITECTURE HIGHLIGHTS                     │  ← section label
│  ┌────────────────────────────────────────┐  │
│  │ ● Stateless AI agent · Claude API      │  │  ← detail row
│  │   NL → semantic → parameterized SQL    │  │
│  └────────────────────────────────────────┘  │
│  ┌────────────────────────────────────────┐  │
│  │ ● QueryBlueprint safety layer          │  │  ← detail row
│  │   Read-only · no arbitrary SQL         │  │
│  └────────────────────────────────────────┘  │
│                                              │
└──────────────────────────────────────────────┘
```

---

## Dimensions

```
Background:   #161b2a  (--color-surface-window)
Padding:      16px 18px
Overflow-y:   auto (scrollable)
Flex:         1 (fills remaining width after sidebar)
```

> This is the LIGHTEST layer in the window stack.
> The contrast between sidebar (#0e1120) and content (#161b2a)
> creates the depth hierarchy that makes content readable.

---

## Reusable Content Patterns

### Pattern 1: Section Label

```
.cs-label:
  font-size:       9px
  letter-spacing:  0.16em  (--tracking-widest)
  text-transform:  uppercase
  color:           rgba(255,255,255,0.18)
  margin-bottom:   9px
  display:         block

Usage: precedes every logical content group
Always 14px margin-top before a new section label (except first)
```

### Pattern 2: Metric Cards (3-up grid)

```
.metric-row:
  display:               grid
  grid-template-columns: repeat(3, 1fr)
  gap:                   8px
  margin-bottom:         14px

.metric-card:
  background:     rgba(255,255,255,0.035)  (--color-surface-card)
  border:         1px solid rgba(255,255,255,0.065)
  border-radius:  9px
  padding:        12px 13px

  Hover:
    background: rgba(255,255,255,0.055)  (--color-surface-card-hover)
    transition: background 150ms ease

  .mc-value:
    font-size:   18px  (--text-2xl)
    font-weight: 500
    color:       var(--metric-color, rgba(180,210,240,0.85))
    line-height: 1
    margin-bottom: 4px
    display:     block

    Color variants (set per metric via inline var):
      Positive/achieved:  rgba(70,210,140,0.90)   green
      Informational:      rgba(110,170,255,0.90)   blue
      Notable/featured:   rgba(200,158,255,0.90)   purple
      Default:            rgba(180,210,240,0.85)   light blue-white
      Warning/cost:       rgba(230,160,50,0.90)    amber

  .mc-label:
    font-size:       10px
    color:           rgba(255,255,255,0.22)
    letter-spacing:  0.05em

Column variants:
  2-up: grid-template-columns: repeat(2, 1fr)
  4-up: grid-template-columns: repeat(4, 1fr)
  Use 3-up as default. Use 2-up for large text values.
```

### Pattern 3: Detail Row

```
┌────────────────────────────────────────────────────┐
│  ●  Title text here                                │
│     Supporting description on this line            │
└────────────────────────────────────────────────────┘

.detail-row:
  display:        flex
  align-items:    flex-start
  gap:            10px
  padding:        9px 12px
  background:     rgba(255,255,255,0.028)
  border:         1px solid rgba(255,255,255,0.055)
  border-radius:  8px
  margin-bottom:  6px
  transition:     background 150ms ease

  Hover:
    background: rgba(255,255,255,0.048)

.dr-dot:
  width/height:  6px × 6px
  border-radius: 50%
  background:    var(--dot-color)   ← set per item, matches accent
  flex-shrink:   0
  margin-top:    4px  (aligns dot with first line of text)

.dr-title:
  font-size:   12px
  font-weight: 500
  color:       rgba(190,210,232,0.82)
  margin-bottom: 2px

.dr-description:
  font-size:   11px
  color:       rgba(255,255,255,0.24)
  line-height: 1.45
```

### Pattern 4: Tag / Badge (inline)

```
Used inside detail rows or as standalone inline elements.

.inline-tag:
  display:         inline-block
  font-size:       9px
  padding:         2px 8px
  border-radius:   4px  (--radius-sm)
  letter-spacing:  0.06em
  font-weight:     500
  background:      var(--tag-bg)
  color:           var(--tag-color)
  border:          1px solid var(--tag-border)
  vertical-align:  middle
```

### Pattern 5: Content Divider

```
.content-divider:
  height:     1px
  background: rgba(255,255,255,0.05)
  margin:     14px 0
```

### Pattern 6: Empty State (future)

```
Centered vertically and horizontally in content area:
  Icon:    large (40px), muted color
  Heading: "Nothing here yet"
  Sub:     context-specific message
  CTA:     optional button
```

---

## Content Section Templates by Window Type

### Single Project — Overview

```
1. [Section] Key metrics          → 3-up metric-cards
2. [Section] Architecture         → 3–5 detail-rows
3. [Section] Business impact      → 2-up metric-cards + detail-rows
4. [Section] Tech stack           → tag cloud (v2)
```

### Skills Monitor — All Skills

```
1. [Section] Core expertise       → skill-bar rows (future pattern)
   Each row: [icon] [name] [bar fill] [years]
2. [Section] AI / ML systems      → detail-rows with tag badges
3. [Section] Infrastructure       → detail-rows
4. [Section] Leadership           → detail-rows
```

### Career Timeline

```
Vertical timeline pattern (v2):
  Year markers on left axis
  Event cards extending right
  Color-coded by category accent
```

### Screenshots

```
Photo grid pattern (v2):
  2 or 3 column masonry grid
  Click → lightbox overlay
```

---

## Scrolling Behavior

```
The content area is independently scrollable.
Header, search row, and sidebar do NOT scroll.
Scroll indicator: subtle right-side scrollbar (styled minimally)

Scrollbar style:
  width:      4px
  track:      transparent
  thumb:      rgba(255,255,255,0.10)
  thumb hover: rgba(255,255,255,0.20)
  border-radius: 2px
```

---

## Spacing Rules

```
Between section label and first item:  9px (margin-bottom on label)
Between detail rows:                   6px (margin-bottom on row)
Between metric grid and next section:  14px (margin-bottom on .metric-row)
Between sections:                      14px top margin on section label
Outer padding:                         16px 18px
```

---

## Accessibility

```
Content area:
  role:           "main" (one per page — use "region" if multiple windows)
  aria-label:     "[Window title] content"
  tabindex:       0 (so it can receive scroll focus via keyboard)

Section labels:
  role:           "heading"
  aria-level:     "3"

Detail rows:
  role:           "listitem" (parent: role="list")

Metric cards:
  aria-label:     "[value] [label]" (e.g., "15 min refresh rate")
```
