# Design System & Style Guide — Meridian Enterprise

## 1. Color Palette

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `navy-950` | `#050B18` | Hero backgrounds, footer, executive console header |
| `navy-900` | `#0A1328` | Primary headings, primary dark buttons, active category pills |
| `navy-800` | `#111D3B` | Dark cards and elevated surfaces |
| `brand-blue` | `#2563EB` | Interactive links, focus rings, primary accent gradients |
| `brand-violet` | `#7C3AED` | Secondary gradient accents, badges, charts |
| `slate-50` | `#F8FAFC` | Application canvas background |
| `white` | `#FFFFFF` | Cards, forms, modals |

## 2. Typography

- **Display Font**: `Plus Jakarta Sans` (`font-display`) — used for `h1`–`h6`, KPI values, and product titles with `tracking-tight`.
- **Body & UI Font**: `Inter` (`font-sans`) — used for body copy, tables, inputs, and badges.

## 3. Elevation, Radius & Glassmorphism

- **Border Radius**: `rounded-xl` (`12px`) for inputs/buttons, `rounded-2xl` (`16px`) for cards/modals, `rounded-3xl` (`24px`) for hero panels.
- **Shadows**: `shadow-enterprise-sm`, `shadow-enterprise-md`, `shadow-enterprise-lg`, and `shadow-glass`.
- **Glassmorphism**: `.glass-surface` (`rgba(255,255,255,0.78)` + `blur(16px)`) for sticky navigation; `.glass-dark` (`rgba(10,19,40,0.78)` + `blur(18px)`) for hero telemetry panels.

## 4. Reusable Components (`client/src/components/ui/`)

- `Button`: Variants (`primary`, `secondary`, `accent`, `outline`, `ghost`, `danger`), sizes (`sm`, `md`, `lg`), loading spinner state.
- `Input` & `Textarea`: Accessible labels, `aria-invalid`, error feedback, optional leading icons.
- `Card`: Variants (`default`, `glass`, `navy`, `elevated`), optional hover elevation.
- `Badge`: Semantic status & discount pills (`navy`, `blue`, `violet`, `emerald`, `amber`, `rose`, `slate`).
- `Modal`: Accessible `role="dialog"` with backdrop blur and Escape dismissal.
- `Skeleton` & `ProductCardSkeleton`: Shimmer loading states.
- `AnimatedCounter`: IntersectionObserver count-up respecting `prefers-reduced-motion`.

## 5. Responsive Breakpoints & Accessibility

- Mobile-first Tailwind grid breakpoints (`sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px`).
- `prefers-reduced-motion` disables non-essential transitions via both CSS and Framer Motion `<MotionConfig reducedMotion="user">`.
- Keyboard focus rings (`outline-2 outline-offset-2 outline-blue-600`) across all interactive controls.
