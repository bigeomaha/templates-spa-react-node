# feature.pageBar.md
> Top menubar. Always visible. Never obscured by windows, panels, or dock.
> Single component — no subcomponents.

---

## Role

- Global navigation and identity bar
- Site-wide access to Files, Skills, Projects (dropdown menus)
- Entry point for ERIC agent and global search
- Persistent clock / availability signal

---

## ASCII Layout

```
┌──────────────────────────────────────────────────────────────────────┐
│ 16px                                                           16px  │ 36px tall
│ ┌────────┐  [Files ▾] [Skills ▾] [Projects ▾]    [⌕] │ [●ERIC ●] │ [Mon May 11  3:52 PM] │
│ │EL│ Eric Lackore                                                    │
│ └────────┘                                                           │
└──────────────────────────────────────────────────────────────────────┘

Zones (left → right):
┌──────────────────────────────────────────────────────────────────────┐
│ [BRAND ZONE]  [NAV ZONE]              [RIGHT CLUSTER]               │
│                                       [search][sep][eric][sep][dt]  │
└──────────────────────────────────────────────────────────────────────┘
```

---

## Dimensions

```
Height:         36px (fixed, never changes)
Width:          100vw
Position:       absolute, top: 0, left: 0, right: 0
Z-index:        500
```

---

## Visual Style

```
Background:     rgba(6,8,16,0.88)   /* dark, not fully opaque */
Border-bottom:  1px solid rgba(255,255,255,0.06)
Backdrop-filter: blur(12px)          /* frosted glass effect */
```

> The slight transparency lets the wallpaper glow bleed through subtly.
> Do NOT make fully opaque — loses the depth relationship with desktop.

---

## Sub-components

### 1. Brand Mark

```
┌──────────────────────────────┐
│ [■ EL] Eric Lackore          │
└──────────────────────────────┘

Logo square:
  width/height:  22px
  border-radius: 6px
  background:    linear-gradient(135deg, #3a6ad4, #1a3aaa)
  content:       "EL" text, 11px, weight 700, white, letter-spacing -0.04em

Brand name:
  font-size:   13px
  font-weight: 600
  color:       rgba(255,255,255,0.85)
  margin-left: 8px

Group:
  display: flex, align-items: center
  margin-right: 20px
  cursor: pointer
  (clicking brand → returns to default desktop state, closes all panels)
```

### 2. Nav Items

```
Items:  Files | Skills | Projects
Each item:
  font-size:     13px
  color (rest):  rgba(255,255,255,0.45)
  color (hover): rgba(255,255,255,0.82)
  padding:       5px 12px
  border-radius: 6px
  bg (hover):    rgba(255,255,255,0.07)
  transition:    all 150ms ease
  cursor:        pointer
  gap:           1px between items

Each item contains:
  [icon 12px]  [label]  [chevron-down 10px, opacity 0.4]

Icon colors inherit from text color.
Chevron rotates 180deg when dropdown is open (v2).

Dropdown menus: not in v1 scope — items are clickable but open
                a relevant window instead of a dropdown.
```

### 3. Right Cluster

```
Layout (left → right):
  [Search button] [separator] [ERIC button] [separator] [datetime]

Separator:
  width:  1px
  height: 18px
  background: rgba(255,255,255,0.09)
  margin: 0 3px
```

#### 3a. Search Button

```
Shape:          icon-only button
Width/Height:   30px × 28px
Border-radius:  7px
Background:     rgba(255,255,255,0.05)
Border:         1px solid rgba(255,255,255,0.07)
Icon:           ti-search, 14px, color rgba(255,255,255,0.4)

Hover:
  background: rgba(255,255,255,0.10)
  icon color: rgba(255,255,255,0.80)
  transition: 150ms ease

On click: opens search command palette (z:700)
```

#### 3b. ERIC Button

```
┌─────────────────────────────┐
│ [●orb]  ERIC  [●live dot]  │
└─────────────────────────────┘

Container:
  display: flex, align-items: center, gap: 6px
  background:    rgba(80,50,180,0.18)
  border:        1px solid rgba(100,70,200,0.28)
  border-radius: 8px
  padding:       4px 10px 4px 7px
  cursor:        pointer

Hover:
  background: rgba(80,50,180,0.28)
  transition: all 150ms ease

Orb (left):
  width/height: 17px, border-radius: 50%
  background: linear-gradient(135deg, #7a5ad4, #3a2aaa)
  contains: ti-sparkles icon, 9px, white
  ring: position absolute, inset -2px, border-radius 50%
        border: 1.5px solid rgba(160,120,255,0.45)
        animation: orb-pulse 2400ms ease-in-out infinite

Label:
  text: "ERIC"
  font-size: 12px, font-weight: 500
  color: rgba(170,148,255,0.88)

Live dot (right):
  width/height: 5px, border-radius: 50%
  background: #5af07a
  animation: orb-pulse 2400ms ease-in-out infinite

On click: opens ERIC sidebar panel (z:600)
```

#### 3c. Datetime

```
Format:   [Mon May 11]  [3:52 PM]
          day name + month + date in strong/500 weight
          time in normal weight

font-size:  12px
color:      rgba(255,255,255,0.52)
strong:     color rgba(255,255,255,0.78), weight 500
padding:    0 3px
```

---

## UX Flow

```
1. User arrives → pageBar is immediately visible, full width
2. ERIC orb pulses continuously → signals live AI availability
3. Hovering nav items → subtle bg highlight, chevron visible
4. Clicking Files/Skills/Projects → opens associated window on desktop
   (in v1 — no dropdown, direct window open)
5. Clicking search icon → command palette overlay (z:700) appears
   centered on screen with backdrop
6. Clicking ERIC button → ERIC sidebar slides in from right (z:600)
7. Clock updates in real time (JS interval, every second)
```

---

## States

```
Default:      all items at rest opacity
Nav hover:    single item highlights
ERIC open:    ERIC button gets slightly brighter bg to show "active"
Search open:  search icon gets slightly brighter bg to show "active"
```

---

## Implementation Notes

```
- pageBar must be the LAST element in DOM before modals
  so natural stacking works even before z-index is applied
- backdrop-filter: blur() requires the element to NOT have
  overflow:hidden on a parent — test carefully
- datetime: use JS Date() updated with setInterval(1000)
- ERIC orb-pulse and live dot share the same @keyframes definition
- nav items in v1 map directly to window open functions:
    Files     → opens project finder window
    Skills    → opens skills monitor window
    Projects  → opens project grid window
```

---

## Responsive

```
v1: desktop only, no changes below 1024px
v2: collapses to hamburger menu below 768px (mobile site takes over)
```
