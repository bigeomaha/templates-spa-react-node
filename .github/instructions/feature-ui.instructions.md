---
applyTo: "features/**/*.feature.ui"
---

## Feature UI requirements

### Required flags block
```
FLAGS:
  UI_CHANGES       = TRUE | FALSE
  HAS_NEW_ELEMENTS = TRUE | FALSE
  HAS_MOCKUP       = FALSE | TRUE
  APPROVED         = FALSE

Elements:
  elements/<comp>-comp.element  (list each if HAS_NEW_ELEMENTS=TRUE)
```

If UI_CHANGES=FALSE: write "No frontend changes." No further sections.

### Required sections (when UI_CHANGES=TRUE)
1. Components — new (with skeleton variant) + modified + deleted
2. Pages and routes — route, file, auth level, layout, components used
3. State management — server state via hook, local state via useState
4. Loading and error states — all four: loading/error/empty/success
5. Forms — React Hook Form + Zod schema + error handling
6. Navigation changes — role visibility, position, icon
7. Accessibility — aria-label, keyboard behavior, focus management
8. Responsive behavior — ASCII layout per different breakpoint
9. Mockup reference (if HAS_MOCKUP=TRUE)

### Key rules
- Every new component requires a .element file in elements/
- Route auth level must match backend folder exactly
- UiMessageComp and UiSkeletonComp required for data-fetching
- All four states required (loading/error/empty/success)
- Forms: never clear on server error, always UiMessageComp for errors
- Colors: semantic tokens only — never raw colors

### INVALID if:
- Any new component missing .element file
- Route auth doesn't match backend folder
- Data-fetching component missing any of the four states
- Form using alert() instead of UiMessageComp
