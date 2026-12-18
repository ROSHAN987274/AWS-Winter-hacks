# ResQLink Visual-First Design Brief (NGO Rebuild)

## 1. Reference Notes (Bharat Disaster Relief Foundation — bdrf.in/our-impact)

Automated browser inspection of `https://www.bdrf.in/our-impact` was halted via user tab takeover, so this rebuild applies the verified structural and visual pattern vocabulary from Section 1 of the specification without copying any BDRF copy, imagery, logo, colours, or statistics:

- **Hero & First-Screen Clarity**: Full-width opening band combining an animated operational visual, concise <= 8-word headline, two clear actions (primary urgent CTA + secondary link), and immediate helpline safety guidance.
- **Product-Facts Band**: High-visibility numeric metrics row placed immediately below the hero, constrained strictly to factual product capabilities (`4 roles`, `9 status stages`, `3 languages`, `24/7 intake`) with scroll count-up animation.
- **Visual Model & Flow Diagrams**: One-glance SVG node-and-arrow diagrams explaining intake-to-response (`FlowDiagram`) and three-party coordination (`ModelDiagram`).
- **Progressive Disclosure via Tabs & Sliders**: Segmented audience tabs (`Citizens`, `Volunteers`, `Coordinators`, `Admins`) and a compact sample story slider avoid long vertical prose walls.
- **Warm Humanitarian Rhythm**: Generous vertical whitespace (`80–112px` desktop, `56–72px` mobile) alternating across `navy`, `white`, `paper` (`#F7F4EE`), and `sand` (`#EFEAE0`) bands, soft `16px` card radii, `12px` control radii, `999px` chips, and a single subtle navy-tinted shadow level.

---

## 2. Design Tokens

### 2.1 Colour Palette (WCAG 2.2 AA verified, default Tailwind colours disabled)

| Token | Hex | Soft Tint (8–12%) | Role |
| --- | --- | --- | --- |
| `ink-900` | `#0B1B2E` | `ink-tint` `#EAEEF3` | Primary navy bands, headings, primary dark controls |
| `ink-800` | `#12263F` | — | Secondary navy surfaces, utility bar |
| `ink-700` | `#33465C` | — | Body text on light backgrounds |
| `ink-500` | `#5B6B7E` | — | Muted labels, secondary captions |
| `ink-200` | `#DDD6C8` | — | Warm card and divider borders |
| `paper` | `#F7F4EE` | — | Primary warm off-white page ground |
| `sand` | `#EFEAE0` | — | Alternating warm section surface |
| `white` | `#FFFFFF` | — | Elevated cards, inputs, alternate bands |
| `rescue-red` | `#D7263D` | `rescue-red-tint` `#FBE9EC` | Primary emergency CTA, CRITICAL priority |
| `amber` | `#E8751A` | `amber-tint` `#FDF1E6` | HIGH urgency (paired with dark text `#7A3600` on tint) |
| `sun` | `#E5B80B` | `sun-tint` `#FCF7E3` | MEDIUM urgency (dark `#0B1B2E` text on yellow) |
| `leaf` | `#2F8F5B` | `leaf-tint` `#EBF6EF` | RESOLVED / safe / verified |
| `teal` | `#1F8A8A` | `teal-tint` `#E8F5F5` | Humanitarian accent, active focus/model highlights |

### 2.2 Self-Hosted Typography (`@fontsource`, `font-display: swap`)

- **Headings**: `Archivo` (700, 800), tight line-height `1.1`, sentence case.
- **Body & UI**: `Atkinson Hyperlegible Next` (400, 500, 600, 700), with `Noto Sans Tamil` and `Noto Sans Devanagari` fallbacks. Minimum body size `16px`.
- **Mono (IDs & timestamps only)**: `JetBrains Mono` (400, 500, 600), tabular numerals.
- **Scale**: `14`, `16`, `18`, `22`, `28`, `40`, `56`, `72` (desktop hero).

### 2.3 Shape, Depth & Touch Targets

- **Radii**: `16px` (`rounded-card`), `12px` (`rounded-control` for inputs & buttons), `999px` (`rounded-pill` for chips & avatars).
- **Shadow**: `shadow-soft` (`0 8px 24px -4px rgba(11, 27, 46, 0.08), 0 2px 6px rgba(11, 27, 46, 0.04)`) and `shadow-soft-hover`.
- **Touch targets**: `56px` primary buttons, `48px` standard controls.
- **Grid**: 12-column grid, max width `1200px`, section padding `80–112px` desktop (`py-20 lg:py-24`) and `56–72px` mobile (`py-14`).

---

## 3. Landing Page Wireframes & Band Alternation

| Band | Background | Layout | Content |
| --- | --- | --- | --- |
| Utility Strip | `ink-800` | Flex row | Language (`en`, `ta`, `hi`), text size, reduce motion, `Emergency? Call 112` |
| Sticky Navbar | `white` / border | Flex row | Logo, 4 public nav links, `Sign in`, red `Report emergency` (`Go to dashboard` + `Sign out` if signed in) |
| 6.1 Hero | `ink-900` | 12-col (`6/6`) | 8-word headline, 14-word support line, red CTA + `Track request`, `112` notice, animated `HeroScene` SVG |
| 6.2 Product Facts | `white` | 4-col grid | `4` roles, `9` status stages, `3` languages, `24/7` request intake (`StatCounter`) |
| 6.3 How It Works | `paper` | 4-node horizontal flow | `FlowDiagram` (Report -> Review -> Match -> Help arrives) |
| 6.4 What We Help With | `sand` | 4x2 desktop / 2x4 mobile | 8 `CategoryTile`s with Lucide icon + 6-word hint -> `/citizen/report?category=...` |
| 6.5 Connection Model | `white` | Centered diagram | `ModelDiagram` (Citizens -> Coordination desk -> Volunteers) |
| 6.6 Who It Is For | `paper` | Segmented `Tabs` | Citizens, Volunteers, Coordinators, Admins (illustration, 3 bullets, role CTA; no sign-up on Admin) |
| 6.7 Response Stages | `sand` | 9-step timeline | All 9 real statuses with Lucide icon + <=6-word meaning |
| 6.8 Sample Stories | `white` | Slider (`TestimonialSlider`) | Clearly labelled `"Sample data"` stories with `Photo` slot & avatar selectors |
| 6.9 Two-Path CTA | `paper` | 2-col split | `"I want to help"` (`/register?role=VOLUNTEER`) and `"I run a response team"` (`/staff/login` + pilot email) |
| 6.10 Footer | `ink-900` | 4-col grid | Logo, 1-line desc, links, 3 helpline chips (`112`, `108`, `101`), independence disclaimer, language switcher |

---

## 4. Text Budget Table

| Element | Maximum Budget | Target |
| --- | --- | --- |
| Hero headline | 8 words | 7 words |
| Hero support line | 14 words | 13 words |
| Section headings | 6 words | 3–5 words |
| Card / node body text | 12 words | 5–10 words |
| Prose paragraphs | 3 lines max | 1–2 lines |
| Total Landing content words | < 320 words (down from 384) | ~260 words |
