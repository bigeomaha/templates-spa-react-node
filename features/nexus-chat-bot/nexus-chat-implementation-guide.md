# Nexus Chat Interface — Feature Implementation Guide

**Component:** `nexus-chat.html`  
**Version:** Active Chat Window (v1 — design-complete prototype)  
**Status:** Ready for React/Next.js port  
**Companion file:** `nexus-welcome.html` (to be built — orbital welcome state)

---

## Table of Contents

1. [Design Philosophy](#1-design-philosophy)
2. [Color System](#2-color-system)
3. [Typography](#3-typography)
4. [Window & Layout Structure](#4-window--layout-structure)
5. [Gradient Border System](#5-gradient-border-system)
6. [Title Bar](#6-title-bar)
7. [Meta Bar (Second Header Row)](#7-meta-bar-second-header-row)
8. [Transcript Area](#8-transcript-area)
9. [Speaker Identity System](#9-speaker-identity-system)
10. [Project Citations](#10-project-citations)
11. [Generating Indicator (Oscilloscope)](#11-generating-indicator-oscilloscope)
12. [Input Zone](#12-input-zone)
13. [Footer Bar](#13-footer-bar)
14. [AI Backend Integration](#14-ai-backend-integration)
15. [React Component Map](#15-react-component-map)
16. [Implementation Priorities](#16-implementation-priorities)

---

## 1. Design Philosophy

Nexus is not a chatbot. It is an **executive intelligence system** — a career operating platform built around a conversational AI that knows Eric Lackore's full professional history. Every design decision reinforces this positioning:

- **Terminal + intelligence aesthetic** — monospaced type for system data, Syne for prose and identity
- **Two-accent color system** — purple (Nexus identity) and teal (user / active state), derived directly from the oscilloscope logo
- **Operational chrome** — the window reads like observability tooling or a telemetry dashboard, not a chat app
- **Signal over noise** — low-contrast structural elements, high-contrast meaning-bearing elements. The visual hierarchy enforces reading order
- **Logo-coherent animation** — the generating indicator mirrors the exact waveform of the Nexus SVG logo

---

## 2. Color System

All colors derive from the Nexus logo's oscilloscope signal (`#b060ff`) and the complementary teal accent (`#18d4a8`).

### Background Layers (dark to light)

| Role | Hex | Usage |
|------|-----|-------|
| Page background base | `#1e1c2e` | Body bg |
| Page radial glow A | `#2e2050` | Purple bloom, top-left |
| Page radial glow B | `#1a2840` | Teal bloom, bottom-right |
| Titlebar | `#000000` | Pure black — maximum contrast anchor |
| Metabar | `#0a0812` | Near-black with purple cast |
| Window surface | `#2a2545 → #1e2038` | Gradient — slate/navy, NOT black |
| Transcript body | same as window | Inherits window gradient |
| Input zone | `rgba(8, 6, 20, 0.88)` | Darkest section — intentional depth break |
| Footer | `rgba(18, 14, 38, 0.85)` | Slightly lighter than input |

### Purple Accent (Nexus identity)

| Stop | Hex | Usage |
|------|-----|-------|
| Dim | `#3a1a7a` | Backgrounds, disabled |
| Mid | `#5a30a8` | Borders, structural |
| Core | `#8040d0` | Pips, active indicators |
| Lit | `#b060ff` | Logo signal, oscilloscope line |
| Hi | `#c080ff` | Nexus speaker label, meta values |
| Bright | `#d0a8ff` | Wordmark in titlebar |

### Teal Accent (User / Active state)

| Stop | Hex | Usage |
|------|-----|-------|
| Dim | `#0e8060` | Citation underline, borders |
| Core | `#18d4a8` | YOU speaker label, pip, ghost osc line |
| Bright | `#30d0b0` | Inline highlights in Nexus messages |

### Semantic Value Colors (metabar attributes)

| Attribute | Color | Hex |
|-----------|-------|-----|
| Experience | Amber/Gold | `#e8a030` |
| Projects | Cool Blue | `#60a8f0` |
| Skills | Teal | `#20c0a0` |
| Arch | Coral | `#e06858` |

### Text Hierarchy

| Level | Color | Hex | Usage |
|-------|-------|-----|-------|
| Primary emphasis | Near-white | `#e0d0ff` | Bold terms in Nexus responses |
| Nexus body | Lavender | `#b0a0d8` | Nexus response text |
| Inline highlight | Purple | `#c080ff` | Key terms |
| Inline highlight | Teal | `#30d0b0` | Named concepts |
| User message | Steel blue | `#6888b0` | User turn text |
| Secondary UI | Muted lavender | `#b0a0d0` | Timestamps, footer, meta keys |
| Tertiary UI | Dim purple | `#a090c0` | Meta key labels |
| Citations | Coral/amber | `#e07840` | Project reference links |

---

## 3. Typography

Two fonts only. No system fonts.

```css
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500&family=Syne:wght@400;500;600&display=swap');
```

### Syne — identity + prose
- Wordmark: `600, 17px, letter-spacing: 0.22em, uppercase`
- Message body (both user and Nexus): `400, 14px, line-height: 1.75`
- Chosen for its geometric, architectural character — distinct from Inter/Space Grotesk defaults

### JetBrains Mono — system + data
- All chrome labels (speaker names, timestamps, meta keys/values, footer, input label, citations)
- Weights used: `300` (separator), `400` (body mono), `500` (speaker labels, send button)
- Letter spacing: `0.06–0.16em` depending on context (higher spacing = more "system" feel)

### Size Scale

| Element | Size | Weight | Font |
|---------|------|--------|------|
| Wordmark | 17px | 600 | Syne |
| Message body | 14px | 400 | Syne |
| Speaker labels | 13px | 500 | JetBrains Mono |
| Meta values | 11px | 500 | JetBrains Mono |
| Input field | 13px | 400 | JetBrains Mono |
| Meta keys | 9px | 400 | JetBrains Mono |
| Footer / timestamps | 9–10px | 400 | JetBrains Mono |

---

## 4. Window & Layout Structure

The window uses a two-div pattern to enable gradient borders without losing `border-radius`.

```
.nx-window-outer          ← gradient border wrapper (1.5px padding)
  └── .nx-window          ← actual surface (border-radius: 14px, overflow: hidden)
        ├── .nx-titlebar  ← pure black, Nexus logo + wordmark
        ├── .nx-metabar   ← near-black, career summary stats
        ├── .nx-transcript← window gradient bg, conversation turns
        ├── .nx-section-rule ← accent divider line
        ├── .nx-input-zone← darkest bg, query field
        └── .nx-footer    ← status bar, centered
```

**Max width:** `780px`  
**Border radius outer:** `15px`, inner: `14px` (1px offset to show gradient border)  
**Page layout:** flex column, centered, `min-height: 100vh`

---

## 5. Gradient Border System

The border is **not** `border-image` (which breaks `border-radius`). It uses a padding + background technique with a mask to remove the bottom edge.

```css
.nx-window-outer {
  padding: 1.5px;
  border-radius: 15px;
  background: linear-gradient(
    135deg,
    #9040e0 0%,
    #c080ff 20%,
    #5a30a8 50%,
    #18d4a8 80%,
    #0e8060 100%
  );
  /* Fade bottom edge to transparent — top/left/right only */
  mask-image: linear-gradient(
    to bottom,
    black 0%, black 92%, transparent 100%
  );
  -webkit-mask-image: linear-gradient(
    to bottom,
    black 0%, black 92%, transparent 100%
  );
}
```

**Gradient direction:** `135deg` — purple enters from top-left, teal exits bottom-right  
**Mask:** removes the bottom 8% so the window has no bottom border line  
**Why no bottom border:** creates a "floating in space" effect — the window feels like it opens downward rather than being a closed box

> **React implementation note:** In Next.js, apply `nx-window-outer` styles as a wrapper `<div>` around the main window component. The mask properties have full cross-browser support in modern Chrome, Firefox, and Safari.

---

## 6. Title Bar

**Background:** `#000000` — pure black. Maximum contrast anchor. The darkest element in the entire UI.  
**Border bottom:** `2px solid #5a30a8` — thick purple rule that separates chrome from content

### Three-part layout: `[logo] [wordmark] [spacer]`

```
flex, align-items: center, gap: 14px
├── .nx-logo        (38×38px SVG, flex-shrink: 0)
├── .nx-title-center (flex: 1, centered)
│     ├── .nx-wordmark     "Nexus" — Syne 600, #d0a8ff
│     ├── .nx-wordmark-sep "/" — JetBrains Mono 300, dim
│     └── .nx-wordmark-sub "Career Intelligence" — JetBrains Mono, with .sub-accent teal
└── div[width:38px]  (invisible spacer, balances logo width)
```

### Logo

The Nexus logo SVG is inlined directly (no `<img>` tag). This allows:
- Crisp rendering at any DPI
- Color control via CSS if needed
- No external HTTP request

Grid lines inside the logo use `#1e0e40` (slightly lighter than the original `#120830`) so they're subtly visible against the black titlebar. The signal, peaks, and scan cursor are unchanged from the source file.

---

## 7. Meta Bar (Second Header Row)

**Background:** `#0a0812` — near-black, distinct from the pure black titlebar above  
**Border bottom:** `2px solid #4a2890` — slightly dimmer purple rule than titlebar border  
**Layout:** flex row, left-aligned, no right-side elements

### Career Stats — Four Attributes

Each item: `<span class="nx-meta-item">` with `<span class="nx-meta-key">` + value span.

| Key Label | Value | Value Color Class | Hex |
|-----------|-------|-------------------|-----|
| Experience | 20+ Yrs | `.val-amber` | `#e8a030` |
| Projects | 12 Loaded | `.val-blue` | `#60a8f0` |
| Skills | 60+ Domains | `.nx-meta-val-teal` | `#20c0a0` |
| Arch | SaaS · AI · Infra | `.val-coral` | `#e06858` |

**Key label style:** 9px, `#a090c0`, uppercase, `letter-spacing: 0.1em` — intentionally dim  
**Value style:** 11px, `font-weight: 500` — clearly elevated above key label  
**Item separators:** `border-right: 1px solid #3a2070`

> **Data note:** These values should be driven by constants in the project data layer, not hardcoded. `CAREER_STATS.years`, `CAREER_STATS.projectCount`, `CAREER_STATS.skillDomains`, `CAREER_STATS.archPillars`.

---

## 8. Transcript Area

**Background:** inherits window gradient  
**Padding:** `28px 28px 20px`  
**Layout:** flex column, `gap: 24px`

### Turn Structure

Each conversation turn uses a 2-column grid:

```
.nx-turn
  grid-template-columns: 50px 1fr
  gap: 0 16px
  ├── .nx-ts          ← timestamp, right-aligned, JetBrains Mono 10px
  └── .nx-turn-body   ← flex column, gap: 8px
        ├── speaker label (.spk-you or .spk-nexus)
        ├── .nx-msg    ← message text
        └── .nx-cites  ← optional citation row (Nexus turns only)
```

**Turn divider:** `1px` gradient line — `transparent → #6040a0 → transparent`, indented `66px` from left (aligns with message start, not timestamp)

---

## 9. Speaker Identity System

Both speakers have a distinct visual treatment built from CSS pseudo-elements — no extra markup required beyond the class name.

### YOU

```css
.spk-you {
  color: #18d4a8;           /* teal */
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}
.spk-you::before {
  content: '';
  display: block;
  width: 4px;
  height: 14px;
  background: #18d4a8;
  border-radius: 2px;
  opacity: 0.7;             /* soft vertical pill prefix */
}
```

The teal vertical bar prefix (`▎ YOU`) reads as a UI cursor or selection indicator — active, present, human.

> **Implemented as `<div>` not `<span>`** — flex `::before`/`::after` pseudo-elements require a block or flex container, not inline.

### Nexus

```css
.spk-nexus {
  color: #c080ff;           /* always purple */
  display: flex;
  align-items: center;
  gap: 8px;
}
.spk-nexus::before {
  content: '';
  display: block;
  width: 20px;
  height: 1px;
  background: linear-gradient(90deg, transparent, #8040d0);  /* fades in from left */
}
```

The horizontal rule prefix fades in from nothing — communicates that Nexus is emerging, transmitting. Always purple. Never teal. This is the core identity rule: **purple = Nexus, teal = user/active**.

---

## 10. Project Citations

Citations are inline text references, not buttons or chips. They sit below the Nexus message body.

```css
.nx-cite {
  color: #e07840;                              /* coral/amber */
  border-bottom: 1px solid rgba(220,100,50,0.4); /* faint underline only */
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  background: none;
  border-radius: 0;
  padding: 0 0 1px 0;
  cursor: pointer;
}
.nx-cite::before { content: '↗ '; opacity: 0.6; font-size: 10px; }
```

**No button border, no background, no border-radius.** They read as hyperlinks embedded in the system output — a reference, not a UI action. Hover brightens to `#f0a060`.

> **Click behavior (to implement):** clicking a citation should open the corresponding project detail panel/page, or trigger a Nexus follow-up: "Tell me more about [Project]".

---

## 11. Generating Indicator (Oscilloscope)

This is the most distinctive UI element. It replaces the standard bouncing dots with a **live animated oscilloscope waveform** that directly mirrors the Nexus logo's signal shape.

### SVG Structure

```svg
<svg viewBox="0 0 140 28" width="140" height="28">
  <!-- Background grid (3 vertical lines, matches logo grid style) -->
  <line class="nx-osc-grid" .../>

  <!-- Ghost echo: teal, 50% opacity, 0.9s delayed -->
  <polyline class="nx-osc-line-2" points="...logo signal points..."/>

  <!-- Main wave: purple, draws left to right -->
  <polyline class="nx-osc-line" points="...logo signal points..."/>

  <!-- Scan cursor: dashed vertical line, travels across -->
  <line class="nx-osc-cursor" x1="2" y1="2" x2="2" y2="26"/>

  <!-- Peak dot at apex of main spike -->
  <circle class="nx-osc-peak" cx="58" cy="4" r="3.5"/>
  <circle class="nx-osc-peak-inner" cx="58" cy="4" r="1.5"/>
</svg>
```

### Animation System — Three Layers

**Layer 1: Main purple wave (`oscDraw`)**
- Technique: `stroke-dasharray: 220; stroke-dashoffset: 220` animated to `0`
- The line draws itself left-to-right over 1.8s, then fades
- Easing: `cubic-bezier(0.4,0,0.2,1)` — fast start, smooth finish

**Layer 2: Teal ghost echo (`oscDraw` offset 0.9s)**
- Same animation, same waveform, 0.9s delay and 50% opacity
- Creates a phosphor persistence effect — one trace always fading while a new one draws
- Makes the display feel like a real analog oscilloscope

**Layer 3: Scan cursor (`cursorScan`)**
- Dashed vertical line that translates from `x=0` to `x=136` in sync with the waveform draw
- Mimics the oscilloscope sweep cursor from the logo

**Layer 4: Peak dot (`peakPop`)**
- The apex circle fades in when the cursor reaches the spike, holds, then fades
- Matches the logo's bright `#d090ff` peak dot with white center

### Why This Works
The waveform uses the **exact same polyline coordinates** as the Nexus logo. When the user sees the logo in the titlebar and then sees the generating animation, they immediately recognize the same signal — the AI is "running" the signal that defines the brand.

---

## 12. Input Zone

The query input area is the **darkest section** of the window — intentional visual break to signal "this is where you act."

**Background:** `rgba(8, 6, 20, 0.88)` — noticeably darker than transcript above  
**Padding:** `14px 28px 16px`

### Layout

```
.nx-input-zone
  ├── .nx-input-top (flex row, space-between)
  │     ├── .nx-input-label    "query //"
  │     └── .nx-input-hints    "stream on" · "citations on"
  └── .nx-input-row (flex row, the actual field container)
        ├── .nx-prompt-sym     "›" in purple
        ├── .nx-input-field    transparent text input
        └── .nx-send-btn       green send button
```

### Input Field

The field background is **transparent** — the dark bg comes from `.nx-input-row`'s container styling (`background: rgba(30, 24, 58, 0.9); border: 1px solid #5a35a0`). This is critical — never set a white or light background directly on the `<input>` element.

```css
.nx-input-field {
  background: transparent;
  color: #9070c0;
  caret-color: #9040e0;
  font-family: 'JetBrains Mono', monospace;
}
.nx-input-field::placeholder { color: #c0b0e0; }
```

> **Browser override warning:** Some browsers inject `background: white` on `<input>` via user agent styles. The fix is `background: transparent !important` and ensuring the parent container has the visible background, not the input itself.

### Send Button

```css
.nx-send-btn {
  background: rgba(30, 140, 80, 0.5);
  border: 1px solid #1a8050;
  color: #40e090;                /* bright green */
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.1em;
}
```

Green is the **only green element** in the entire interface — guarantees it reads as "go / submit" even in a dark, complex palette.

---

## 13. Footer Bar

The footer communicates system state. It is intentionally low-prominence — secondary information only.

**Background:** `rgba(18, 14, 38, 0.85)`  
**Border top:** `1px solid #302550`  
**Layout:** `justify-content: center` — items are centered in the bar

### Items

Each item: `<div class="nx-footer-item">` with a `.nx-fpip` colored pip.

| Item | Pip Color | Content |
|------|-----------|---------|
| SSE Streaming | `fp-live` (#20c0a0, animated) | Connection status |
| Claude Sonnet 4 | `fp-dim` (#4a3878) | Model identifier |
| Mode Deep Analysis | `fp-teal` (#18d4a8, animated) | "Mode " + teal bold value |

The Mode item uses an inline `<span style="color:#18d4a8; font-weight:500;">` on the value only — the key "Mode" remains in the default footer color.

---

## 14. AI Backend Integration

### Architecture

```
User input
  → POST /api/chat (Next.js API route)
  → Anthropic Claude API (claude-sonnet-4-20250514)
  → SSE stream back to client
  → Rendered token-by-token in transcript
```

### System Prompt Strategy

The Nexus system prompt should inject the full project context as structured data. Reference the project files:

- `Beacon-NL-Intelligence-agent_project.txt`
- `VisionPlan-Pro_project.txt`
- `Telecom-Provisioning_project.txt`
- `Private-Cloud-Modernization_project.txt`
- `Multi-Tenant-DME-SaaS_project.txt`
- `LiveStream_Platform_project.txt`
- `Intl_Patient_Engagment_project.txt`
- `finacial_analysis_platform_project.txt`
- `Coaching_AI_Sales_Chatbot_project.txt`
- `aws_digital_ocean_migration_project.txt`
- `VMware-IVR-Performance_project.txt`
- `master-project-listing.txt`
- `Resume_Python_Engineer.txt`

### System Prompt Persona

```
You are NEXUS, an executive intelligence system that knows Eric Lackore Jr's 
complete career history, architecture decisions, technical philosophy, and 
professional impact. You speak with calm analytical confidence — not sales 
enthusiasm. You cite specific projects, metrics, and decisions. You are 
technically precise and strategically aware. When asked about Eric's work, 
you explain both the technical implementation and the business reasoning. 
You never say "I don't know" — you say what is and isn't in the context you have.
```

### Citation Extraction

After each response, parse the message for project references and render them as `.nx-cite` elements. Maintain a `PROJECTS` constant that maps project names to route paths:

```js
const PROJECTS = {
  'BEACON': '/projects/beacon',
  'VisionPlan Pro': '/projects/visionplan-pro',
  'ComoreTel': '/projects/comoretel',
  // ...
}
```

### SSE Streaming Implementation

```js
// api/chat.js (Next.js)
const stream = await anthropic.messages.stream({
  model: 'claude-sonnet-4-20250514',
  max_tokens: 1024,
  system: NEXUS_SYSTEM_PROMPT,
  messages: conversationHistory,
})

for await (const chunk of stream) {
  if (chunk.type === 'content_block_delta') {
    res.write(`data: ${JSON.stringify({ text: chunk.delta.text })}\n\n`)
  }
}
res.write('data: [DONE]\n\n')
res.end()
```

---

## 15. React Component Map

```
<NexusWindow>
  <NexusWindowOuter>          ← gradient border wrapper
    <NexusWindow>             ← surface + overflow hidden
      <TitleBar />            ← logo + wordmark + spacer
      <MetaBar stats={CAREER_STATS} />
      <Transcript>
        {turns.map(turn =>
          turn.role === 'user'
            ? <UserTurn key={turn.id} {...turn} />
            : <NexusTurn key={turn.id} {...turn} />
        )}
        {isGenerating && <GeneratingIndicator />}
      </Transcript>
      <SectionRule />
      <InputZone
        value={input}
        onChange={setInput}
        onSubmit={handleSubmit}
        isStreaming={isStreaming}
      />
      <FooterBar />
    </NexusWindow>
  </NexusWindowOuter>
</NexusWindow>
```

### State Shape

```ts
interface NexusState {
  turns: Turn[]
  input: string
  isGenerating: boolean
  isStreaming: boolean
  streamBuffer: string
}

interface Turn {
  id: string
  role: 'user' | 'nexus'
  content: string
  timestamp: string
  citations?: string[]   // project names referenced
}
```

---

## 16. Implementation Priorities

### Phase 1 — Static Shell (complete)
- [x] Window chrome and gradient border
- [x] Title bar with inlined logo SVG
- [x] Meta bar with career stats
- [x] Transcript layout with speaker identity system
- [x] Oscilloscope generating indicator
- [x] Input zone with dark background
- [x] Centered footer

### Phase 2 — React Port
- [ ] Port HTML/CSS to Next.js + Tailwind (or CSS Modules)
- [ ] Implement conversation state management
- [ ] SSE streaming from Anthropic API
- [ ] Token-by-token transcript rendering
- [ ] Auto-scroll to bottom on new content
- [ ] Citation detection and rendering

### Phase 3 — Intelligence Layer
- [ ] Load all 12 project files into system prompt context
- [ ] Implement pgvector RAG for project retrieval (if context window exceeded)
- [ ] Citation click → project detail navigation
- [ ] Conversation history persistence (localStorage or DB)
- [ ] "Ask Nexus about this project" deep-link from project pages

### Phase 4 — Welcome State
- [ ] Build orbital welcome screen (Fusion B design)
- [ ] Animate orbital rings using same purple/teal palette
- [ ] Suggestion chips wired to pre-fill input
- [ ] Transition: welcome → active chat on first message

### Phase 5 — Portfolio Integration
- [ ] Embed Nexus in full portfolio layout alongside project graph
- [ ] Context-aware mode: when viewing a project, Nexus pre-loads that project
- [ ] Resume generation endpoint: "Generate a profile for this role"
- [ ] Session persistence across page navigation

---

## Appendix — Key Design Rules (Do Not Violate)

| Rule | Reason |
|------|--------|
| Purple = Nexus only | Core identity. Never use purple for user turns or UI chrome |
| Teal = User / Active state | YOU speaker, live pips, active mode indicators |
| Coral/amber = Citations | References must not look like buttons or UI actions |
| Green = Send only | The only green element — must remain unique as the CTA |
| Titlebar = pure black | The darkest element anchors the whole window's depth hierarchy |
| Input zone = darkest content area | Signals "action here" without labels saying so |
| Syne for prose, JetBrains Mono for system | Never swap these — mono for data, Syne for thought |
| Logo grid lines stay dim | `#1e0e40` against black bg — present but not distracting |
| Bottom border = none | Gradient mask fades out — window "opens" downward |
| Oscilloscope waveform = same points as logo | Brand coherence — the animation IS the logo |

