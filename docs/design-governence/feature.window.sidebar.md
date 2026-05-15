# feature.window.sidebar.md
> Left navigation sidebar inside each window.
> Dark layer matching the header. Contains nav sections,
> related links, and the persistent ERIC entry point.

---

## ASCII Layout

```
┌──────────────────┐
│                  │  ← 140px wide, full window body height
│  NAVIGATE        │  ← section label
│  ▌ Overview      │  ← active item (accent left bar)
│    Architecture  │
│    Impact        │
│    Tech stack    │
│    Screenshots   │
│                  │
│  RELATED         │  ← section label
│    Financial…    │
│    All projects  │  ← back navigation
│                  │
│  ────────────── │  ← spacer pushes ERIC to bottom
│                  │
│  ┌────────────┐  │
│  │ [●] ERIC  │  │  ← always at bottom
│  └────────────┘  │
└──────────────────┘
```

---

## Dimensions

```
Width:      140px (fixed)
Height:     fills remaining window body height
Background: #0e1120  (--color-surface-chrome — matches header)
Border-right: 1px solid rgba(255,255,255,0.05)
Padding:    10px 0
Overflow-y: auto (scrolls if content exceeds height)
Display:    flex, flex-direction: column
```

---

## Sub-components

### 1. Section Label

```
.sb-section-label:
  font-size:       9px
  letter-spacing:  0.16em  (--tracking-widest)
  text-transform:  uppercase
  color:           rgba(255,255,255,0.16)  (--color-text-label)
  padding:         0 13px
  margin:          8px 0 3px
  display:         block

First label:
  margin-top: 0  (flush with sidebar top padding)
```

### 2. Nav Item

```
┌─────────────────────────────────────┐
│ ▌  [icon]  Label text               │
└─────────────────────────────────────┘
  ↑ 2.5px accent bar — visible only when active

.sb-item:
  display:        flex, align-items: center, gap: 8px
  padding:        7px 12px
  cursor:         pointer
  transition:     background 130ms ease
  position:       relative

Active indicator (::before):
  content:        ''
  position:       absolute
  left:           0
  top:            22%, bottom: 22%
  width:          2.5px
  border-radius:  0 2px 2px 0
  background:     var(--window-accent-color)
  opacity:        0 (rest) → 1 (active)
  transition:     opacity 140ms ease

States:
  Rest:
    background:   transparent
    icon color:   rgba(100,130,165,0.40)
    text color:   rgba(140,158,180,0.48)  (--color-text-muted)

  Hover:
    background:   rgba(255,255,255,0.04)
    (icon/text do not change on hover — only bg shifts)

  Active:
    background:   rgba(255,255,255,0.05)
    icon color:   var(--window-accent-color)
    text color:   rgba(200,218,240,0.88)
    ::before:     opacity 1 (accent bar visible)

Icon:
  Tabler outline icon
  font-size: 13px
  color:     inherits from state rules above
  flex-shrink: 0

Label:
  font-size:  11px
  color:      inherits from state rules above
  white-space: nowrap
  overflow:   hidden
  text-overflow: ellipsis
```

### 3. Spacer

```
.sb-spacer:
  flex: 1
  (pushes everything below it — specifically the ERIC button — to the bottom)
```

### 4. ERIC Button (bottom-anchored)

```
┌───────────────────────────────────┐
│  [●orb]  Ask ERIC                 │
└───────────────────────────────────┘

.sb-eric-btn:
  margin:         8px
  background:     rgba(80,50,180,0.10)
  border:         1px solid rgba(100,70,200,0.20)
  border-radius:  8px
  padding:        8px 10px
  display:        flex, align-items: center, gap: 7px
  cursor:         pointer
  transition:     all 150ms ease

  Hover:
    background:   rgba(80,50,180,0.22)
    border-color: rgba(130,100,230,0.38)

Mini orb:
  width/height:  16px, border-radius: 50%
  background:    linear-gradient(135deg, #7a5ad4, #3a2aaa)
  display:       flex, align-items: center, justify-content: center
  position:      relative
  flex-shrink:   0

  Icon inside orb:
    ti-sparkles, 8px, white

  Ring around orb:
    position: absolute, inset: -2px
    border-radius: 50%
    border: 1.5px solid rgba(160,120,255,0.40)
    animation: orb-pulse 2400ms ease-in-out infinite

Label:
  text:        "Ask ERIC"
  font-size:   11px
  font-weight: 500
  color:       rgba(170,148,255,0.85)

On click:
  Opens ERIC panel (z:600) scoped to this window/project context
  ERIC receives context: current window type + current nav section
```

---

## Nav Items by Window Type

### Project window (single project)
```
Navigate:
  Overview        ti-layout-dashboard
  Architecture    ti-circuit-board
  Impact          ti-chart-line
  Tech stack      ti-code
  Screenshots     ti-photo

Related:
  [related project names — dynamic]   ti-link
  ← All projects                      ti-arrow-left
```

### Projects Finder window
```
Navigate:
  All Projects    ti-folders
  AI Systems      ti-cpu
  Infrastructure  ti-server
  SaaS Platforms  ti-layout-board
  Telecom         ti-phone
  Operations      ti-users

Documents:
  Résumés         ti-file-text
  Screenshots     ti-photo
  White papers    ti-notes
```

### Skills Monitor window
```
Navigate:
  All Skills      ti-list
  AI / ML         ti-robot
  Infrastructure  ti-server
  Languages       ti-code
  Leadership      ti-users
  Data / ETL      ti-database
```

### Career Timeline window
```
Navigate:
  Full Timeline   ti-timeline
  2020–Present    ti-circle-dot
  2016–2020       ti-circle-dot
  2013–2016       ti-circle-dot
  2001–2013       ti-circle-dot
```

---

## Accent Color Variable

```
Each window passes its category accent color as a CSS custom property
to the window container: --window-accent-color

The sidebar active indicator (::before) and active icon use this variable.
This is the ONLY place sidebar uses color — everything else is neutral grey.

Example:
  AI window:    --window-accent-color: rgba(120,180,255,0.85)
  SaaS window:  --window-accent-color: rgba(190,120,255,0.85)
  Infra window: --window-accent-color: rgba(70,200,130,0.85)
```

---

## Accessibility

```
Nav items:
  role:          "navigation" on sidebar container
  role:          "menuitem" on each .sb-item
  aria-current:  "page" on active item
  tabindex:      0 on each item (keyboard focusable)

ERIC button:
  aria-label:    "Ask ERIC about this project"
  role:          "button"

Section labels:
  aria-hidden:   "true" (decorative grouping, not navigation landmarks)
```
