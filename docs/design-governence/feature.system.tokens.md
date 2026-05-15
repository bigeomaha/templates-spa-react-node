# feature.system.tokens.md
> Global design tokens. Every component references this file. Never hardcode values.

---

## Z-Index Stack

```
--z-surface:      1       /* wallpaper, desktop background */
--z-widget:       10      /* desktop widgets (weather, calendar) */
--z-window-base:  100     /* window default; increment by 1 per focus event */
--z-window-max:   399     /* cap before reserved layers */
--z-pagebar:      500     /* top menubar — always visible */
--z-eric-panel:   600     /* ERIC sidebar when open */
--z-search:       700     /* command palette / search overlay */
--z-tooltip:      800     /* hover labels, dock tooltips */
--z-apptray:      900     /* arc dock — NOTHING covers this */
--z-modal:        1000    /* critical overlays, alerts */
```

---

## Color Tokens

### Base surfaces
```
--color-surface-base:        #06080f   /* outermost desktop bg */
--color-surface-deep:        #08090f   /* wallpaper dark base */
--color-surface-window:      #161b2a   /* window main content area */
--color-surface-chrome:      #0e1120   /* window header, sidebar, pagebar */
--color-surface-searchrow:   #111425   /* window search row — bridge layer */
--color-surface-widget:      rgba(255,255,255,0.055)  /* desktop widgets */
--color-surface-card:        rgba(255,255,255,0.035)  /* content cards inside windows */
--color-surface-card-hover:  rgba(255,255,255,0.055)
```

### Borders
```
--color-border-subtle:    rgba(255,255,255,0.05)   /* window body dividers */
--color-border-chrome:    rgba(255,255,255,0.06)   /* header/sidebar borders */
--color-border-widget:    rgba(255,255,255,0.09)   /* widget edges */
--color-border-input:     rgba(255,255,255,0.07)   /* search, input fields */
--color-border-input-hover: rgba(255,255,255,0.13)
--color-border-window:    rgba(255,255,255,0.07)   /* outer window ring */
```

### Text
```
--color-text-primary:     rgba(215,228,245,0.92)   /* titles, active labels */
--color-text-secondary:   rgba(180,200,220,0.75)   /* body content */
--color-text-muted:       rgba(140,158,180,0.48)   /* sidebar inactive */
--color-text-faint:       rgba(255,255,255,0.20)   /* metadata, hints */
--color-text-label:       rgba(255,255,255,0.18)   /* section labels */
```

### Accent — per app category
```
--accent-ai:        rgba(80,150,255,0.95)    /* AI / analytics — blue */
--accent-saas:      rgba(160,90,255,0.95)    /* SaaS platforms — purple */
--accent-infra:     rgba(60,200,110,0.95)    /* Infrastructure — green */
--accent-telecom:   rgba(230,160,40,0.95)    /* Telecom — amber */
--accent-ops:       rgba(215,80,160,0.95)    /* Operations — pink */
--accent-contact:   rgba(50,210,170,0.95)    /* Contact — teal */
--accent-docs:      rgba(60,200,110,0.95)    /* Docs — green */
--accent-about:     rgba(140,170,200,0.95)   /* About — steel */
```

### Window accent gradients (3-sided border)
```
/* Top edge — horizontal sweep */
--accent-grad-top-ai:
  linear-gradient(90deg,
    transparent 0%,
    rgba(70,130,255,0.85) 22%,
    rgba(150,80,255,0.95) 52%,
    rgba(60,195,170,0.70) 82%,
    transparent 100%
  );

/* Left edge — vertical fade */
--accent-grad-left-ai:
  linear-gradient(180deg,
    rgba(70,130,255,0.70) 0%,
    rgba(150,80,255,0.30) 50%,
    transparent 100%
  );

/* Right edge — vertical fade */
--accent-grad-right-ai:
  linear-gradient(180deg,
    rgba(60,195,170,0.60) 0%,
    rgba(150,80,255,0.28) 50%,
    transparent 100%
  );
```
> Each category has its own accent gradient set. Pattern is consistent,
> only hue values change. Define equivalents for saas, infra, telecom, ops.

### ERIC brand
```
--color-eric-bg:        rgba(80,50,180,0.18)
--color-eric-border:    rgba(100,70,200,0.28)
--color-eric-text:      rgba(170,148,255,0.88)
--color-eric-orb-from:  #7a5ad4
--color-eric-orb-to:    #3a2aaa
--color-eric-ring:      rgba(160,120,255,0.45)
--color-eric-live:      #5af07a
```

### Control buttons
```
--color-ctrl-base-bg:       rgba(255,255,255,0.04)
--color-ctrl-base-border:   rgba(255,255,255,0.07)

--color-ctrl-min-icon:      rgba(255,200,50,0.75)
--color-ctrl-min-hover-bg:  rgba(255,200,50,0.13)
--color-ctrl-min-hover-bd:  rgba(255,200,50,0.28)
--color-ctrl-min-hover-ic:  rgba(255,215,60,1.0)

--color-ctrl-max-icon:      rgba(50,205,120,0.75)
--color-ctrl-max-hover-bg:  rgba(50,205,120,0.12)
--color-ctrl-max-hover-bd:  rgba(50,205,120,0.28)
--color-ctrl-max-hover-ic:  rgba(60,220,130,1.0)

--color-ctrl-close-icon:    rgba(225,80,70,0.75)
--color-ctrl-close-hover-bg: rgba(225,70,70,0.13)
--color-ctrl-close-hover-bd: rgba(225,70,70,0.28)
--color-ctrl-close-hover-ic: rgba(240,90,80,1.0)
```

---

## Typography

```
--font-primary:    -apple-system, 'SF Pro Display', system-ui, sans-serif
--font-mono:       'SF Mono', 'JetBrains Mono', monospace

--text-xs:    9px    /* section labels, kbd hints */
--text-sm:    10px   /* metadata, tags, muted info */
--text-base:  11px   /* sidebar items, search text */
--text-md:    12px   /* general body, dock labels */
--text-lg:    13px   /* menubar items, window meta */
--text-xl:    14px   /* window titles */
--text-2xl:   18px   /* metric values */
--text-hero:  38px   /* weather widget temp */

--weight-normal:  400
--weight-medium:  500
--weight-bold:    600   /* brand name only */

--leading-tight:  1.0
--leading-body:   1.4
--leading-loose:  1.5

--tracking-widest: 0.16em   /* section labels */
--tracking-wide:   0.10em   /* tags, badges */
--tracking-normal: 0.02em   /* general text */
```

---

## Spacing

```
--space-1:   4px
--space-2:   6px
--space-3:   8px
--space-4:   10px
--space-5:   12px
--space-6:   14px
--space-7:   16px
--space-8:   20px
--space-9:   24px
--space-10:  28px
--space-11:  32px
```

---

## Border Radius

```
--radius-sm:   4px    /* tags, badges, kbd hints */
--radius-md:   7px    /* buttons, inputs, search */
--radius-lg:   9px    /* app icons in header */
--radius-xl:   12px   /* windows, dock pill if ever used */
--radius-2xl:  14px   /* window outer */
--radius-3xl:  18px   /* widgets */
--radius-full: 9999px /* pills, orbs */
```

---

## Animation & Easing

```
--ease-spring:   cubic-bezier(0.34, 1.4, 0.64, 1)   /* dock icon bounce */
--ease-smooth:   cubic-bezier(0.4, 0, 0.2, 1)        /* general transitions */
--ease-out:      cubic-bezier(0, 0, 0.2, 1)           /* exits */
--ease-in:       cubic-bezier(0.4, 0, 1, 1)           /* enters */

--duration-fast:    150ms   /* hover states */
--duration-base:    200ms   /* most transitions */
--duration-slow:    300ms   /* window open/close */
--duration-crawl:   2400ms  /* ERIC orb pulse */
```

---

## Wallpaper Gradient

```
--wallpaper:
  radial-gradient(ellipse at 12% 88%, rgba(20,50,130,0.38) 0%, transparent 48%),
  radial-gradient(ellipse at 88% 12%, rgba(70,20,120,0.32) 0%, transparent 46%),
  radial-gradient(ellipse at 52% 58%, rgba(10,30,80,0.45)  0%, transparent 42%),
  radial-gradient(ellipse at 30% 30%, rgba(15,40,100,0.20) 0%, transparent 40%),
  #0a0d18;
```

---

## Icon Glow (appTray)

```
/* Applied via filter: drop-shadow */
--glow-center: drop-shadow(0 0 10px var(--ic)) drop-shadow(0 0 28px var(--ic));
--glow-near:   drop-shadow(0 0 8px var(--ic));
--glow-mid:    drop-shadow(0 0 5px var(--ic));
--glow-edge:   drop-shadow(0 0 3px var(--ic));
```

---

## Arc Dock Slot Sizes

```
/* dist = absolute distance from center icon */
dist-0: { font-size: 58px, margin-top: 42px, opacity: 1.00, padding-x: 26px }
dist-1: { font-size: 34px, margin-top: 22px, opacity: 0.85, padding-x: 20px }
dist-2: { font-size: 20px, margin-top:  8px, opacity: 0.62, padding-x: 14px }
dist-3: { font-size: 13px, margin-top:  0px, opacity: 0.38, padding-x: 10px }
```
