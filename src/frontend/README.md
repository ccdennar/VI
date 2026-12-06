# Frontend: website components

The page files themselves are in `src/app/(frontend)/`, because Next.js requires routes there. Everything those pages are built from lives in this folder.

| Path | What it does |
|---|---|
| `lib/data.ts` | Reads content from the backend (services, packages, projects, settings) |
| `lib/format.ts` | Price formatting and department labels |
| `components/site/Header.tsx`, `Footer.tsx`, `Brand.tsx` | Site header (with mobile menu), footer and logo |
| `components/site/Blocks.tsx` | Shared sections: headings, service, package and project cards, call-to-action band, FAQ |
| `components/site/DepartmentPage.tsx` | Template shared by the Infrastructure and AI & Automation pages |
| `components/site/TerminalPanel.tsx` | Animated terminal demo on the Infrastructure page |
| `components/site/AssistantDemo.tsx` | Animated chat assistant demo on the AI & Automation page |
| `components/site/ProjectsGrid.tsx` | Portfolio grid with department filter |
| `components/site/Interactions.tsx` | Smooth scrolling, cursor glow, card spotlight and tilt, magnetic buttons, counters |
| `components/site/Intro.tsx` | VI monogram intro, shown once per session |
| `components/site/Reveal.tsx` | Fades sections in as they scroll into view |
| `components/site/Seal.tsx`, `Icon.tsx` | Rotating brand seal (shown when 3D is unavailable) and the icon set |
| `components/three/SceneCanvas.tsx` | Loads a 3D scene, or the fallback |
| `components/three/runtime.ts` | Shared 3D engine: sizing, mouse tracking, scroll, pausing when off-screen |
| `components/three/scenes/core.ts` | Home page: the Imperial Core |
| `components/three/scenes/rack.ts` | Infrastructure page: the server rack |
| `components/three/scenes/neural.ts` | AI & Automation page: the neural network |

## Pages (`src/app/(frontend)/`)

| Route | File |
|---|---|
| `/` | `page.tsx` |
| `/infrastructure` | `infrastructure/page.tsx` |
| `/ai-automation` | `ai-automation/page.tsx` |
| `/projects` | `projects/page.tsx` |
| `/projects/[slug]` | `projects/[slug]/page.tsx` |
| `/contact` | `contact/page.tsx`, `contact/ContactForm.tsx`, and `contact/actions.ts` (server code that saves inquiries) |

The site-wide layout is in `layout.tsx`, and every style is in `styles.css`.
