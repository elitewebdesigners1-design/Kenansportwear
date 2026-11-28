# Project memory

## Product intent & audience

- Premium cinematic e-commerce web app for **Kenean**, an Ethiopian sportswear company.
- Key features: 3D futuristic showroom, interactive kit customizer, integrated shopping system.
- Audience: sportswear consumers looking for a premium, immersive shopping experience.

## Brand personality & voice

- Premium, cinematic, futuristic tone.
- Sportswear brand rooted in Ethiopian identity.

## Visual design & UX direction

- Hero section: full-bleed image with overlaid text; image can be swapped independently while layout and copy remain unchanged.
- Imagery is section-scoped: hero, product, and lookbook images are managed separately and should not be changed when updating another section.
- Aesthetic goal: beautiful, production-worthy, not cookie-cutter (per `.bolt/prompt`).
- Stack: Vite + React (JSX), Tailwind CSS, React hooks, Lucide React icons.
- Import alias: `@/` maps to `src/`.

## Decisions, constraints & rationale

- Hero image was swapped to a user-provided football photo; hero text and layout kept unchanged.
- Product and lookbook imagery intentionally left untouched during hero update.
- Build verified via Vite after hero image change.
- No extra UI/icon packages installed; Lucide React is the icon source (per `.bolt/prompt`).

## Open questions & assumptions

- Shopping system integration depth (cart, checkout, payments) not yet clarified.
- 3D showroom implementation approach and library choice unspecified.
- Kit customizer scope and configurability not yet detailed.
- Product catalog structure and data source not established.