# feature.widget.md
> Desktop surface widgets. Passive display elements that add personality
> and human context to the desktop. Not interactive in v1.

---

## Role

- Add "lived-in" authenticity to the desktop surface
- Communicate real-world context (location, time, availability)
- Visually anchor the top-left of the desktop without competing with windows
- Consistent frosted glass aesthetic — feel native to the OS metaphor

---

## General Widget Design Language

### Visual Style (all widgets share these rules)

```
Background:     rgba(255,255,255,0.055)
Border:         1px solid rgba(255,255,255,0.09)
Border-radius:  18px   (--radius-3xl)
Color:          white (with opacity variants for hierarchy)
Backdrop:       none in v1 (may add blur in v2)
Pointer-events: none (fully non-interactive in v1)
```

### Typography hierarchy inside widgets

```
Primary value:   large, weight 200-300, full white
Label/city:      13px, weight 500, 70% white
Secondary info:  11px, 40-45% white
Tertiary/hints:  11px, 30-35% white
```

### Placement rules

```
All widgets:
  position: absolute
  top:  52px minimum (16px below pageBar bottom)
  left: 18px for first widget
  Widgets stack horizontally left-to-right
  Gap between widgets: 14px
  Never overlap each other
  Never overlap pageBar
  Sit below all windows (z:10 vs z:100+)
```

---

## Widget: Weather

### ASCII Layout

```
┌──────────────────┐
│  Omaha, NE       │  ← city, 13px/500
│                  │
│  78°             │  ← temp, 38px/200
│                  │
│  Partly Cloudy   │  ← condition, 11px
│  H:84°  L:58°   │  ← hi/lo, 11px
└──────────────────┘
  width: 150px
  padding: 14px 17px
```

### Spec

```
Width:    150px
Padding:  14px 17px

City line:
  font-size:   13px
  font-weight: 500
  color:       rgba(255,255,255,0.70)
  margin-bottom: 3px

Temperature:
  font-size:   38px
  font-weight: 200
  line-height: 1
  color:       white
  margin-bottom: 3px

Condition:
  font-size: 11px
  color:     rgba(255,255,255,0.40)

Hi/Lo:
  font-size: 11px
  color:     rgba(255,255,255,0.30)
  margin-top: 1px
  format:    "H:XX°  L:XX°"
```

### Data Source (v2)

```
API: OpenWeatherMap or similar
Location: auto-detect OR hardcoded to Omaha, NE
Refresh: every 15 minutes
Loading state: temperature shows "—°", condition shows "Updating..."
```

---

## Widget: Calendar

### ASCII Layout

```
┌────────────────────┐
│  MAY 2026          │  ← month/year label
│  S  M  T  W  T  F  S │
│              1  2  3 │
│  4  5  6  7  8  9 10 │
│ [11] 12 13 14 15 16 17│  ← today highlighted red circle
│ 18 19 20 21 22 23 24 │
│ 25 26 27 28 29 30 31 │
└────────────────────┘
  width: 152px
  padding: 13px
```

### Spec

```
Width:    152px
Padding:  13px

Month header:
  font-size:       10px
  text-transform:  uppercase
  letter-spacing:  0.10em
  color:           rgba(255,255,255,0.40)
  margin-bottom:   7px

Day grid:
  display: grid
  grid-template-columns: repeat(7, 1fr)
  gap: 1px

Day header cells (S M T W T F S):
  font-size: 9px
  color:     rgba(255,255,255,0.22)
  text-align: center

Day cells:
  font-size:   10px
  color:       rgba(255,255,255,0.45)
  text-align:  center
  width:       17px, height: 17px
  border-radius: 50%
  display: flex, align-items/justify-content: center
  margin: 0 auto

Today cell:
  background:  #e05252
  color:       white
  font-weight: 600

Dim cells (previous/next month):
  color: rgba(255,255,255,0.16)
```

### Data Source

```
Always reflects real current month/year/today
Generated from JS Date() — no API needed
Re-renders at midnight (day change)
```

---

## Future Widget Concepts (v2)

### Availability Status Widget

```
┌──────────────────────────────┐
│  ● Available for work        │
│  Open to CTO / VP Eng roles  │
│  Omaha, NE · Remote OK       │
│  [→ Contact Eric]            │
└──────────────────────────────┘

Purpose: immediate signal to recruiters/founders
Green pulsing dot = same orb-pulse animation as ERIC
Button in v2 → opens contact window directly
```

### Currently Building Widget

```
┌──────────────────────────────┐
│  Currently building          │
│  ████████████░░  80%        │
│  Eric OS Portfolio           │
│  React · Next.js · Claude    │
└──────────────────────────────┘

Purpose: human touch, shows active work
Progress bar updates manually in config
```

---

## Extensibility Rules

```
All future widgets must:
  1. Use the same background/border/radius tokens
  2. Position top: 52px minimum
  3. Stack horizontally (or a second row below at top: 52px + widget height + 14px)
  4. Be pointer-events: none unless explicitly made interactive
  5. Not exceed 200px width individually
  6. Not exceed 160px height to avoid desktop clutter
```

---

## Z-Index

```
All widgets: z-index 10
Never above:  windows (100+), pageBar (500), appTray (900)
Always above: wallpaper (1)
```
