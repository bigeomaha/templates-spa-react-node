---
applyTo: "features/**/elements/*.element"
---

## UI element specification requirements

Every new component requires a .element file written by @planner.
@builder implements exactly what is specified — zero interpretation.

### Required structure

```
# Element: [ComponentName]
Feature: [feature name]
File: frontend/src/components/[folder]/[name]-comp.tsx

## Reference images (if any)
mockup: elements/[name]-comp.png
Notes:  [visual decisions in Tailwind tokens]

## ASCII Layout
┌─────────────────────────────────┐
│  [symbols representing layout]  │
└─────────────────────────────────┘

Legend:
  [X] = Element name

## Props contract
interface I[Name]Props { ... }  ← agent implements exactly this

## Element states
#[X] Element name
default:   [Tailwind classes]
hover:     [classes]
disabled:  [classes] — when: [exact condition]
loading:   [classes] — shows when: [exact condition]
visible:   when: [condition] — or "always"

## User interaction flows
1. User does X → [element] does Y → result Z

## Accessibility
[X]: aria-label, role, keyboard behavior
Focus management: [describe]

## Responsive

### mobile (<768px)
[ASCII layout]

### tablet (768px+)
[ASCII layout or "← same as mobile →"]

### desktop (1024px+)
[ASCII layout or "← same as tablet →"]

## Animation
[element]: property duration easing
OR: "No animations."
```

### Standard state vocabulary
default, hover, focus, active, disabled, loading,
error, success, empty, selected, expanded, collapsed,
visible, hidden, checked, indeterminate

### INVALID if:
- ASCII layout missing or unlabeled elements
- Props contract missing
- Any interactive element missing state blocks
- State condition not explicitly documented
- Responsive section missing ASCII for different breakpoints
- Raw colors instead of semantic tokens
