# feature.window.header.md
> Window header bar. Darkest layer. Contains app identity,
> title, metadata tags, and control buttons.
> Doubles as the drag handle for the entire window.

---

## ASCII Layout

```
┌────────────────────────────────────────────────────────────┐  44px
│ 14px                                               14px   │
│ ┌─────────┐                                               │
│ │ [icon]  │  Window Title                [tag][tag]  [─][□][✕] │
│ │ 38×38px │  category · stack · year                     │
│ └─────────┘                                               │
└────────────────────────────────────────────────────────────┘
  ↑ drag handle zone — entire header bar
```

### Detailed zone breakdown

```
[LEFT]                [CENTER — flex:1]              [RIGHT]
┌──────────────────┐  ┌───────────────────────────┐  ┌────────────────┐
│ app icon 38×38   │  │ title  14px/500            │  │ [─] [□] [✕]  │
│ with color ring  │  │ tags + meta dots + text    │  │ 26×26 each    │
└──────────────────┘  └───────────────────────────┘  └────────────────┘
gap: 11px between each zone
```

---

## Dimensions

```
Height:     44px (fixed)
Padding:    11px 14px
Background: #0e1120  (--color-surface-chrome)
Border-bottom: 1px solid rgba(255,255,255,0.06)
Z-index:    2 (above accent pseudo-elements inside window)
Cursor:     grab (grabbing when dragging)
```

---

## Sub-components

### 1. App Icon

```
┌──────────────────────────────────────────────────────┐
│                                                      │
│   ┌ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐   │
│     color ring (conic-gradient, -2px inset)         │
│   │  ┌────────────────────────┐                  │   │
│      │  icon face bg gradient │                      │
│   │  │  [icon 18px centered]  │                  │   │
│      │  shine overlay ::after │                      │
│   │  └────────────────────────┘                  │   │
│    ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─    │
└──────────────────────────────────────────────────────┘

Outer container (.win-app-icon):
  width/height:   38px × 38px
  border-radius:  10px  (--radius-lg)
  position:       relative
  flex-shrink:    0

Color ring (::before pseudo):
  position: absolute, inset: -2px
  border-radius: 12px
  background: conic-gradient matching window accent set
  z-index: 0

Icon face (.win-app-icon-face):
  width/height:   100% (fills container above ring)
  border-radius:  10px
  background:     category-specific gradient (darker version of accent)
  z-index:        1
  overflow:       hidden

Shine overlay (::after on face):
  position: absolute, inset: 0
  border-radius: 10px
  background: linear-gradient(135deg,
    rgba(255,255,255,0.15) 0%,
    transparent 60%
  )
  pointer-events: none

Icon (i element):
  font-size:  18px
  color:      rgba(255,255,255,0.92)
  filter:     drop-shadow(0 0 5px rgba(255,255,255,0.35))
  z-index:    1 (above shine)
```

### 2. Header Info Block

```
Flex:   1, min-width: 0 (allows text truncation)

Title:
  font-size:    14px
  font-weight:  500
  color:        rgba(215,228,245,0.92)  (--color-text-primary)
  margin-bottom: 3px
  white-space:  nowrap
  overflow:     hidden
  text-overflow: ellipsis

Meta row:
  display: flex, align-items: center, gap: 5px, flex-wrap: wrap

  Tags:
    font-size:     10px
    padding:       2px 8px
    border-radius: 4px  (--radius-sm)
    letter-spacing: 0.06em
    font-weight:   500
    background:    var(--tag-bg)   ← category-specific
    color:         var(--tag-color)
    border:        1px solid var(--tag-border)

  Separator dots:
    width/height: 2px
    border-radius: 50%
    background: rgba(255,255,255,0.14)

  Meta text:
    font-size:      10px
    color:          rgba(255,255,255,0.20)
    letter-spacing: 0.03em
    content:        "Stack · Year" or similar brief info
```

### 3. Control Buttons

```
Group layout:
  display: flex, align-items: center, gap: 5px
  flex-shrink: 0

Each button (.wcb):
  width/height:   26px × 26px
  border-radius:  7px  (--radius-md)
  display:        flex, align-items: center, justify-content: center
  cursor:         pointer
  font-size:      12px

  Rest state:
    background: rgba(255,255,255,0.04)  (--color-ctrl-base-bg)
    border:     1px solid rgba(255,255,255,0.07)

  Icon colors (ALWAYS visible at rest):
    minimize: rgba(255,200,50,0.75)   amber
    maximize: rgba(50,205,120,0.75)   green
    close:    rgba(225,80,70,0.75)    red

  Hover state:
    transform:  translateY(-1px)
    background: color-matched tint
    border:     color-matched at 28% opacity
    icon color: saturates to 100% opacity
    box-shadow: 0 2px 8px [color] at 12-15%
    transition: all 150ms ease

  Click state:
    transform: scale(0.95)
    transition: 80ms ease-in

  Functions:
    minimize (.wcb-min):   hide window (opacity:0, pointer-events:none)
    maximize (.wcb-max):   expand to fill safe desktop area (v2 full resize)
    close    (.wcb-close): remove window from view (close animation then display:none)
```

---

## Drag Behavior

```
Entire header bar is the drag handle.
See feature.system.interactions.md → Window Drag for full implementation.

Visual cues:
  cursor: grab (at rest on header)
  cursor: grabbing (while dragging)
  No other visual change during drag — window moves, no opacity change
```

---

## Accent Ring Color Sets for App Icon

```
Each category uses a conic-gradient that echoes the window's accent colors:

AI:         conic-gradient(from 180deg,
              rgba(70,130,255,0.15),
              rgba(160,90,255,0.80),
              rgba(60,200,175,0.50),
              rgba(70,130,255,0.15))

SaaS:       conic-gradient(from 180deg,
              rgba(160,60,220,0.15),
              rgba(210,100,210,0.80),
              rgba(120,40,180,0.50),
              rgba(160,60,220,0.15))

Infra:      conic-gradient(from 180deg,
              rgba(40,180,100,0.15),
              rgba(60,220,140,0.80),
              rgba(40,180,100,0.50),
              rgba(40,180,100,0.15))

Telecom:    conic-gradient(from 180deg,
              rgba(220,140,40,0.15),
              rgba(230,170,50,0.80),
              rgba(200,100,40,0.50),
              rgba(220,140,40,0.15))
```

---

## Accessibility

```
- Drag handle: aria-label="Drag to move window"
- Minimize:    aria-label="Minimize window"
- Maximize:    aria-label="Maximize window"
- Close:       aria-label="Close window"
- App icon:    aria-hidden="true" (decorative)
- Title:       role="heading" aria-level="2"
```
