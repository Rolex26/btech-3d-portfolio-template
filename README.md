# B.Tech 2nd-Year Engineering Portfolio (Interactive 3D Scroll Edition)

A modular, high-performance engineering student portfolio built with **React 19**, **TypeScript**, **Three.js**, **GSAP ScrollTrigger**, **Lenis**, **Framer Motion**, and **Tailwind CSS v4**.

## Key Features

- **Scroll-Choreographed 3D Kinetic Core (`src/three/`):**
  - Articulated icosahedral shell, glowing octahedral nucleus, CAD wireframe cage, three counter-rotating gyroscope gimbal rings with instanced vernier tick marks, 8 transforming satellite nodes, and an `InstancedMesh` depth particle field.
  - Dynamically transitions across all 6 page sections (`Core Assembly -> Exploded CAD -> Orbital Matrix -> Helical Stack -> Ascent Path -> Beacon Lock`) using real DOM section bounds (`ResizeObserver`).
  - Includes procedural `RoomEnvironment` PBR reflections, automatic DPR scaling for mobile/low-power devices, `webglcontextlost` handling, `WebGLErrorBoundary`, and an architectural SVG fallback (`SceneFallbackSVG`).
- **60fps Supplementary Animations:**
  - Masked `RevealText` typography reveals, scroll-linked `ParallaxLayer` offsets, 3D cursor-tilt cards (`TiltCard`), magnetic cursor-pull CTAs (`MagneticButton`), spring-animated filter pills (`layoutId`), scroll-animated education progress spine, and full `prefers-reduced-motion` + manual **3D Full / 3D Eco / Reduced** mode controls.
- **Complete Portfolio Sections:**
  1. **Hero** (`#hero`) — Availability pulse, staggered typography, quick telemetry specs, and dual CTAs.
  2. **About** (`#about`) — Animated academic counters (CGPA, systems, DSA, hackathons), interactive engineering focus tabs, and B.Tech Sem I–IV coursework grid.
  3. **Projects** (`#projects`) — Filterable engineering gallery with custom SVG architecture diagrams, hover-synced 3D accent lighting, filter skeleton state, and deep-dive Case Study modal with copyable code snippets.
  4. **Skills** (`#skills`) — Categorized technical matrix with proficiency bars and clickable project cross-links.
  5. **Education** (`#education`) — Scroll-driven timeline spine with expandable semester highlights and coursework tags.
  6. **Contact** (`#contact`) — Validated inquiry form with accessible errors, async submission state with retry & `mailto:` fallback, one-click clipboard email copy, and social links.
  - **Interactive Resume Modal** (`ResumeModal`) — Print-to-PDF and plain-text resume export generated from central data.

## Project Structure

```text
src/
├── data/portfolio.ts              # Central customizable data configuration
├── types/portfolio.ts             # Strict TypeScript interfaces
├── hooks/                         # Theme, motion preference, scroll telemetry, scrollspy, magnetic hook
├── three/                         # Modular Three.js scene engine, core assembly, particles & choreographer
├── components/
│   ├── three/                     # SceneCanvas, SceneFallbackSVG, WebGLErrorBoundary
│   ├── ui/                        # RevealText, ParallaxLayer, TiltCard, MagneticButton, Modal, Toast, ResumeModal
│   ├── layout/                    # Navbar, SceneHUD, Footer
│   └── sections/                  # Hero, About, Projects, Skills, Education, Contact
└── tests/                         # Vitest unit & component integration tests
e2e/                               # Cross-browser Playwright verification suite
```

## Quick Customization

1. Open **`src/data/portfolio.ts`** and edit `portfolioConfig`:
   - `student`: Name, initials, branch/semester, institute, location, email, availability badge.
   - `about`: Academic GPA/stats, narrative paragraphs, focus tabs, and coursework grades.
   - `projectsSection.items`: Projects, metrics, challenge/architecture summaries, tech stack, and code snippets.
   - `skillsSection`: Categories, proficiency levels, and `projectIds` linkages.
   - `educationSection.milestones`: Semester-by-semester progression and Class XII records.
   - `contactSection`: Preferred internship roles and social profile URLs.
2. Update `<title>` and meta description in **`index.html`** to match your name.
3. To wire the contact form to a live backend or form service (e.g. Formspree, Web3Forms, or custom API), pass an `onSubmitInquiry` handler to `<ContactSection />` in `src/App.tsx` or update `defaultDispatchInquiry` in `src/components/sections/ContactSection.tsx`.

## Setup & Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Typecheck and build production bundle
npm run typecheck
npm run build

# Run ESLint
npm run lint

# Run unit & component tests (Vitest)
npm test

# Run cross-browser E2E & animation verification (Playwright)
npm run test:e2e
```
