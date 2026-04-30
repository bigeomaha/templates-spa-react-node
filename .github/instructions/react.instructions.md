---
applyTo: "frontend/src/**/*.{tsx,jsx}"
---

## React component conventions

Read full examples in .github/CONVENTIONS.md section 2.

### Component structure
```
Name:     PascalCase + Comp suffix → UserCardComp
Export:   named only → export function UserCardComp()
Props:    I + PascalCase + Props → IUserCardProps
File:     hyphen + comp → user-card-comp.tsx
Folder:   underscore → frontend/src/components/user_card/
Test:     colocated → user-card.test.tsx
```

### State
```
State variable:  snake_case → const [is_open, setIsOpen]
State setter:    camelCase (React convention) → setIsOpen
Server state:    custom hook — never fetch directly in component
```

### Required for every data-fetching component
```
loading: UiSkeletonComp variant="[component-name]"
error:   UiMessageComp type="error" message={error}
empty:   UiMessageComp type="empty" message="..."
success: render data
```

### Styling
```
Classes:    semantic tokens only
            ✓ text-foreground  ✗ text-gray-900
            ✓ bg-background    ✗ bg-white
Conditional: always cn() — never string concatenation
shadcn/ui:  import from @/components/ui/
```

### Do not
- Use default exports
- Fetch API data directly in a component — always via hook
- Use inline styles
- Use raw color classes — always semantic tokens
- Use alert() for errors — always UiMessageComp
