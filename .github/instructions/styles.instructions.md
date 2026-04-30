---
applyTo: "frontend/src/**/*.{css,scss}"
---

## Styling conventions

### globals.css is the only CSS file
All design tokens live in globals.css @theme block.
No other CSS files for custom styles.
All component styling via Tailwind utility classes.

### Tokens — always semantic, never raw
```
✓ bg-background     ✗ bg-white or bg-[#ffffff]
✓ text-foreground   ✗ text-gray-900 or text-[#111]
✓ border-border     ✗ border-gray-200
✓ text-destructive  ✗ text-red-500
✓ bg-muted          ✗ bg-gray-100
```

### Adding new tokens
New tokens go in globals.css @theme block only:
```css
@theme {
  --color-brand: hsl(262 80% 50%);
}
```

### Dark mode
Dark mode via OS preference (@media prefers-color-scheme).
Never use `dark:` Tailwind prefix — tokens handle it.

### Do not
- Create new CSS files for component styles
- Use inline styles → style={{}}
- Use Tailwind dark: prefix
- Use arbitrary values → text-[#ff0000] or w-[347px]
- Use !important
