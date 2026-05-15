# feature.appTray.md
> Arc dock. Floating, uncontained, always on top.
> No background, no pill, no container shape.
> Pure glowing icons in a bowl-curve arc.

---

## Role

- Primary navigation launcher for the entire OS experience
- Opens all windows and panels
- Always visible — nothing can cover it (z:900)
- Communicates which apps are currently open via indicator dots
- Scrollable to support more apps than visible slots

---

## ASCII Layout — Bowl Arc

```
                     ← desktop surface →


  [·]  [··]  [···]  [ICON]  [···]  [··]  [·]    ← icons, smallest at edges
   ↑     ↑     ↑      ↑       ↑      ↑    ↑
  38px  22px  8px    0px     8px   22px  38px   ← margin-top (pushes into bowl)
  13px  20px  28px   58px   28px   20px  13px   ← font-size (larger = center)
  0.38  0.62  0.85   1.00   0.85   0.62  0.38   ← opacity

                    [Projects]                   ← floating label above center
                       ●                         ← open indicator dot

         [‹]                         [›]         ← scroll arrows (subtle)

                    bottom: 18px
```

---

## Dimensions and Position

```
Position:     absolute
Bottom:       18px
Left/Right:   auto (centered horizontally)
Width:        spans ~33% left to 33% right of viewport
              (icon slots + padding fill this naturally)
Height:       auto (~90px at tallest, center icon + label)
Z-index:      900
```

---

## Visual Style

```
NO container background
NO border
NO pill or rounded rect
NO backdrop blur

Icons float directly on the wallpaper.
The only visual "container" is the wallpaper gradient glow
that naturally pools at the bottom of the desktop.
```

---

## Arc Slot System

```
7 slots always visible: positions -3, -2, -1, 0, +1, +2, +3
Center (0) is always the "selected" / focused app.

Slot sizing (distance from center):

dist  font-size  margin-top  opacity  padding-x  glow
────  ─────────  ──────────  ───────  ─────────  ────────────────────────────
  0     58px       42px       1.00     26px      double: 0 0 10px + 0 0 28px
  1     34px       22px       0.85     20px      single: 0 0 8px
  2     20px        8px       0.62     14px      faint:  0 0 5px
  3     13px        0px       0.38     10px      bare:   0 0 3px

margin-top creates the bowl:
  dist-3 has 0 margin-top → sits at the TOP of the arc (natural position)
  dist-0 has 42px margin-top → pushed DOWN into the bowl center

All slots use align-items: flex-end so the bottom baseline is shared.
The margin-top differential creates the curve visually.
```

---

## Icon Design

```
Each icon is:
  A Tabler outline icon (placeholder in v1)
  Colored with its category accent color (--accent-*)
  Filter: drop-shadow using its own color

NO background shape
NO border
NO bounding circle or square
The icon glyph IS the entire visual element

Color = identity:
  Each dock app has ONE assigned color from the accent palette
  Color is consistent — same color in dock, same color in window accent
  Color never changes based on state (open/closed)
```

---

## Glow System

```
Applied via CSS filter: drop-shadow()

Center (dist-0):
  filter: drop-shadow(0 0 10px var(--ic))
          drop-shadow(0 0 28px var(--ic));
  Double glow = bloom effect, dominant presence

dist-1:
  filter: drop-shadow(0 0 8px var(--ic));

dist-2:
  filter: drop-shadow(0 0 5px var(--ic));

dist-3:
  filter: drop-shadow(0 0 3px var(--ic));
  Barely glowing — recedes into background

var(--ic) = the icon's assigned color variable, set inline on each slot
```

---

## Open Indicator Dot

```
Small dot below center icon only.
Indicates the center app currently has an open window.

.icon-dot:
  width/height:   4px × 4px
  border-radius:  50%
  background:     var(--ic)  (matches icon color)
  opacity:        0.65
  margin-top:     7px

Shown:    when app has an open window AND is in center position
Hidden:   when app has no open window
          OR when app is not in center position (dots only show on center)
```

---

## Label System

```
Floating label appears ABOVE the center icon.

.dock-label:
  font-size:    12px
  font-weight:  500
  color:        rgba(255,255,255,0.70)
  background:   rgba(0,0,0,0.50)
  border:       1px solid rgba(255,255,255,0.09)
  border-radius: 7px
  padding:      3px 13px
  position:     above arc zone, centered
  pointer-events: none

Default text: center app's label
On hover:     updates to hovered app's label
On mouseleave: reverts to center app's label
Transition:   opacity 180ms ease (fade on change)
```

---

## Scroll Controls

```
Two minimal arrow buttons flank the icon cluster.

.scroll-btn:
  width/height:   24px × 24px
  border-radius:  50%
  background:     rgba(255,255,255,0.04)
  border:         1px solid rgba(255,255,255,0.08)
  color:          rgba(255,255,255,0.28)
  font-size:      13px
  cursor:         pointer
  transition:     all 150ms ease

  Hover:
    background: rgba(255,255,255,0.10)
    color:      rgba(255,255,255,0.75)

Position:
  Left arrow:  absolute left, vertically centered to center icon
  Right arrow: absolute right, vertically centered to center icon

These buttons are intentionally subtle — not the primary interaction.
Primary: clicking non-center icons to scroll them to center.
Secondary: keyboard arrow keys (see interactions doc).
```

---

## Interaction Flow

```
1. Page loads → dock renders with index 0 as center
2. Dock label shows center app name
3. User hovers any icon → label updates to that icon's name
4. User clicks non-center icon → that icon becomes center (re-renders)
5. User clicks center icon → opens that app's window
6. Arrow keys or scroll buttons → increment/decrement center index
7. Index wraps: 0 → n-1 (circular scroll)
8. Window opens → dot appears below center icon
9. Window closes → dot disappears
```

---

## App Registry

```
Each app in the dock is defined as:
{
  label:   string        display name
  icon:    string        Tabler icon class (ti-*)
  color:   string        CSS color value (rgba)
  dot:     boolean       show open indicator when window is open
  winId:   string|null   ID of associated window element
  accentSet: string      which window accent gradient to use
}

Default app order:
  index 0: Projects        ti-folders          rgba(80,150,255,0.95)
  index 1: Ask ERIC        ti-sparkles         rgba(160,90,255,0.95)
  index 2: Skills Monitor  ti-activity         rgba(230,80,70,0.95)
  index 3: Career Timeline ti-timeline         rgba(215,80,160,0.95)
  index 4: Contact Me      ti-send             rgba(50,210,170,0.95)
  index 5: Screenshots     ti-photo            rgba(230,160,40,0.95)
  index 6: Résumés & Docs  ti-file-certificate rgba(60,200,110,0.95)
  index 7: About Eric      ti-user-circle      rgba(140,170,200,0.95)

Total: 8 apps. 7 visible at once. 1 slot always hidden at each end.
```

---

## Hover Animation

```
Any icon (on hover):
  transform: translateY(-10px)
  transition: 200ms cubic-bezier(0.34, 1.4, 0.64, 1)  (--ease-spring)

On mouse leave:
  transform: translateY(0)
  transition: same

The spring easing gives a slight overshoot — feels physical and alive.
Center icon has the most dramatic response since it's already the largest.
```

---

## Z-Index: 900

```
The appTray sits at z:900.
This means it renders ABOVE:
  ✓ All windows (100–399)
  ✓ pageBar (500)
  ✓ ERIC sidebar panel (600)
  ✓ Search palette (700)
  ✓ Tooltips (800)

Only modals (1000) can appear above the dock.
Modals are reserved for critical system alerts — not standard content.

This is intentional: the dock is always accessible.
Users should never feel "trapped" inside a window with no exit.
```

---

## Accessibility

```
Dock container:
  role:       "navigation"
  aria-label: "Application dock"

Each icon:
  role:       "button"
  aria-label: "[App label]" (e.g., "Projects", "Ask ERIC")
  tabindex:   0 when in visible slots
  tabindex:   -1 when scrolled out of view

Center icon:
  aria-pressed: "true" if its window is open

Scroll buttons:
  aria-label: "Scroll dock left" / "Scroll dock right"

Dock label:
  aria-live:  "polite"
  aria-atomic: "true"
  (screen readers announce label changes on hover/scroll)

Keyboard:
  Tab → focuses dock
  Arrow left/right → scrolls dock
  Enter/Space → activates center icon (opens window)
```

---

## Implementation Notes

```
- Render 7 icon slots always. Hidden slots use opacity to fade.
- Use margin-top (NOT margin-bottom) for the bowl arc.
  margin-top on dist-0 = 42px pushes it DOWN
  margin-top on dist-3 = 0px stays at natural height
  Flex align-items: flex-end provides the shared baseline.

- Re-render all 7 slots on center change (simple and clean in v1)
  v2: animate the transition between states (GSAP or Framer Motion)

- Icon font size + opacity are the primary affordances for depth.
  Do not add any background shape to "help" identify icons —
  the glow and label system are sufficient.

- Center index wraps circularly. Always.
  ((center + dir) % total + total) % total

- The dock has no fixed pixel width.
  Width is determined by the sum of icon slot widths + padding.
  This naturally centers around the viewport midpoint.
```
