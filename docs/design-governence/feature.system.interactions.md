# feature.system.interactions.md
> Shared interaction patterns used across all components.
> Reference this before implementing any hover, click, drag, or keyboard behavior.

---

## Hover States — General Rules

- All interactive elements lift `translateY(-1px)` to `translateY(-2px)` on hover
- Background fills bloom in — never appear at rest unless stated otherwise
- Icon colors in control buttons are ALWAYS visible at rest; background activates on hover only
- Transition duration: `--duration-fast` (150ms) for color, `--duration-base` (200ms) for transforms
- Easing: `--ease-smooth` for color/opacity, `--ease-spring` for positional lifts

---

## Click / Activation

- Single click on dock icon at non-center position → scrolls it to center
- Single click on dock icon at center position → opens its associated window
- Single click on window anywhere → brings to front (increments z-index)
- Single click on window control buttons → executes action (minimize/maximize/close)
- Double click on window header → maximize toggle
- Click on menubar ERIC button → opens ERIC sidebar panel (z: 600)
- Click on menubar search → opens search command palette (z: 700)
- Click outside ERIC panel → closes panel
- Click outside search palette → closes palette

---

## Window Drag

- **Handle:** window header bar only (`cursor: grab`, active: `cursor: grabbing`)
- **Constraints:** cannot drag above pageBar (y-min = 36px), cannot drag into appTray zone (y-max = desktop height minus ~100px), cannot drag off left/right edges
- **On drag start:** window z-index increments by 1 (brings to front)
- **On drag end:** window stays at final position, no snap-to-grid
- **Multiple windows:** each maintains independent position

```
drag flow:
mousedown on header
  → record offset (clientX - rect.left, clientY - rect.top)
  → set window z-index to ++zTop
  → bind mousemove, mouseup to document

mousemove
  → nx = e.clientX - parentRect.left - offsetX
  → ny = e.clientY - parentRect.top  - offsetY
  → clamp nx: 0 → parentWidth - windowWidth
  → clamp ny: 36 → parentHeight - 100 - windowHeight
  → apply to window left/top

mouseup
  → remove mousemove, mouseup listeners
```

---

## Window Focus / Z-Index Management

```
let zTop = 100   /* starts at base window z-index */

on window click or drag start:
  window.style.zIndex = ++zTop

cap: if zTop exceeds 399, reset all open windows
     to sequential z-indexes starting at 100
     (prevents eventual z-index inflation)
```

---

## Scroll / Keyboard Navigation

### appTray
- Left arrow key → scroll dock left (center - 1)
- Right arrow key → scroll dock right (center + 1)
- Click scroll button → same as arrow key
- Future: swipe gesture (touch devices)
- Wraps around: index 0 ↔ index n-1

### Window sidebar
- No keyboard shortcut assigned yet
- Click only

### Search palette (future)
- `⌘K` or `⌘F` → open
- `Escape` → close
- Arrow keys → navigate results
- `Enter` → select result

---

## ERIC Orb Pulse Animation

```css
/* Applied to .eric-orb-ring on menubar and sidebar button */
@keyframes orb-pulse {
  0%, 100% { opacity: 1;    transform: scale(1);    }
  50%       { opacity: 0.25; transform: scale(1.12); }
}
animation: orb-pulse var(--duration-crawl) ease-in-out infinite;
```
> Same keyframe used on live status dot (green dot next to ERIC text).
> Duration: 2400ms. Never stop this animation while site is loaded — conveys "always on."

---

## Control Button Interaction

```
At rest:
  background: --color-ctrl-base-bg
  border:     --color-ctrl-base-border
  icon color: always colored (amber / green / red at 75% opacity)

On hover:
  background: blooms to color-matched tint
  border:     color-matched at 28% opacity
  icon color: saturates to 100%
  transform:  translateY(-1px)
  box-shadow: 0 2px 8px [color] at 12–15% opacity
  transition: all --duration-fast --ease-smooth

On click:
  transform: scale(0.95) — brief press feel
  transition: 80ms ease-in
```

---

## Dock Arc Interaction

```
On hover (any icon):
  transform: translateY(-10px)
  transition: --duration-base --ease-spring
  dock label: updates to hovered icon's label

On mouse leave:
  transform: translateY(0)
  dock label: reverts to center icon label

On click (non-center icon):
  center index = clicked icon's index
  re-render all 7 visible slots with new center
  transition: smooth re-layout

On click (center icon):
  opens associated window or panel
```

---

## Widget Interactions

- Widgets are **non-interactive by default** (display only)
- Future: click weather widget → opens full weather window
- Future: click calendar day → shows agenda tooltip
- No drag on widgets in v1

---

## Wallpaper / Desktop Surface

- **Non-interactive:** clicks pass through to windows or dock
- Right-click on desktop surface → future: context menu (not v1)
- Desktop surface never receives focus

---

## Transition Choreography — Window Open

```
1. Dock icon clicked (center position)
2. Icon does spring bounce: translateY(-14px) → return (80ms)
3. Window appears at scale(0.94) opacity(0) — 0ms delay
4. Window animates to scale(1.0) opacity(1) — 220ms --ease-out
5. Window accent borders fade in — 180ms delay, 200ms duration
6. Sidebar items stagger in — 40ms delay each, 150ms duration
```

## Transition Choreography — Window Close

```
1. Close button clicked
2. Window animates scale(0.96) opacity(0) — 160ms --ease-in
3. Window removed from DOM (or display:none)
4. No dock animation on close
```

---

## Accessibility Notes

- All interactive icons must have `aria-label` or `aria-hidden="true"` if decorative
- Dock label element serves as live region for screen readers
- Window focus management: closing a window returns focus to previously focused element
- Keyboard trap: search palette traps focus while open; Escape releases
- Minimum touch target: 44px × 44px (dock icons scale accordingly on touch)
- Color is never the sole indicator of state — always paired with size, position, or label
