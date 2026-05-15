# feature.pageOverview.md
> Master layout document. Defines how all layers compose together.
> All components must fit within this structure without exception.

---

## Concept

The site is a simulated personal operating system desktop.
Visitors interact with it as they would a real OS — opening windows,
browsing a dock, using a menubar. The "desktop" IS the portfolio.

No traditional page scrolling at the root level.
Content lives inside windows. Windows open from the appTray.

---

## Full Desktop ASCII Layout

```
┌──────────────────────────────────────────────────────────────────────┐
│  PAGEBAR (z:500)                                              36px h  │
│  [EL] Eric Lackore  Files  Skills  Projects    [⌕] [ERIC●] [date]   │
├──────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  DESKTOP SURFACE (z:1)                                               │
│  background: --wallpaper                                             │
│                                                                       │
│  ┌──────────┐  ┌──────────┐                                          │
│  │  WIDGET  │  │  WIDGET  │   (z:10)                                 │
│  │  weather │  │ calendar │                                          │
│  └──────────┘  └──────────┘                                          │
│                                                                       │
│          ┌─────────────────────────────────────┐                     │
│          │  WINDOW  (z:100+)                   │                     │
│          │  [icon] Title              [─][□][✕]│                     │
│          │  [search row              ] [filter]│                     │
│          ├──────────┬──────────────────────────┤                     │
│          │ SIDEBAR  │  CONTENT                 │                     │
│          │ nav      │  cards, metrics, detail  │                     │
│          │ items    │                          │                     │
│          │          │                          │                     │
│          │ [ERIC ●] │                          │                     │
│          └──────────┴──────────────────────────┘                     │
│                                                                       │
│                                                                       │
│                                                                       │
│              ·  ·  ·  [icon] ·  ·  ·                                 │
│           APPTRAY floating arc (z:900)                               │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘
```

---

## Layer Stack (visual order, bottom to top)

```
Layer 1  — SURFACE        z:1      Wallpaper gradient, never interactive
Layer 2  — WIDGETS        z:10     Weather, calendar, passive display
Layer 3  — WINDOWS        z:100+   Draggable, focusable, scrollable inside
Layer 4  — PAGEBAR        z:500    Always on top of windows, never obscured
Layer 5  — ERIC PANEL     z:600    Slides in from right, over windows
Layer 6  — SEARCH         z:700    Full overlay palette, over everything below
Layer 7  — TOOLTIPS       z:800    Dock labels, hover hints
Layer 8  — APPTRAY        z:900    Arc dock, floats above ALL content
Layer 9  — MODALS         z:1000   Reserved for critical alerts (v2+)
```

---

## Viewport Rules

```
Min supported width:   1024px (desktop only in v1)
Min supported height:  680px
Max content width:     none — full viewport always
Overflow:              hidden on root (no page scroll)
Root bg:               --color-surface-base (#06080f)
```

---

## Desktop Surface

```
Position:   absolute, inset: 0
Z-index:    1
Background: --wallpaper (multi-layer radial gradients)
Pointer:    passes clicks through to children
            (desktop surface itself is not interactive)

Safe zones:
  Top:      36px (reserved for pageBar)
  Bottom:   ~100px (reserved for appTray arc)
  Left/Right: no fixed reservation, windows can go edge to edge
```

---

## Widget Zone

```
Position:   absolute, anchored top-left of desktop surface
Default placement:
  weather:  top: 52px, left: 18px, width: 150px
  calendar: top: 52px, left: 182px, width: 152px

Rules:
  - Widgets never overlap pageBar
  - Widgets sit below any open window (z:10 vs z:100+)
  - Future widgets follow same top-left anchoring pattern
  - No widget interaction in v1 (display only)
```

---

## Window Zone

```
Position:   absolute, freely draggable within safe bounds
Default spawn position: center of available desktop area
                        (offset slightly per window to avoid stacking)

Drag bounds:
  y-min:  36px (below pageBar)
  y-max:  viewport height - 100px (above appTray)
  x-min:  0
  x-max:  viewport width - window width

Default window size:
  width:  560px (project windows)
  height: 480px
  (resizable in v2)

Multiple windows:
  Each spawns offset by 20px from previous
  Focus order managed by z-index increment
  Max practical open windows: ~4 (no hard limit in v1)
```

---

## AppTray Zone

```
Position:   absolute, bottom: 18px, centered horizontally
Width:      spans approximately 33% left to 33% right (viewport center)
Height:     auto — determined by tallest arc slot (~80px)
Z-index:    900 — above everything except modals

Arc composition:
  7 visible icon slots at all times
  Center slot: largest, lowest position
  Edge slots:  smallest, highest position (bowl curve)
  Scroll: left/right arrows or keyboard arrows
```

---

## ERIC Panel Zone (future)

```
Position:   fixed right: 0, top: 36px, bottom: 0
Width:      360px
Z-index:    600
Animation:  slides in from right (translateX 100% → 0)
Backdrop:   subtle darkening of desktop behind panel
```

---

## Search Palette Zone (future)

```
Position:   fixed, centered horizontally, top: ~120px
Width:      580px
Z-index:    700
Animation:  scale(0.96) → scale(1), opacity 0 → 1, 180ms
Backdrop:   rgba(0,0,0,0.45) full screen overlay behind palette
```

---

## Responsive Strategy

```
v1 (current scope):
  Desktop only — min 1024px wide
  No mobile, no tablet

v2 (future):
  Mobile = completely separate experience
  Not a responsive adaptation — different site entirely
  Triggered by: user agent OR viewport width < 768px
```

---

## Global CSS Reset Requirements

```css
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

html, body {
  width: 100%; height: 100%;
  overflow: hidden;         /* no page scroll */
  background: var(--color-surface-base);
  font-family: var(--font-primary);
  -webkit-font-smoothing: antialiased;
}

#desktop {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}
```

---

## Component File Map

```
feature.system.tokens.md         → design tokens (this is the source of truth)
feature.system.interactions.md   → shared behaviors
feature.pageOverview.md           → THIS FILE — master composition
feature.pageBar.md                → top menubar
feature.widget.md                 → desktop widgets
feature.window.md                 → window system overview
feature.window.header.md          → window header + controls
feature.window.searchbar.md       → window search row
feature.window.sidebar.md         → window left nav
feature.window.content.md         → window main content area
feature.appTray.md                → arc dock
```
