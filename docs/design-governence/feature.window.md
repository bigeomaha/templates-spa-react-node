# feature.window.md
> Window system overview. Defines the container, accent system,
> z-index behavior, and how all sub-components compose together.
> See sub-component files for detailed specs.

---

## Role

- Primary content delivery surface for all portfolio content
- Each "app" from the appTray opens a window
- Windows are draggable, closable, and focusable
- Each window category has its own accent color identity

---

## Full Window ASCII Layout

```
┌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌┐  ← 2px accent top
│                                                    │  ← 2px accent left + right sides
│  HEADER  (feature.window.header.md)                │  ← darkest: #0e1120
│  [icon] Title                  [meta]  [─][□][✕]  │    44px tall
│                                                    │
│╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌│
│  SEARCH ROW  (feature.window.searchbar.md)         │  ← bridge: #111425
│  [⌕  Search this project...          ⌘F] [Filter] │    34px tall
│                                                    │
│╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌│
│             │                                      │
│  SIDEBAR    │   CONTENT                           │
│  (sidebar   │   (content.md)                      │
│   .md)      │                                     │
│             │   cards, metrics, detail rows        │
│  nav items  │                                     │
│             │                                     │
│  [ERIC ●]  │                                     │
│             │                                     │
└╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌┘
  ↑ accent left/right fades to transparent at bottom
```

---

## Dimensions

```
Default width:   560px
Default height:  480px
Min width:       380px
Min height:      320px
Border-radius:   14px  (--radius-2xl)
```

---

## Background Layers

```
Outer container:    #161b2a  (--color-surface-window)  — main content bg
Header:             #0e1120  (--color-surface-chrome)   — darkest layer
Search row:         #111425  (--color-surface-searchrow) — bridge
Sidebar:            #0e1120  (--color-surface-chrome)   — matches header
Content area:       #161b2a  (--color-surface-window)   — lightest, breathes
```

### Contrast Hierarchy (dark → light)
```
Header = Sidebar > Search row > Content area
```

---

## 3-Sided Accent Border System

Each window type has a unique accent color set.
The accent appears on TOP, LEFT, and RIGHT edges only.
Bottom has no accent — the color naturally fades out.

### Structure

```
Three absolutely-positioned pseudo-elements inside the window:

.win-accent-top   — 2px tall, full width, border-radius top only
.win-accent-left  — 2px wide, full height, fades to transparent at bottom
.win-accent-right — 2px wide, full height, fades to transparent at bottom
.win-border       — 1px solid rgba(255,255,255,0.07) full outline (inset)
```

### Accent Color Sets per Category

```
AI / Analytics (blue-purple-teal):
  top:   linear-gradient(90deg, transparent, rgba(70,130,255,0.85) 22%,
                                rgba(150,80,255,0.95) 52%,
                                rgba(60,195,170,0.70) 82%, transparent)
  left:  linear-gradient(180deg, rgba(70,130,255,0.70) 0%,
                                  rgba(150,80,255,0.30) 50%, transparent)
  right: linear-gradient(180deg, rgba(60,195,170,0.60) 0%,
                                  rgba(150,80,255,0.28) 50%, transparent)

SaaS Platforms (purple-magenta):
  top:   linear-gradient(90deg, transparent, rgba(160,60,220,0.80) 25%,
                                rgba(200,80,200,0.90) 55%,
                                rgba(120,40,180,0.70) 82%, transparent)
  left:  linear-gradient(180deg, rgba(160,60,220,0.70) 0%,
                                  rgba(160,60,220,0.25) 55%, transparent)
  right: linear-gradient(180deg, rgba(200,80,200,0.60) 0%,
                                  rgba(160,60,220,0.22) 55%, transparent)

Infrastructure (green):
  top:   linear-gradient(90deg, transparent, rgba(40,180,100,0.85) 25%,
                                rgba(40,220,160,0.80) 55%,
                                rgba(30,160,90,0.70) 82%, transparent)
  left:  linear-gradient(180deg, rgba(40,180,100,0.75) 0%,
                                  rgba(40,180,100,0.28) 55%, transparent)
  right: linear-gradient(180deg, rgba(40,180,100,0.65) 0%,
                                  rgba(40,180,100,0.22) 55%, transparent)

Telecom (amber):
  top:   linear-gradient(90deg, transparent, rgba(220,140,40,0.85) 25%,
                                rgba(200,100,40,0.80) 55%,
                                rgba(220,140,40,0.70) 82%, transparent)
  left:  linear-gradient(180deg, rgba(220,140,40,0.75) 0%,
                                  rgba(220,140,40,0.25) 55%, transparent)
  right: linear-gradient(180deg, rgba(200,100,40,0.65) 0%,
                                  rgba(220,140,40,0.22) 55%, transparent)

Operations / Other (pink):
  top:   linear-gradient(90deg, transparent, rgba(215,70,150,0.85) 25%,
                                rgba(180,60,180,0.80) 55%,
                                rgba(215,70,150,0.70) 82%, transparent)
  left/right: follow same pattern at 0.70/0.25 opacity
```

---

## Z-Index Behavior

```
Base z-index:     100
On click/drag:    z-index = ++zTop (global counter, starts at 100)
Reset condition:  if zTop > 399, reassign all open windows
                  sequential z-indexes from 100 upward
Active window:    always highest z in 100–399 range
```

---

## Window Types (maps to appTray apps)

```
App               Category      Accent set
─────────────────────────────────────────
Projects/Finder   AI            blue-purple-teal
Ask ERIC          AI            blue-purple-teal
Skills Monitor    Infra/Ops     green or red (TBD)
Career Timeline   Ops           pink
Contact Me        Contact       teal
Screenshots       Media         amber
Résumés & Docs    Docs          green
About Eric        About         steel/blue-grey
```

---

## Window Open / Close Animation

### Open
```
Initial state:  opacity: 0, transform: scale(0.94)
Final state:    opacity: 1, transform: scale(1)
Duration:       220ms
Easing:         --ease-out
Delay:          0ms

Accent borders: fade in separately
  Initial:      opacity: 0
  Final:        opacity: 1
  Duration:     200ms
  Delay:        180ms (after window appears)
```

### Close
```
Initial state:  opacity: 1, transform: scale(1)
Final state:    opacity: 0, transform: scale(0.96)
Duration:       160ms
Easing:         --ease-in
After:          set display: none OR remove from DOM
```

---

## Sub-Component Files

```
feature.window.header.md      → app icon, title, meta tags, control buttons
feature.window.searchbar.md   → search input row, filter button
feature.window.sidebar.md     → section labels, nav items, ERIC button
feature.window.content.md     → metric cards, detail rows, content patterns
```

---

## Implementation Notes

```
- Window is a flex column: header → searchbar → [sidebar + content]
- The sidebar + content row uses display: grid (fixed sidebar width, 1fr content)
- Sidebar width: 140px fixed
- All accent elements are position: absolute children of the window container
- Window container: position absolute, overflow hidden, border-radius 14px
- The win-border element sits at z:9, accents at z:10 (above border, below content)
- Drag handle is ONLY the header — not searchbar, not sidebar
```
