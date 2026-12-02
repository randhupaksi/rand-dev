# Design system and interaction

Rand Dev is a personal editorial portfolio with enterprise-level precision. Its current art direction adapts RandStudio’s ink/paper contrast, serif emphasis, numbered structures, and restrained interaction into a personal journal of work. The portrait print, asymmetrical project collection, and violet manifesto distinguish the portfolio from the studio. It communicates frontend work, visual judgement, and structured product thinking without exaggerating professional experience.

## Visual character

The foundation is a dark, near-black plum canvas with controlled violet identity accents. Large editorial type gives the portfolio personality; quiet surfaces, thin translucent borders, and disciplined spacing keep the interface credible and readable.

| Foundation                   | Intended use                                                        |
| ---------------------------- | ------------------------------------------------------------------- |
| `purple-enterprise` theme    | The default root theme and semantic color source                    |
| Violet accent                | Identity, selected emphasis, primary action, and meaningful icons   |
| Lavender-muted copy          | Supporting explanation and metadata with readable contrast          |
| Soft tonal surfaces          | Panels, grouped content, and navigation separation                  |
| Geist Sans / Mono            | Editorial content and compact technical metadata respectively       |
| Localized gradients and glow | Gentle depth around important composition, never blanket decoration |

`src/styles/design-system.css` owns tokens and shared utilities, including warm-paper surface and text pairs. `src/styles/editorial.css` owns editorial patterns and responsive route composition. `SectionHeading` provides the recurring indexed section introduction. The Projects route uses `WorkIndex` for a scannable project list; Home uses `FeaturedWorkExplorer` for a keyboard-accessible preview selector backed by the same project records. Content remains in typed data modules. Start with these foundations before adding new arbitrary color, spacing, or radius values.

## Layout and composition

- Use a centered wide page shell with generous responsive padding.
- Treat the home hero as an asymmetric editorial composition: identity and message lead, portrait-led visual storytelling supports it.
- Keep the profile portrait crisp and recognizable. Floating insight cards reinforce skills but must not compete with the portrait or primary message.
- Build clear section rhythm. Vary composition instead of repeating cards for every content block.
- Use large rounded shells for navigation and feature panels; retain a related radius family for smaller controls.
- Preserve the product journey: understand the person, assess strengths, inspect work/process, then continue to a real contact or CV destination.

## Components and states

Use `components/ui` and established common components before inventing similar controls. Every interactive-looking element must work, link to a supplied real destination, or clearly communicate that it is unavailable or a placeholder.

| Pattern                    | Required behavior                                                                                               |
| -------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Buttons and links          | Clear primary/secondary hierarchy, hover and focus feedback, honest destination                                 |
| Icon controls              | Consistent Lucide size/stroke, accessible name, visible focus, practical touch target                           |
| Draft/placeholder content  | Explicit draft or coming-soon treatment; never resembles an active published claim                              |
| Project cards/case studies | Preserve a readable connection between context, contribution, stack, and outcome                                |
| Navigation                 | Desktop and touch navigation remain coherent; hidden desktop links need a functioning menu or alternate control |

## Motion

Motion is a refinement, not content delivery. Use the existing GSAP or Framer Motion pattern intentionally; do not mix animation systems in one interaction without a clear reason.

- Favor `transform` and `opacity`.
- Use short reveal, hover lift, and continuity effects that do not delay reading.
- Respect `prefers-reduced-motion`; important content must stay available without animation.
- Keep glows and floating movement localized. Repeated, dramatic, or decorative motion makes a portfolio harder to read.

Active route compositions use the shared `useReveal` hook for ScrollTrigger-based section entrances and masked editorial headings. The floating capsule navigation retracts on downward scroll and returns on upward scroll. Home's portrait gets a slight desktop-only scroll drift; the featured-project selector uses keyboard arrow keys, Home, and End as well as pointer input. These effects must stay useful without motion and must not trap or hijack scrolling.

## Accessibility and responsive review

- Use semantic landmarks, logical headings, accurate image alt text, and native interactive elements.
- Every keyboard-operable control needs a visible focus state. Icon-only actions need an accessible name.
- Keep foreground, muted text, borders, and action labels readable against dark surfaces.
- Ensure in-page anchor targets remain visible below the sticky header.
- Recompose for small screens: identity and message first, portrait second, supporting hero ornaments simplified or repositioned.
- Maintain touch targets around 44px where practical and eliminate accidental horizontal overflow from type, absolute decoration, or effects.

For a visual change, inspect at mobile, tablet, laptop, and wide-desktop widths. Check normal, hover, focus, and reduced-motion states; static linting alone cannot validate the portfolio experience.
