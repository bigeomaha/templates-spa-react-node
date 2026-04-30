---
applyTo: "features/**/*.feature.plan"
---

## Feature plan requirements

A .feature.plan is the contract between planning and implementation.
Complete and approved before any code is written.

### Always create all seven companion files
When creating a .feature.plan, always create alongside it:
  <name>.feature.security  (FLAGS: APPROVED=FALSE)
  <name>.feature.data      (FLAGS: DB_CHANGES=FALSE, APPROVED=FALSE)
  <name>.feature.ui        (FLAGS: UI_CHANGES=FALSE, APPROVED=FALSE)
  <name>.feature.apis      (FLAGS: API_CHANGES=FALSE, APPROVED=FALSE)
  elements/                (if HAS_NEW_ELEMENTS=TRUE)

### Required flags block
```
FLAGS:
  APPROVED         = FALSE
  HAS_DB_CHANGES   = TRUE | FALSE
  HAS_UI_CHANGES   = TRUE | FALSE
  HAS_NEW_ELEMENTS = TRUE | FALSE
```

### Required sections
1. Overview — user-facing outcome (not technical)
2. Scope — every file: created (+), modified (~), deleted (-)
3. Dependencies — npm packages (with audit) + internal deps
4. Database changes — reference feature.data (or "None")
5. Execution order — numbered steps mapped to scope files
6. Open questions — question → decision (no TBD)
7. Completion criteria — objective checklist

### Plan is INVALID if:
- FLAGS block missing
- Any section missing or empty
- Open questions contain "TBD"
- HAS_DB_CHANGES=TRUE but feature.data DB_CHANGES=FALSE
- HAS_UI_CHANGES=TRUE but feature.ui UI_CHANGES=FALSE
- Any companion file missing
- New packages without approval notation
