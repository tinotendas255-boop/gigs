import type { CourseCategory, CourseDefinition, QuizQuestion } from "./ecosystem";

interface SeedCourseSpec {
  slug: string;
  title: string;
  skillName: string;
  category: CourseCategory;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  estimatedHours: number;
  isPremium?: boolean;
  priceUsd?: number;
  isPowerTrack?: boolean;
  serviceCategorySlug: string;
  introduction: string;
  objectives: string[];
  lessonTopics: Array<{
    title: string;
    content: string;
    takeaways: string[];
    exercise: string;
  }>;
  questions: Array<{
    q: string;
    options: string[];
    answer: number;
    explanation: string;
  }>;
  projectPrompt: string;
}

const SPECS: SeedCourseSpec[] = [
  // ================= DIGITAL SKILLS — POWER TRACKS FIRST =================
  {
    slug: "graphic-design",
    title: "Graphic Design & Brand Identity Studio",
    skillName: "Graphic Design",
    category: "digital",
    difficulty: "Beginner",
    estimatedHours: 12,
    isPowerTrack: true,
    serviceCategorySlug: "design",
    introduction:
      "Intensive 6-module studio track mastering visual hierarchy, grid systems, typography, vector logo geometry, Adobe Photoshop/Illustrator/Canva Pro workflows, print prepress, and high-converting commercial campaigns.",
    objectives: [
      "Construct Swiss-style 8pt & 12-column grids with modular typographic scales",
      "Engineer monochrome-first vector logos, icon lockups, and full hex/CMYK brand palettes",
      "Retouch products, compose layered mockups, and prepare 300 DPI CMYK files with 3mm bleed",
      "Design high-converting WhatsApp status flyers, Instagram carousels, and retail packaging",
      "Price and deliver structured $25–$250 SME brand identity kits professionally",
    ],
    lessonTopics: [
      {
        title: "Visual Hierarchy, Modular Grids & Typography Pairing",
        content:
          "Great commercial design directs the viewer's eye in under 3 seconds. Build an 8px baseline grid, set clear 1.25x–1.5x type scales (Display Headline -> Subhead -> Offer -> Price -> CTA), pair one distinctive display typeface with a legible geometric sans-serif body font, and maintain >= 4.5:1 WCAG contrast on mobile screens.",
        takeaways: [
          "Limit layouts to 2 complementary font families and 3 size weights",
          "Apply the 60-30-10 rule: 60% negative space/base, 30% supporting tone, 10% accent CTA",
          "Verify >= 4.5:1 text-to-background contrast so WhatsApp compression never blurs text",
        ],
        exercise:
          "Audit an existing local retail poster and rebuild its wireframe on an 8pt grid with clear H1/H2/CTA hierarchy.",
      },
      {
        title: "Colour Systems, Hex Tokens & Print Prepress (RGB vs CMYK)",
        content:
          "Screens emit light using additive RGB/sRGB hex values (#0F172A, #10B981), whereas litho and digital presses mix subtractive Cyan, Magenta, Yellow, and Key Black (CMYK). Always design print flyers and business cards at 300 DPI with 3mm bleed and 5mm safe margins, and convert rich black text safely so small copy stays razor-sharp.",
        takeaways: [
          "Export web/WhatsApp assets in sRGB PNG/WebP and print PDFs in CMYK 300 DPI with 3mm bleed",
          "Keep dark body text at pure K (0,0,0,100) for crisp office/commercial printing",
          "Build accessible primary, neutral, and alert hex swatches for every client brand",
        ],
        exercise:
          "Create a 5-colour brand swatch sheet listing RGB Hex codes alongside CMYK print equivalents.",
      },
      {
        title: "Vector Logo Geometry & Brand Guidelines in Illustrator / CorelDRAW",
        content:
          "A durable logo must remain recognizable at 32px on a WhatsApp avatar, embroidered on workwear, and scaled to a 4-meter shopfront sign. Sketch 10 thumbnail concepts first, refine with clean Bezier curves and boolean geometry (Unite/Minus Front), and export Primary Horizontal, Stacked, and Icon-Only lockups.",
        takeaways: [
          "Always test logo silhouettes in pure black and pure white before adding colour",
          "Avoid thin 0.5pt hairlines or delicate gradients that break on signage or embroidery",
          "Package deliverables cleanly: SVG, EPS, transparent 2000px PNGs, and a 6-page Brand Guidelines PDF",
        ],
        exercise:
          "Design 3 geometric icon-mark concepts for a Zimbabwean solar fintech and justify the winning silhouette.",
      },
      {
        title: "Adobe Photoshop Compositing, Retouching & Packaging Mockups",
        content:
          "Transform client smartphone photos into studio-grade e-commerce visuals. Master Pen Tool cutouts, non-destructive Layer Masks, Frequency Separation/Curves adjustments, Smart Objects for realistic bottle/box/t-shirt mockups, and clean drop-shadow grounding.",
        takeaways: [
          "Use Smart Objects and Adjustment Layers so edits stay 100% non-destructive",
          "Match ambient colour temperature and soft contact shadows when placing products on mockups",
          "Export clean WebP/PNG product thumbnails under 250KB for fast mobile storefronts",
        ],
        exercise:
          "Outline a non-destructive Photoshop layer stack for placing a custom juice label onto a curved bottle mockup.",
      },
      {
        title: "Social Media Ad Systems & Scroll-Stopping Carousels",
        content:
          "Design modular 1080x1080 (square), 1080x1350 (portrait feed), and 1080x1920 (WhatsApp Status/Reels cover) templates. Keep headline hooks inside the central 80% safe zone, highlight price and EcoCash/WhatsApp action clearly, and use visual continuity arrows across multi-slide Instagram carousels.",
        takeaways: [
          "Design 1080x1350 portrait posts to claim maximum vertical mobile screen real estate",
          "Leave 140px top/bottom clearance on 1080x1920 status flyers for profile/reply overlays",
          "Include one primary offer and one clear WhatsApp/EcoCash CTA per creative",
        ],
        exercise:
          "Plan a 4-slide Instagram & WhatsApp carousel campaign for a local restaurant weekend launch.",
      },
      {
        title: "Studio Workflow, Client Scoping & Pricing Brand Packages",
        content:
          "Never quote blindly over voice notes. Separate Starter ($25 Logo + 2 Flyers), Growth ($85 Brand Kit + 6 Social Templates), and Retainer ($140/month Creative Support) tiers. Require a 50% EcoCash deposit before concepting, cap included revisions at 2 structured rounds, and hand over organized Google Drive folders.",
        takeaways: [
          "Use a 1-page creative brief covering audience, competitors, must-haves, and usage channels",
          "Deliver watermarked proof sheets until final balance clears, then release vector source files",
          "Attach 3D mockups to every presentation so clients visualize real-world value",
        ],
        exercise:
          "Write a 3-tier Graphic Design rate card and creative brief tailored for Harare & Bulawayo SMEs.",
      },
    ],
    questions: [
      {
        q: "Which colour/export setup is best when delivering a logo for both website headers and printed T-shirts?",
        options: [
          "Low-resolution JPEG only",
          "Vector SVG/EPS plus transparent high-res PNG",
          "Screenshot from mobile phone",
          "Word document with embedded bitmap",
        ],
        answer: 1,
        explanation:
          "Vector files scale infinitely for print without pixelation, while transparent PNGs work cleanly across digital platforms.",
      },
      {
        q: "When preparing an A5 flyer for commercial printing, what resolution and bleed should you configure?",
        options: [
          "72 DPI RGB with zero bleed",
          "300 DPI CMYK with at least 3mm bleed on all edges",
          "150 DPI indexed GIF",
          "1080x1080px screenshot",
        ],
        answer: 1,
        explanation:
          "Commercial presses require 300 DPI CMYK for crisp colour reproduction and a 3mm bleed so trimming leaves no white borders.",
      },
      {
        q: "What is the primary goal of visual hierarchy in a promotional flyer?",
        options: [
          "Using as many fonts as possible",
          "Filling every corner with text",
          "Guiding the viewer's eye from the key hook to the action in order",
          "Using low-contrast pastel text",
        ],
        answer: 2,
        explanation:
          "Visual hierarchy ensures readers immediately see the headline, value proposition, and contact/CTA.",
      },
      {
        q: "Why should a logo first be tested in pure black-and-white monochrome?",
        options: [
          "Colour screens are rare",
          "To verify the mark stays recognizable on invoices, stamps, and 32px icons without relying on gradients",
          "Clients never pay for colour",
          "Vector tools only export greyscale",
        ],
        answer: 1,
        explanation:
          "A mark that works cleanly in monochrome guarantees legibility across stamps, embroidery, and tiny avatars.",
      },
      {
        q: "Why use Photoshop Smart Objects for packaging and apparel mockups?",
        options: [
          "They flatten every layer permanently",
          "They preserve non-destructive editing so label artwork can be swapped without redoing perspective and lighting",
          "They convert vectors into low-res JPEGs",
          "They delete layer masks automatically",
        ],
        answer: 1,
        explanation:
          "Smart Objects keep transformations and warp meshes reusable across client revisions.",
      },
      {
        q: "Which Instagram feed dimension maximizes mobile vertical screen space without cropping?",
        options: ["1920x1080", "1080x1350 (4:5 portrait)", "600x400", "2000x400"],
        answer: 1,
        explanation:
          "4:5 portrait (1080x1350) occupies significantly more mobile feed height than 1:1 square.",
      },
      {
        q: "How should a designer present brand deliverables to justify higher freelance rates?",
        options: [
          "Send one unlabelled file on WhatsApp",
          "Provide primary/icon lockups, colour hex/CMYK codes, font names, mockups, and organized SVG/PNG folders",
          "Charge extra before showing any concept",
          "Only send files in PSD without exports",
        ],
        answer: 1,
        explanation:
          "Organized brand kits with mockups and usage rules show professionalism and build client trust.",
      },
    ],
    projectPrompt:
      "Design a complete brand identity and 4-piece commercial campaign for a Zimbabwean agribusiness, fintech, or fashion label—covering typography pairing, RGB/CMYK palette, monochrome-safe logo concept, mockup strategy, print bleed specs, and final deliverables folder structure.",
  },
  {
    slug: "brand-packaging-design",
    title: "Print, Packaging & Commercial Brand Production",
    skillName: "Brand & Packaging Design",
    category: "digital",
    difficulty: "Intermediate",
    estimatedHours: 10,
    isPowerTrack: true,
    serviceCategorySlug: "design",
    introduction:
      "Specialize in high-ticket commercial design: die-line packaging for FMCG food/cosmetics, retail POS signage, vehicle branding, and print-ready production specs.",
    objectives: [
      "Read and build vector die-line templates with cut, fold, and bleed paths",
      "Lay out nutrition/compliance panels, barcodes, and legible micro-typography",
      "Design large-format banners, billboards, and vehicle wraps at proper scale",
      "Coordinate cleanly with commercial litho and flexo printers",
    ],
    lessonTopics: [
      {
        title: "Die-Lines, Folds & Structural Packaging Grids",
        content:
          "Packaging lives in 3D space. Separate Cut lines (solid magenta spot colour), Crease/Fold lines (dashed cyan), and Safety Zones inside Illustrator layers set to Non-Printing/Overprint so presses never print guide strokes onto boxes or pouches.",
        takeaways: [
          "Never merge structural die-line strokes with artwork layers",
          "Account for glue flaps, tuck tabs, and seam overlaps before placing text",
        ],
        exercise: "Map front, back, left gusset, right gusset, and top flap panels for a 250g coffee box.",
      },
      {
        title: "Label Typography, Barcodes & Retail Shelf Impact",
        content:
          "Shoppers scan supermarket shelves from 1.5 meters away. Anchor the brand mark and product flavour in the upper visual third, reserve pure high-contrast barcodes (100% K on white quiet zone), and keep mandatory net weight/ingredients >= 6pt legible.",
        takeaways: [
          "Always print barcodes in 100% black on a clean white quiet zone for scanner accuracy",
          "Verify minimum 6pt sans-serif type for ingredient lists on textured substrates",
        ],
        exercise: "Audit a supermarket snack wrapper for shelf readability and regulatory label clarity.",
      },
      {
        title: "Large-Format Signage, Pull-Up Banners & Vehicle Wraps",
        content:
          "Design 850x2000mm pull-up banners and delivery van wraps at 1:10 scale (with 1500 DPI equivalent vectors / 1000+ DPI rasters at 1:10) so final full-size prints stay razor sharp without choking your workstation RAM.",
        takeaways: [
          "Work at 1:10 scale for billboards and vehicle wraps while keeping vector logos sharp",
          "Keep critical phone numbers above waist height on pull-up banners",
        ],
        exercise: "Prepare an artwork spec sheet for a Harare courier van side wrap.",
      },
      {
        title: "Spot Pantone Colours, Foil/UV Finishes & Print Proofing",
        content:
          "Spot Pantone inks guarantee exact brand colour consistency across different printers, while Spot UV gloss or foil masks require dedicated 100% K knockout spot plates.",
        takeaways: [
          "Use spot swatches when colour consistency across batches is mandatory",
          "Request a physical wet proof or press check on large production runs",
        ],
        exercise: "Create a press-ready checklist covering fonts outlined, links embedded, and overprint preview.",
      },
    ],
    questions: [
      {
        q: "How should cut and fold die-line strokes be configured before exporting a packaging PDF for print?",
        options: [
          "Flattened into the background image",
          "Placed on a dedicated top spot-colour layer set to Overprint Stroke",
          "Deleted completely without reference",
          "Converted to low-res JPEG",
        ],
        answer: 1,
        explanation: "A dedicated overprint spot layer lets the cutter read fold/cut lines without knocking out ink.",
      },
      {
        q: "Why should retail barcodes be printed in 100% K (black) on a solid white rectangle?",
        options: [
          "To look minimal",
          "Four-colour CMYK registration shift or low contrast can cause POS laser scanners to fail",
          "Printers charge extra for black",
          "Barcodes only scan in RGB",
        ],
        answer: 1,
        explanation: "Single-ink 100% K eliminates multi-plate registration blur on thin barcode lines.",
      },
      {
        q: "When designing a 6-meter billboard, why is designing at 1:10 scale effective?",
        options: [
          "It shrinks the final billboard size",
          "Vector graphics scale cleanly while keeping document file sizes manageable during layout",
          "It removes the need for typography",
          "Billboards cannot use CMYK",
        ],
        answer: 1,
        explanation: "1:10 scale with vector artwork and sufficient effective DPI keeps workstations responsive.",
      },
      {
        q: "What is the purpose of adding 3mm bleed beyond the trim box on packaging and flyers?",
        options: [
          "To add decorative white borders",
          "To ensure background colours or photos extend cleanly to the edge despite slight guillotine trim variance",
          "To reduce ink usage on press",
          "To convert RGB to Pantone automatically",
        ],
        answer: 1,
        explanation: "Commercial cutting blades shift by fractions of a millimetre; bleed prevents thin unprinted white slivers along the edges.",
      },
      {
        q: "Before sending final Illustrator/InDesign files to a commercial printer, what must you do with Spot UV varnish masks?",
        options: [
          "Paint them in white RGB",
          "Place them on a dedicated spot-colour plate set to overprint at 100% tint so the press knows where gloss coats go",
          "Blur them at 72 DPI",
          "Merge them into the barcode layer",
        ],
        answer: 1,
        explanation: "Finish plates like Spot UV and foil require separate 100% spot-ink plates set to overprint.",
      },
    ],
    projectPrompt:
      "Produce a complete packaging production specification for a Zimbabwean herbal tea box or honey jar—covering structural die-line panels, 3mm bleed, barcode quiet zone, Pantone/CMYK breakdown, and printer handover checklist.",
  },
  {
    slug: "web-development",
    title: "Full-Stack Web Programming (HTML, CSS, TypeScript & React)",
    skillName: "Web Development",
    category: "digital",
    difficulty: "Intermediate",
    estimatedHours: 14,
    isPowerTrack: true,
    serviceCategorySlug: "development",
    introduction:
      "Complete 6-module modern programming track covering semantic HTML5, responsive CSS Grid/Tailwind, strict TypeScript, React Hooks & state architecture, REST APIs with Zod validation, and production deployment.",
    objectives: [
      "Architect accessible semantic HTML5 and responsive CSS Grid / Flexbox layouts",
      "Write type-safe TypeScript interfaces, generics, union types, and pure utility functions",
      "Build modular React apps with hooks, derived state, forms, and Zod schema validation",
      "Integrate REST/JSON APIs with loading, empty, retry, and error state handling",
      "Build secure Express endpoints and deploy fast mobile-first apps for SMEs & remote teams",
    ],
    lessonTopics: [
      {
        title: "Semantic HTML5, Accessibility & Responsive CSS Grid",
        content:
          "Modern web apps start with semantic structure (<header>, <main>, <nav>, <section>, <button> vs clickable <div>) and responsive layout primitives. Combine CSS Grid (`grid-template-columns: repeat(auto-fit, minmax(260px, 1fr))`) with Tailwind breakpoints (`sm:`, `md:`, `lg:`) and clamp() typography so layouts adapt from 360px budget Android phones to 1440px monitors without horizontal overflow.",
        takeaways: [
          "Design mobile-first for 360px screens before adding `md:` / `lg:` column enhancements",
          "Always pair inputs with `<label>` elements and preserve visible focus rings",
          "Use CSS Grid `auto-rows-fr` for equal-height card rows without fragile fixed heights",
        ],
        exercise:
          "Write responsive JSX/Tailwind markup for a 3-tier pricing grid that collapses cleanly on mobile without overflow.",
      },
      {
        title: "TypeScript Programming Fundamentals & Strict Modelling",
        content:
          "TypeScript catches whole classes of runtime `undefined` bugs before code ever ships. Master `interface` vs `type`, discriminated unions (`type ApiState<T> = { status: 'loading' } | { status: 'error'; message: string } | { status: 'success'; data: T }`), generics, `Array.prototype.reduce/map/filter`, and avoiding `any` with `unknown` + type narrowing.",
        takeaways: [
          "Model async UI with discriminated unions to make impossible states unrepresentable",
          "Use `unknown` + runtime guards or Zod instead of `any` on external API responses",
          "Keep domain models and pure calculation functions separate from React UI components",
        ],
        exercise:
          "Model a TypeScript Invoice interface and write a pure function calculating subtotal, 15% VAT, and EcoCash fee.",
      },
      {
        title: "React Architecture: Hooks, Derived State & Controlled Forms",
        content:
          "Keep React state minimal: store raw inputs and derive filtered lists or totals with `useMemo` instead of syncing duplicate `useEffect` state. Master `useState`, `useEffect` cleanup (AbortController / clearTimeout), custom hooks, and schema-driven form validation using Zod before network submission.",
        takeaways: [
          "Compute filtered/sorted arrays via `useMemo` rather than storing derived state copies",
          "Always clean up timers, subscriptions, and `fetch` AbortControllers inside `useEffect`",
          "Validate user forms with Zod and show field-level inline error messages",
        ],
        exercise:
          "Build a searchable, filterable job directory hook in React using `useMemo` and controlled query params.",
      },
      {
        title: "REST API Integration, Async Patterns & Resilient Error Handling",
        content:
          "Wrap `fetch()` in a typed helper that checks `res.ok`, parses JSON safely, surfaces meaningful server error messages, and prevents double-submissions with `disabled={isSubmitting}`. Handle slow 3G connections gracefully with loading skeletons, optimistic UI or clear toast feedback, and retry buttons.",
        takeaways: [
          "`fetch()` does not reject on HTTP 4xx/5xx — always inspect `if (!res.ok)` explicitly",
          "Disable submit buttons during inflight requests to prevent duplicate bookings or charges",
          "Provide explicit loading, empty, and retryable error states on every data view",
        ],
        exercise:
          "Write a typed `apiRequest<T>(url, options)` wrapper in TypeScript with timeout and structured error parsing.",
      },
      {
        title: "Backend Express Endpoints & Full-Stack Data Flow",
        content:
          "Connect your React frontend to a real Node/Express backend (`/api/*`). Keep all API keys, payment secrets, and database credentials strictly on the server in `process.env`, validate `req.body` on the backend as well as frontend, and return deterministic HTTP status codes (`200`, `201`, `400`, `401`, `404`, `500`).",
        takeaways: [
          "Never trust client-side validation alone; re-validate all payloads on the Express server",
          "Keep secrets exclusively in `process.env` and proxy external API calls through `/api/*`",
          "Use regex/clean routing for SPA fallbacks so `/api/*` 404s never return HTML",
        ],
        exercise:
          "Design an Express `POST /api/quotes` route that validates a client request and returns a structured JSON quote.",
      },
      {
        title: "Performance Optimization, Testing & Commercial Delivery",
        content:
          "Optimize Core Web Vitals for African mobile networks: lazy-load images, compress assets, code-split heavy routes, test critical business logic with Vitest, and run `tsc --noEmit` + `vite build` cleanly before shipping. Package business sites with SEO meta tags, WhatsApp click-to-chat, and monthly care retainers.",
        takeaways: [
          "Run `tsc --noEmit` and production build checks prior to every deployment",
          "Include `<title>`, OpenGraph meta tags, and fast WhatsApp lead capture for local SMEs",
          "Deliver staging review, documentation, and a 30-day bug warranty on client builds",
        ],
        exercise:
          "Write a 4-milestone Statement of Work and Vitest test plan for a $250 Zimbabwean SME booking web app.",
      },
    ],
    questions: [
      {
        q: "Why is mobile-first CSS especially critical for Zimbabwean web projects?",
        options: [
          "Desktop browsers do not support CSS",
          "Most users browse via smartphones on metered mobile data",
          "Images cannot load on laptops",
          "Google ignores desktop sites",
        ],
        answer: 1,
        explanation:
          "Mobile-first, lightweight pages convert far better where smartphones and mobile data dominate.",
      },
      {
        q: "What happens with `fetch('/api/orders')` when the server responds with HTTP 500 Internal Server Error?",
        options: [
          "`fetch()` automatically throws an exception",
          "`fetch()` resolves normally with `response.ok === false`, so you must check `res.ok` manually",
          "The browser retries 10 times silently",
          "`response.json()` returns `true`",
        ],
        answer: 1,
        explanation:
          "`fetch` only rejects on network failure, not HTTP 4xx/5xx status codes—always check `if (!res.ok)`.",
      },
      {
        q: "In React, why should filtered lists usually be computed with `useMemo` instead of stored in a second `useState` synced via `useEffect`?",
        options: [
          "useState cannot hold arrays",
          "Derived computation avoids extra render cycles and out-of-sync bugs",
          "useMemo saves data to a SQL database",
          "useEffect only runs once per day",
        ],
        answer: 1,
        explanation:
          "Deriving values directly from state during render eliminates redundant renders and synchronization bugs.",
      },
      {
        q: "Which TypeScript pattern safely models async loading, error, and loaded states without impossible combinations?",
        options: [
          "Three unrelated booleans with `any` data",
          "A discriminated union keyed by `status: 'loading' | 'error' | 'success'`",
          "Global window variables",
          "Casting everything with `as any`",
        ],
        answer: 1,
        explanation:
          "Discriminated unions let TypeScript narrow available fields per branch accurately.",
      },
      {
        q: "Which practice prevents silent UI failures during an API fetch?",
        options: [
          "Ignoring catch blocks",
          "Tracking loading, success, and error states explicitly",
          "Hardcoding fake success messages",
          "Reloading the browser tab on every click",
        ],
        answer: 1,
        explanation:
          "Explicit loading and error state handling keeps users informed and prevents broken flows.",
      },
      {
        q: "Where should secret API keys and payment credentials be accessed in a React + Express application?",
        options: [
          "Inside `src/App.tsx` so Vite bundles them",
          "Only on the Express server via `process.env` behind `/api/*` routes",
          "Inside `localStorage`",
          "Inside `index.html` comments",
        ],
        answer: 1,
        explanation:
          "Client bundles are public to any user; secrets belong strictly on the backend server.",
      },
      {
        q: "What makes a business website pitch compelling to a local SME owner?",
        options: [
          "Listing technical frameworks only",
          "Showing how WhatsApp lead capture, Google visibility, and fast quotes increase revenue",
          "Adding heavy 4K autoplay background videos",
          "Hiding contact details behind login",
        ],
        answer: 1,
        explanation:
          "Clients buy business outcomes: leads, trust, and easy customer bookings.",
      },
    ],
    projectPrompt:
      "Architect a full-stack React + TypeScript + Express booking & EcoCash quote application for a Zimbabwean solar installer or clinic: define your TypeScript interfaces, React state/hook plan, Express `/api/*` endpoints with Zod validation, error handling, and mobile performance strategy.",
  },
  {
    slug: "software-development",
    title: "Software Engineering, Backend APIs, Databases & Testing",
    skillName: "Software Development",
    category: "digital",
    difficulty: "Advanced",
    estimatedHours: 16,
    isPremium: true,
    priceUsd: 15,
    isPowerTrack: true,
    serviceCategorySlug: "development",
    introduction:
      "Deep 6-module software engineering specialization covering REST/JSON API architecture, PostgreSQL relational modelling, atomic financial transactions, authentication & RBAC security, automated testing, and resilient production systems.",
    objectives: [
      "Design clean, versioned REST API contracts with Zod validation and proper HTTP codes",
      "Model normalized PostgreSQL schemas, foreign keys, indexes, and ACID transactions",
      "Implement secure authentication, RBAC permissions, and server-side secret isolation",
      "Write automated unit and integration tests with Vitest for critical business rules",
      "Build idempotent payment/escrow workflows with structured logging and retry safety",
    ],
    lessonTopics: [
      {
        title: "REST API Contracts, Input Validation & Idempotency",
        content:
          "Production APIs treat every incoming payload as untrusted. Define strict Zod request schemas, enforce idempotency keys on payment/payout endpoints so network retries never double-charge a wallet, and return predictable JSON error envelopes (`{ error, code, details }`).",
        takeaways: [
          "Never trust client-side validation alone; validate types, bounds, and enums on the server",
          "Require idempotency keys on financial mutations so mobile retries are safe",
          "Return semantic HTTP status codes: 400 (bad input), 401 (unauth), 403 (forbidden), 409 (conflict)",
        ],
        exercise: "Write a Zod schema and Express route contract for creating an idempotent EcoCash payout.",
      },
      {
        title: "Relational Database Modelling, Indexing & ACID Transactions",
        content:
          "Wallet balances, bookings, and inventories must never drift under concurrency. Model append-only ledger tables (`wallet_ledger`) alongside foreign-key constraints, create composite B-Tree indexes on `(user_id, created_at DESC)`, and wrap debit + credit operations inside `BEGIN ... COMMIT` transactions with row-level locks (`SELECT ... FOR UPDATE`).",
        takeaways: [
          "Use parameterized SQL or ORM query builders (`$1`, Drizzle/Prisma) to eliminate SQL injection",
          "Store money in integer cents (or exact `NUMERIC(12,2)`) rather than floating-point numbers",
          "Wrap multi-table financial writes inside atomic database transactions",
        ],
        exercise: "Design SQL DDL tables for `wallets`, `escrow_holds`, and `ledger_entries` with constraints.",
      },
      {
        title: "Authentication, RBAC & Server Security Hardening",
        content:
          "Enforce authorization (`user.id === resource.ownerId` or role checks) on every backend route—never rely on hiding UI buttons alone. Hash passwords with Argon2/bcrypt, set `httpOnly; SameSite=Lax` cookies or short-lived Bearer JWTs, and keep all private keys in `process.env`.",
        takeaways: [
          "Check both authentication (who you are) and authorization (what you own) in API handlers",
          "Sanitize untrusted strings and avoid raw HTML injection (`dangerouslySetInnerHTML`)",
          "Rate-limit auth and AI endpoints to protect uptime and API quotas",
        ],
        exercise: "Write an Express middleware guard verifying JWT role claims and resource ownership.",
      },
      {
        title: "Automated Testing: Unit, Integration & Edge Cases",
        content:
          "Untested code breaks silently during refactors. Write fast Vitest unit tests for pure domain logic (fee calculation, skill-level progression, state machines) and HTTP integration tests covering boundary inputs, negative amounts, expired tokens, and duplicate submissions.",
        takeaways: [
          "Test edge cases explicitly: zero values, negative inputs, concurrent duplicates, and missing fields",
          "Keep core business rules in pure functions so they run in milliseconds without a browser",
        ],
        exercise: "Write 4 Vitest test cases for an escrow release calculator including failure cases.",
      },
      {
        title: "Concurrency, Rate Limiting & Exponential Backoff Retries",
        content:
          "Upstream payment gateways and AI APIs occasionally return 429 or 503. Wrap external calls in bounded exponential backoff retries (with jitter), enforce request timeouts using `AbortSignal.timeout()`, and surface clear actionable errors instead of hanging forever.",
        takeaways: [
          "Always set explicit timeouts on outbound `fetch` calls to third-party APIs",
          "Only retry transient errors (429, 503, network resets) — never retry 400 validation errors",
        ],
        exercise: "Implement a bounded retry helper in TypeScript for transient HTTP 503 responses.",
      },
      {
        title: "System Architecture, Observability & Technical Scoping",
        content:
          "Great senior engineers document architecture clearly before writing thousands of lines. Produce concise ADRs (Architecture Decision Records), structured JSON request logs (never logging passwords or API keys), health-check endpoints (`/api/health`), and milestone delivery plans.",
        takeaways: [
          "Log request latency and error codes without ever logging secrets or tokens",
          "Break complex enterprise projects into testable vertical slices shipped weekly",
        ],
        exercise: "Draft a 1-page Architecture Decision Record for a multi-tenant skills & hiring backend.",
      },
    ],
    questions: [
      {
        q: "Where must third-party API secrets (like payment or AI keys) live?",
        options: [
          "Inside React component state",
          "In server-side environment variables only",
          "In localStorage",
          "In public index.html meta tags",
        ],
        answer: 1,
        explanation:
          "Private keys must remain on the server so they are never exposed in client bundles.",
      },
      {
        q: "Why store monetary amounts as integer cents (or fixed NUMERIC) instead of JavaScript floating-point numbers?",
        options: [
          "Integers look nicer in CSS",
          "Binary floating point introduces rounding drift (e.g., 0.1 + 0.2 !== 0.3) in ledger totals",
          "Databases reject decimal numbers",
          "JSON does not support integers",
        ],
        answer: 1,
        explanation:
          "Exact integer cents or NUMERIC types guarantee zero rounding drift in accounting ledgers.",
      },
      {
        q: "Why use database transactions (`BEGIN ... COMMIT`) for wallet payouts?",
        options: [
          "To make CSS render faster",
          "To ensure debit and ledger insert succeed or roll back together",
          "To bypass authentication",
          "To skip validation",
        ],
        answer: 1,
        explanation:
          "Atomic transactions prevent partial updates and inconsistent balances.",
      },
      {
        q: "What is the purpose of an idempotency key on a `POST /api/payouts` endpoint?",
        options: [
          "To encrypt the user's password",
          "To ensure network retries of the exact same request never trigger duplicate payouts",
          "To bypass rate limiting",
          "To speed up image loading",
        ],
        answer: 1,
        explanation:
          "Idempotency keys guarantee at-most-once execution even on flaky mobile connections.",
      },
      {
        q: "Which practice prevents SQL injection vulnerabilities?",
        options: [
          "Concatenating `req.body.email` directly into SQL strings",
          "Using parameterized queries (`$1`, `$2`) or typed ORM query builders",
          "Hiding the database table names in CSS",
          "Validating only in React",
        ],
        answer: 1,
        explanation:
          "Parameterized queries separate SQL syntax from user-supplied data values.",
      },
      {
        q: "Which HTTP errors are safe to retry with exponential backoff?",
        options: [
          "400 Bad Request validation failures",
          "429 Too Many Requests and 503 Service Unavailable transient failures",
          "401 Unauthorized missing credentials",
          "403 Forbidden permission errors",
        ],
        answer: 1,
        explanation:
          "Retrying permanent 400/401/403 errors wastes resources, whereas 429/503 are transient.",
      },
      {
        q: "Which HTTP status code indicates invalid client input?",
        options: ["200", "400", "500", "301"],
        answer: 1,
        explanation: "400 Bad Request signals validation errors in the client payload.",
      },
    ],
    projectPrompt:
      "Design a complete backend specification for an EcoCash escrow and milestone payout system: include PostgreSQL tables (with integer cents and ledger constraints), Express REST endpoints, Zod schemas, idempotency protection, RBAC guards, and Vitest test scenarios.",
  },
  {
    slug: "python-programming",
    title: "Python Programming, APIs & Automation Engineering",
    skillName: "Python Programming",
    category: "digital",
    difficulty: "Beginner",
    estimatedHours: 14,
    isPowerTrack: true,
    serviceCategorySlug: "development",
    introduction:
      "Learn Python from scratch to build clean automation scripts, CSV/Excel data pipelines, REST API backends with FastAPI, and AI-powered business tools.",
    objectives: [
      "Master Python syntax, data structures (lists, dicts, sets), comprehensions, and type hints",
      "Write modular functions, error handling (`try/except`), and virtual environment workflows",
      "Parse CSV/JSON files and automate repetitive SME Excel/reporting tasks",
      "Build typed REST endpoints with FastAPI & Pydantic and write `pytest` unit tests",
    ],
    lessonTopics: [
      {
        title: "Python Foundations: Variables, Lists, Dicts & Clean Functions",
        content:
          "Write readable, Pythonic code using `def` functions with PEP 484 type annotations (`def calc_fee(amount: float) -> float:`), f-strings, list/dictionary comprehensions, and `pathlib.Path` for cross-platform file paths.",
        takeaways: [
          "Use dictionaries (`dict`) for O(1) lookups when aggregating records by ID or city",
          "Add type hints and docstrings to make functions self-documenting",
        ],
        exercise: "Write a Python function that groups a list of sales dicts by `city` and sums USD revenue.",
      },
      {
        title: "Files, CSV/JSON Pipelines & Defensive Error Handling",
        content:
          "Real business data is messy. Use Python's `csv.DictReader`, `json`, and `with open(..., encoding='utf-8')` context managers alongside specific `except (ValueError, KeyError)` handlers so bad rows get logged cleanly without crashing the whole pipeline.",
        takeaways: [
          "Always use `with open(...)` context managers so file handles close reliably",
          "Catch specific exceptions instead of bare `except:` blocks",
        ],
        exercise: "Write a script outline that reads messy CSV invoices, skips invalid rows, and outputs clean JSON.",
      },
      {
        title: "HTTP Requests, APIs & Business Automation Scripts",
        content:
          "Connect Python scripts to external APIs using `httpx`/`requests` with explicit timeouts (`timeout=10`), retry logic, and environment-variable secrets (`os.environ['API_KEY']`). Schedule daily sales summaries or stock alerts automatically.",
        takeaways: [
          "Always pass `timeout=` on HTTP requests so scripts never hang indefinitely",
          "Load secrets via `os.environ`, never hardcode keys inside `.py` files",
        ],
        exercise: "Design an automation script that fetches currency/order updates and formats a WhatsApp summary.",
      },
      {
        title: "FastAPI Backends, Pydantic Validation & Pytest",
        content:
          "Build fast Python web APIs using FastAPI and Pydantic `BaseModel` validation, automatic OpenAPI docs, and `pytest` unit tests verifying edge cases before shipping.",
        takeaways: [
          "Pydantic validates request types automatically and returns clear 422 errors",
          "Run `pytest` in CI before deploying backend services",
        ],
        exercise: "Write a FastAPI `POST /jobs` route with Pydantic validation and 2 `pytest` assertions.",
      },
      {
        title: "Object-Oriented Design & Clean Project Structure",
        content:
          "Organize growing Python projects with `venv`, `requirements.txt`/`pyproject.toml`, `@dataclass` domain models, and clean separation between `services/`, `models/`, and `tests/`.",
        takeaways: [
          "Isolate dependencies inside a virtual environment (`python -m venv .venv`)",
          "Prefer `@dataclass` for clean structured data records",
        ],
        exercise: "Structure a 4-file Python package for an SME inventory tracker.",
      },
      {
        title: "Packaging, Deployment & Monetizing Python Automation",
        content:
          "Sell $80–$400 automation scripts to logistics firms, clinics, and retailers—automating daily EcoCash reconciliation, PDF invoice generation, and data cleanup with clear README handover docs.",
        takeaways: [
          "Deliver clear `.env.example` and one-command run instructions for non-technical clients",
          "Include sample input/output fixtures so clients trust the automation",
        ],
        exercise: "Scope a $150 Python Excel-to-PDF invoicing tool for a Zimbabwean wholesaler.",
      },
    ],
    questions: [
      {
        q: "Why should you always open files with a `with open(...)` statement in Python?",
        options: [
          "It makes the file twice as large",
          "It guarantees the file handle is automatically closed even if an exception occurs",
          "Python forbids opening files otherwise",
          "It encrypts the text automatically",
        ],
        answer: 1,
        explanation: "Context managers ensure clean resource release on success or error.",
      },
      {
        q: "Which Python data structure provides fast O(1) key-value lookup for grouping totals by city?",
        options: ["tuple", "dict", "str", "float"],
        answer: 1,
        explanation: "Dictionaries map unique keys (like city names) to values in constant average time.",
      },
      {
        q: "Why pass `timeout=10` when calling an external API with `requests` or `httpx`?",
        options: [
          "To pause for 10 seconds after receiving a response",
          "To prevent the program from hanging forever if the remote server stalls",
          "To double download speed",
          "To skip SSL verification",
        ],
        answer: 1,
        explanation: "Explicit timeouts protect automation jobs from hanging indefinitely.",
      },
      {
        q: "What does Pydantic provide inside a FastAPI endpoint?",
        options: [
          "CSS styling",
          "Automatic runtime type validation and structured JSON error messages",
          "Database hosting",
          "Hardware drivers",
        ],
        answer: 1,
        explanation: "Pydantic validates incoming JSON against typed models before your handler runs.",
      },
      {
        q: "Where should API credentials be stored for a Python backend?",
        options: [
          "Hardcoded inside `main.py`",
          "In environment variables loaded via `os.environ`",
          "Inside `README.md`",
          "Inside `pytest` fixtures",
        ],
        answer: 1,
        explanation: "Environment variables keep credentials out of source control.",
      },
    ],
    projectPrompt:
      "Design a complete Python automation & FastAPI microservice that ingests daily EcoCash & cash POS CSV exports, validates records with Pydantic, flags discrepancies, and exposes summary endpoints with `pytest` tests.",
  },
  {
    slug: "data-analysis",
    title: "Data Analysis & Business Intelligence",
    skillName: "Data Analysis",
    category: "digital",
    difficulty: "Intermediate",
    estimatedHours: 8,
    serviceCategorySlug: "business",
    introduction:
      "Clean, analyze, and visualize business data using spreadsheets, SQL, and dashboards to help companies make profitable decisions.",
    objectives: [
      "Clean messy CSV/Excel datasets and remove duplicates",
      "Write SQL aggregations (GROUP BY, JOIN, HAVING) for reporting",
      "Turn raw sales numbers into executive KPI insights",
    ],
    lessonTopics: [
      {
        title: "Data Cleaning & Spreadsheet Mastery",
        content:
          "Before charting, standardize dates, trim whitespace, fix currency mismatches (USD vs ZiG), and audit missing values.",
        takeaways: ["Keep raw data untouched in a separate tab", "Document assumptions"],
        exercise: "Write a checklist for auditing a 500-row retail sales sheet.",
      },
      {
        title: "SQL Aggregations & KPI Dashboards",
        content:
          "Track Customer Acquisition Cost, Repeat Purchase Rate, and Gross Margin by branch so managers know which products actually drive profit.",
        takeaways: ["Pair every chart with one clear decision recommendation"],
        exercise: "Calculate top 3 profitable categories from sample store data.",
      },
    ],
    questions: [
      {
        q: "What should you do BEFORE building charts from a client's sales export?",
        options: [
          "Delete random rows",
          "Clean duplicates, standardize currencies/dates, and check nulls",
          "Pick bright 3D pie charts immediately",
          "Rename all columns to letters",
        ],
        answer: 1,
        explanation: "Dirty data produces misleading dashboards and bad business decisions.",
      },
      {
        q: "Which SQL clause summarizes revenue per city?",
        options: ["ORDER BY", "GROUP BY city", "DELETE FROM", "ALTER TABLE"],
        answer: 1,
        explanation: "GROUP BY aggregates rows into summary metrics per group.",
      },
      {
        q: "What makes a data report valuable to an employer?",
        options: [
          "50 unlabelled tables",
          "Clear KPIs paired with actionable business recommendations",
          "Complex jargon without conclusions",
          "Unformatted raw CSVs",
        ],
        answer: 1,
        explanation: "Decision-makers want clarity on what changed and what action to take next.",
      },
    ],
    projectPrompt:
      "Analyze a hypothetical 6-month multi-city retail sales dataset (Harare, Bulawayo, Mutare): explain your cleaning steps, key KPIs to compute, and 3 actionable recommendations.",
  },
  {
    slug: "digital-marketing",
    title: "Digital Marketing & Performance Ads",
    skillName: "Digital Marketing",
    category: "digital",
    difficulty: "Beginner",
    estimatedHours: 6,
    serviceCategorySlug: "marketing",
    introduction:
      "Drive real leads and sales with Meta Ads, Google Search visibility, WhatsApp funnels, and conversion copywriting.",
    objectives: [
      "Build full-funnel ad campaigns tailored to Zimbabwean buyers",
      "Optimize WhatsApp click-to-chat ads and track cost per lead",
      "Improve local SEO and Google Business Profiles",
    ],
    lessonTopics: [
      {
        title: "Offer Positioning & Copywriting",
        content:
          "People don't buy features; they buy outcomes. Lead with the pain point, prove trust with local testimonials, and give a frictionless WhatsApp or EcoCash CTA.",
        takeaways: ["Hook -> Proof -> Offer -> CTA framework"],
        exercise: "Write 2 Meta ad variations for a Harare solar installer.",
      },
      {
        title: "Meta Click-to-WhatsApp Campaigns & Analytics",
        content:
          "In Zimbabwe, Click-to-WhatsApp ads often outperform web checkout forms. Track Cost Per Conversation and Lead-to-Sale conversion rate weekly.",
        takeaways: ["Measure ROAS and CPA, not just vanity likes"],
        exercise: "Calculate break-even CPA for a $40 service with 50% margin.",
      },
    ],
    questions: [
      {
        q: "Which metric best measures whether a paid ad campaign is profitable?",
        options: [
          "Total page likes",
          "Cost per qualified lead and Return on Ad Spend (ROAS)",
          "Font size used in the banner",
          "Number of hashtags",
        ],
        answer: 1,
        explanation: "Leads and revenue generated vs ad spend determine real marketing ROI.",
      },
      {
        q: "Why do Click-to-WhatsApp ads perform strongly in African markets?",
        options: [
          "WhatsApp requires a desktop PC",
          "Buyers prefer direct conversation to confirm trust, stock, and EcoCash payment",
          "Websites are illegal",
          "They have zero cost",
        ],
        answer: 1,
        explanation: "Direct WhatsApp chats reduce buyer friction and build immediate trust.",
      },
      {
        q: "What is A/B testing?",
        options: [
          "Deleting old posts",
          "Comparing two versions of an ad/headline to see which converts better",
          "Buying followers",
          "Boosting every post blindly",
        ],
        answer: 1,
        explanation: "Controlled testing isolates what creative or copy drives better results.",
      },
    ],
    projectPrompt:
      "Create a $50/month digital marketing campaign plan for a local fashion boutique or training academy, including target audience, ad copy, WhatsApp funnel, and KPI targets.",
  },
  {
    slug: "social-media-management",
    title: "Social Media Management & Community Growth",
    skillName: "Social Media Management",
    category: "digital",
    difficulty: "Beginner",
    estimatedHours: 5,
    serviceCategorySlug: "marketing",
    introduction:
      "Plan content calendars, grow engaged communities on Instagram, TikTok, Facebook, and LinkedIn, and manage brand accounts for $30–$150/month.",
    objectives: [
      "Create 30-day multi-platform content calendars",
      "Balance educational, behind-the-scenes, social proof, and promotional posts",
      "Report monthly reach, engagement, and lead metrics cleanly",
    ],
    lessonTopics: [
      {
        title: "Content Pillars & Weekly Cadence",
        content:
          "Avoid posting only 'Buy Now' flyers. Use 40% educational tips, 25% client proof/reviews, 20% culture/process, and 15% direct offers.",
        takeaways: ["Batch-create 2 weeks of content in one session"],
        exercise: "Draft a 7-day content calendar for a dental clinic.",
      },
      {
        title: "Short-Form Reels/TikTok Hooks & Reporting",
        content:
          "Capture attention in the first 2 seconds with movement and a bold problem statement. Send clients a crisp monthly PDF summary.",
        takeaways: ["Hook visually in seconds 0–2", "Track saves, shares, and DMs"],
        exercise: "Write 3 short-form video hooks for a fitness coach.",
      },
    ],
    questions: [
      {
        q: "Why should a brand avoid posting only sales flyers every day?",
        options: [
          "Algorithms penalize low-engagement repetitive ads and followers tune out",
          "Flyers cannot be uploaded on Mondays",
          "Social media bans prices",
          "Text captions are not allowed",
        ],
        answer: 0,
        explanation: "Value-driven content builds trust and algorithmic reach before selling.",
      },
      {
        q: "What is the most important part of a TikTok or Instagram Reel?",
        options: [
          "A 10-second fade-in logo",
          "The first 2-second hook that stops scrolling",
          "Posting at 3am only",
          "Using 40 hashtags",
        ],
        answer: 1,
        explanation: "Retention in the first 2 seconds determines distribution.",
      },
      {
        q: "How do you retain a $50/month social media client long term?",
        options: [
          "Never send reports",
          "Send monthly analytics showing reach, DMs/leads, and next month's plan",
          "Copy competitor watermarks",
          "Ignore comments",
        ],
        answer: 1,
        explanation: "Consistent reporting proves ROI and keeps retainers renewed.",
      },
    ],
    projectPrompt:
      "Submit a 2-week social media content calendar and sample monthly client report structure for a Zimbabwean restaurant or salon.",
  },
  {
    slug: "video-editing",
    title: "Video Editing & Short-Form Storytelling",
    skillName: "Video Editing",
    category: "digital",
    difficulty: "Beginner",
    estimatedHours: 7,
    serviceCategorySlug: "video",
    introduction:
      "Edit crisp reels, YouTube videos, event highlights, and product promos using CapCut, Premiere Pro, or DaVinci Resolve.",
    objectives: [
      "Cut cleanly on action and pace edits with J-cuts and L-cuts",
      "Balance dialogue audio, background music, and dynamic captions",
      "Deliver vertical (9:16) and horizontal (16:9) exports properly",
    ],
    lessonTopics: [
      {
        title: "Pacing, Cuts & Audio Mixing",
        content:
          "Viewers forgive average video faster than bad audio. Normalize voice to -6dB to -12dB and duck music to -22dB underneath speech.",
        takeaways: ["Cut dead air and filler pauses", "Use J-cuts for smooth flow"],
        exercise: "Describe how you would edit a 60-second client testimonial.",
      },
      {
        title: "Motion Captions, Colour & Export Settings",
        content:
          "Burn in readable subtitles for muted mobile viewers, apply basic colour correction, and export H.264 MP4 at 1080p.",
        takeaways: ["Keep text inside 9:16 UI safe zones"],
        exercise: "List optimal export bitrates for Instagram Reels vs YouTube.",
      },
    ],
    questions: [
      {
        q: "Which factor most quickly ruins viewer retention in a talking-head video?",
        options: [
          "Subtitles",
          "Poor, muffled, or echoing audio with loud background music",
          "Clean jump cuts",
          "1080p export",
        ],
        answer: 1,
        explanation: "Clear voice audio is foundational to watchable video.",
      },
      {
        q: "What aspect ratio is standard for TikTok and Instagram Reels?",
        options: ["16:9", "9:16 vertical", "4:3", "21:9"],
        answer: 1,
        explanation: "9:16 fills mobile vertical screens.",
      },
      {
        q: "Why add burned-in captions to promo videos?",
        options: [
          "To increase file size",
          "Many mobile users watch on mute in public or transport",
          "It replaces audio completely",
          "Cameras require it",
        ],
        answer: 1,
        explanation: "Captions capture muted scrollers and boost watch time.",
      },
    ],
    projectPrompt:
      "Write a detailed shot-by-shot editing breakdown (pacing, audio levels, captions, B-roll, and colour grading) for a 45-second promotional reel for a local business.",
  },
  {
    slug: "ai-tools-automation",
    title: "AI Tools & Business Workflow Automation",
    skillName: "AI Tools & Automation",
    category: "digital",
    difficulty: "Intermediate",
    estimatedHours: 6,
    serviceCategorySlug: "development",
    introduction:
      "Use generative AI, prompt engineering, and no-code workflow automation to 10x productivity for businesses and clients.",
    objectives: [
      "Write structured prompts with role, context, constraints, and examples",
      "Automate lead follow-ups, invoicing, and content workflows",
      "Audit AI outputs for accuracy, ethics, and brand voice",
    ],
    lessonTopics: [
      {
        title: "Structured Prompt Engineering",
        content:
          "Generic prompts give generic output. Specify Role, Audience, Format, Constraints, and Verification criteria.",
        takeaways: ["Always verify facts, prices, and legal claims before publishing"],
        exercise: "Write a reusable prompt template for generating product descriptions.",
      },
      {
        title: "SME Workflow Automation",
        content:
          "Connect web forms -> Google Sheets -> WhatsApp/email notifications so small businesses never miss a customer inquiry.",
        takeaways: ["Start by automating repetitive 10-minute daily tasks"],
        exercise: "Map an automated customer onboarding flow for a freelancer.",
      },
    ],
    questions: [
      {
        q: "What are the key elements of an effective business prompt?",
        options: [
          "One vague word",
          "Role, context, specific task, constraints, and desired output format",
          "Typing in all caps",
          "Repeating the same word 5 times",
        ],
        answer: 1,
        explanation: "Structured context dramatically improves precision and usability.",
      },
      {
        q: "Why must a professional always review AI-generated deliverables before sending to a client?",
        options: [
          "AI can hallucinate facts or miss local cultural/business nuances",
          "AI cannot write English",
          "Clients forbid editing",
          "Files corrupt automatically",
        ],
        answer: 0,
        explanation: "Human review guarantees accuracy, quality, and accountability.",
      },
      {
        q: "Which workflow is ideal for automation?",
        options: [
          "High-volume repetitive form-to-sheet-to-notification tasks",
          "In-person plumbing repair",
          "One-off personal apologies",
          "Physical carpentry",
        ],
        answer: 0,
        explanation: "Structured digital triggers and notifications yield immediate time savings.",
      },
    ],
    projectPrompt:
      "Design an AI-assisted workflow for a Zimbabwean real estate agency or e-commerce store that handles inquiries, drafts listings, and tracks leads without losing human oversight.",
  },
  {
    slug: "ui-ux-design",
    title: "UI/UX Design Systems, Figma Prototyping & Product Architecture",
    skillName: "UI/UX Design",
    category: "digital",
    difficulty: "Intermediate",
    estimatedHours: 12,
    isPowerTrack: true,
    serviceCategorySlug: "design",
    introduction:
      "5-module product design studio covering user discovery, information architecture, Figma Auto Layout & component variants, semantic 8pt design tokens, interactive state flows, and engineering handoff specs.",
    objectives: [
      "Conduct rapid user interviews, map task flows, and eliminate onboarding friction",
      "Wireframe responsive mobile and desktop screens with WCAG AA contrast and 44px touch targets",
      "Build scalable Figma component libraries with Auto Layout, Variants, and 8pt spacing tokens",
      "Design complete UI state machines (default, hover, loading skeleton, empty, validation error)",
      "Deliver developer-ready Figma specs, interactive prototypes, and usability test reports",
    ],
    lessonTopics: [
      {
        title: "User Discovery, Jobs-to-be-Done & Information Architecture",
        content:
          "Great UX solves real workflow friction before a single pixel is styled. Interview 5 target users about how they currently complete a task (e.g., paying a trader via EcoCash or booking a plumber), map the end-to-end user journey, remove redundant form fields, and structure clear navigation hierarchies.",
        takeaways: [
          "Fix flow confusion in task diagrams and low-fidelity wireframes where changes cost 10x less than in code",
          "Group screens around clear user intents rather than internal company org charts",
          "Write microcopy in plain language tailored to mobile users",
        ],
        exercise: "Map a frictionless 4-step EcoCash checkout and receipt verification flow with fallback paths.",
      },
      {
        title: "Wireframing, Mobile Ergonomics & WCAG Accessibility",
        content:
          "Design thumb-friendly mobile screens for 360px–430px viewports first. Enforce minimum 44x44px tap targets, >= 4.5:1 text contrast (WCAG AA), visible focus indicators for keyboard navigation, and 16px minimum body copy on mobile forms to avoid iOS/Android auto-zoom annoyance.",
        takeaways: [
          "Use >= 44px interactive targets and comfortable 8px–12px spacing between adjacent buttons",
          "Never rely on colour alone to communicate errors or required statuses—pair with icons and text",
          "Test contrast in greyscale to verify visual hierarchy survives low-brightness outdoor sun",
        ],
        exercise: "Audit 5 screens of an existing local app for tap target size, label clarity, and contrast ratios.",
      },
      {
        title: "Figma Auto Layout, 8pt Spacing Grids & Component Variants",
        content:
          "Move beyond static rectangles to production-grade Figma systems. Build frames using Auto Layout (`hug`, `fill container`, `fixed`) with strict 4pt/8pt padding and gap scales, define reusable colour/type Variables (semantic tokens like `bg-surface`, `text-muted`, `border-subtle`), and organize button/card Variants by size and state.",
        takeaways: [
          "Use Auto Layout + `Fill container` so cards resize cleanly across mobile and desktop breakpoints",
          "Name design tokens by semantic role (`surface/primary`, `status/error`) rather than raw hex names",
          "Keep components clean with zero hardcoded nested overrides that break updates",
        ],
        exercise: "Architect a Figma button & job-card component set with Primary, Secondary, Disabled, and Loading variants.",
      },
      {
        title: "Interactive Prototyping, Edge Cases & UI State Machines",
        content:
          "Static happy-path mockups fail engineers during implementation. Every real screen needs five explicit states: Initial/Empty (with clear next action), Loading (skeleton layout matching content height), Populated (handling 1-line and 3-line long names), Partial/Network Retry Error, and Success Confirmation.",
        takeaways: [
          "Always design empty states, loading skeletons, long-text truncation, and offline error banners",
          "Link interactive Figma Smart Animate / Overlay prototypes to validate transitions before coding",
          "Keep modal dialogs focused on a single decision with unmistakable Cancel/Confirm actions",
        ],
        exercise: "Define spacing, typography, and all 5 UI states for a freelancer booking search screen.",
      },
      {
        title: "Usability Testing & Engineering Handoff Specs",
        content:
          "Run 5-user moderated usability tests: give realistic tasks without hinting where to click, record hesitation points, and iterate. Package final Figma files with clean page organization (`Cover`, `Tokens`, `Components`, `Mobile`, `Desktop`), redlined spacing notes, SVG icon exports, and clickable prototype links for developers.",
        takeaways: [
          "Measure task completion rate and hesitation points rather than asking users if they 'like' the colours",
          "Organize Figma pages cleanly so frontend engineers can inspect CSS/Tailwind spacing immediately",
          "Validate final staging builds alongside developers to catch alignment or state regressions",
        ],
        exercise: "Write a 5-task usability test script and developer handoff checklist for a gig marketplace MVP.",
      },
    ],
    questions: [
      {
        q: "Why create low-fidelity wireframes before high-fidelity visual mockups?",
        options: [
          "To test layout, hierarchy, and user flow quickly without getting distracted by colours",
          "Because Figma lacks colour tools",
          "Clients prefer grey boxes permanently",
          "It is required by web browsers",
        ],
        answer: 0,
        explanation: "Wireframes validate usability and information architecture rapidly at minimal cost.",
      },
      {
        q: "What important UI states do beginners most often forget to design alongside the happy path?",
        options: [
          "Logo size",
          "Empty states, loading skeletons, long-text edge cases, and error feedback",
          "App icon drop shadow",
          "Splash screen gradients",
        ],
        answer: 1,
        explanation: "Real products frequently encounter empty lists, slow mobile networks, long names, and API errors.",
      },
      {
        q: "What minimum touch target size is recommended for comfortable mobile buttons?",
        options: ["12x12px", "44x44px", "8x8px", "100x10px"],
        answer: 1,
        explanation: "At least 44x44px ensures reliable tapping on smartphones without mis-taps.",
      },
      {
        q: "In Figma, why should you build cards and forms with Auto Layout (`Fill container` / `Hug contents`)?",
        options: [
          "It automatically writes backend SQL",
          "Layouts adapt cleanly when text length changes or frames resize across breakpoints",
          "It disables colour styles",
          "It locks elements in absolute pixel positions",
        ],
        answer: 1,
        explanation: "Auto Layout mirrors CSS Flexbox behavior, preventing overlaps and simplifying responsive design and dev handoff.",
      },
      {
        q: "Why are semantic design tokens (e.g., `surface-card`, `text-danger`) preferred over naming styles `blue-1` or `red-500`?",
        options: [
          "Semantic names communicate UI intent and allow theme/dark-mode updates without renaming every screen",
          "Hex codes do not work in browsers",
          "Semantic tokens reduce image file size",
          "Figma disallows colour names",
        ],
        answer: 0,
        explanation: "Semantic tokens decouple visual palette changes from component meaning.",
      },
      {
        q: "What is the best practice during a 5-user usability test session?",
        options: [
          "Show users exactly which button to click so they finish fast",
          "Give realistic scenario tasks, stay quiet, and observe where users hesitate or misinterpret labels",
          "Only test with the design team",
          "Ask users to design new icons",
        ],
        answer: 1,
        explanation: "Unassisted task observation reveals genuine mental-model mismatches and unclear copy.",
      },
    ],
    projectPrompt:
      "Design the complete UX & UI system specification (user flow, 8pt token palette, Auto Layout component list, and empty/loading/error screen states) for a Zimbabwean mobile micro-savings or gig booking app.",
  },

  // ================= BUSINESS SKILLS (8) =================
  {
    slug: "entrepreneurship",
    title: "Entrepreneurship & Lean Venture Building",
    skillName: "Entrepreneurship",
    category: "business",
    difficulty: "Beginner",
    estimatedHours: 6,
    serviceCategorySlug: "business",
    introduction:
      "Validate business ideas cheaply, find your first 10 paying customers, price profitably, and register/operate sustainably in Zimbabwe and Africa.",
    objectives: [
      "Validate demand with pre-orders and MVPs before spending capital",
      "Calculate unit economics, break-even, and cashflow buffer",
      "Build repeatable customer acquisition channels",
    ],
    lessonTopics: [
      {
        title: "Problem Validation & Minimum Viable Offer",
        content:
          "Never rent an office or buy heavy inventory before 5 customers have paid for a prototype. Test demand via WhatsApp, community groups, and pre-orders.",
        takeaways: ["Revenue validates faster than compliments from friends"],
        exercise: "Draft a 48-hour validation test for a service business.",
      },
      {
        title: "Unit Economics & Cashflow Discipline",
        content:
          "Separate personal and business EcoCash/bank wallets from day one. Know your gross margin per sale and reinvest profits steadily.",
        takeaways: ["Cashflow kills more startups than lack of ideas"],
        exercise: "Calculate break-even units for a $120/month business.",
      },
    ],
    questions: [
      {
        q: "What is the best early proof that customers actually want your product?",
        options: [
          "Friends saying it is a cool idea",
          "Customers paying or placing deposits for an MVP",
          "Buying an expensive logo",
          "Printing 1,000 business cards",
        ],
        answer: 1,
        explanation: "Paid demand proves genuine willingness to pay.",
      },
      {
        q: "Why must founders separate business cash from personal spending?",
        options: [
          "To hide money from customers",
          "To track true profitability, pay suppliers, and avoid draining working capital",
          "Banks prohibit small businesses",
          "It doubles revenue automatically",
        ],
        answer: 1,
        explanation: "Mixing funds obscures whether the business is actually making or losing money.",
      },
      {
        q: "What is a Minimum Viable Product (MVP)?",
        options: [
          "The most expensive final factory version",
          "The simplest working version that delivers core value and tests market demand",
          "A 50-page theoretical plan",
          "A free giveaway forever",
        ],
        answer: 1,
        explanation: "An MVP maximizes validated learning with minimal upfront capital.",
      },
    ],
    projectPrompt:
      "Present a 1-page lean venture plan for a practical Zimbabwean business (problem, target customer, MVP test, pricing, unit economics, and first 10 customers plan).",
  },
  {
    slug: "bookkeeping",
    title: "Small Business Bookkeeping & Ledger Systems",
    skillName: "Bookkeeping",
    category: "business",
    difficulty: "Beginner",
    estimatedHours: 6,
    serviceCategorySlug: "business",
    introduction:
      "Maintain accurate daily cashbooks, track receivables/payables, reconcile EcoCash and bank statements, and offer bookkeeping services to SMEs.",
    objectives: [
      "Record daily income, expenses, and receipts accurately",
      "Reconcile EcoCash merchant, cash drawer, and bank balances",
      "Prepare clean monthly income and expense summaries",
    ],
    lessonTopics: [
      {
        title: "Double-Entry Basics & Daily Cashbooks",
        content:
          "Every transaction affects two accounts. Log date, voucher/receipt number, category, currency (USD/ZiG), and payment method consistently.",
        takeaways: ["Reconcile cash & mobile money daily, never once a year"],
        exercise: "Categorize 10 sample shop transactions into Assets, Liabilities, Income, or Expenses.",
      },
      {
        title: "Accounts Receivable & Reconciliations",
        content:
          "Track who owes the business and follow up gently before invoices age past 30 days. Match every bank/EcoCash line to an invoice or receipt.",
        takeaways: ["Profit on paper means little if debtors never pay"],
        exercise: "Create an aged receivables tracker template.",
      },
    ],
    questions: [
      {
        q: "How often should a busy retail shop reconcile its cash and EcoCash records?",
        options: ["Once a year", "Daily or at every shift close", "Only when audited", "Never"],
        answer: 1,
        explanation: "Daily reconciliation catches errors, missing receipts, or leakage immediately.",
      },
      {
        q: "What is Accounts Receivable?",
        options: [
          "Money the business owes suppliers",
          "Money customers owe the business for delivered goods/services",
          "Owner's personal savings",
          "Electricity bills",
        ],
        answer: 1,
        explanation: "Receivables represent unpaid customer invoices.",
      },
      {
        q: "Why keep digital photos of paper receipts?",
        options: [
          "Thermal till slips fade quickly and audit trails require proof",
          "For decoration",
          "To slow down spreadsheets",
          "Receipts are never needed",
        ],
        answer: 0,
        explanation: "Digital backups preserve proof for tax and client audits.",
      },
    ],
    projectPrompt:
      "Design a complete weekly bookkeeping & EcoCash reconciliation workflow for a local hardware or grocery business, including sample ledger columns and error checks.",
  },
  {
    slug: "accounting",
    title: "Practical Accounting & Financial Statements",
    skillName: "Accounting",
    category: "business",
    difficulty: "Intermediate",
    estimatedHours: 8,
    serviceCategorySlug: "business",
    introduction:
      "Read and prepare Income Statements, Balance Sheets, and Cash Flow Statements, plus manage tax compliance and multi-currency reporting.",
    objectives: [
      "Prepare Profit & Loss, Balance Sheet, and Cash Flow statements",
      "Understand accrual vs cash accounting and depreciation",
      "Advise SMEs on working capital and tax readiness",
    ],
    lessonTopics: [
      {
        title: "The Three Core Financial Statements",
        content:
          "Income Statement shows profitability over time; Balance Sheet shows Assets = Liabilities + Equity at a point in time; Cash Flow tracks actual liquidity.",
        takeaways: ["A profitable business can still run out of cash if inventory or receivables tie it up"],
        exercise: "Trace how buying equipment on credit affects all three statements.",
      },
      {
        title: "Multi-Currency & Tax Compliance",
        content:
          "Record transactions at the spot rate on the transaction date and keep separated VAT/PAYE schedules ready before statutory deadlines.",
        takeaways: ["Separate tax collected from spendable operating revenue"],
        exercise: "Outline a monthly statutory compliance checklist for a 5-person SME.",
      },
    ],
    questions: [
      {
        q: "Which equation defines the Balance Sheet?",
        options: [
          "Revenue - Expenses = Cash",
          "Assets = Liabilities + Equity",
          "Sales x Margin = Profit",
          "Cash + Debt = Revenue",
        ],
        answer: 1,
        explanation: "Assets are always funded by liabilities plus owner's equity.",
      },
      {
        q: "How can a profitable business face a cash crisis?",
        options: [
          "Too much cash in the bank",
          "Cash tied up in unpaid customer invoices and slow inventory",
          "Zero expenses",
          "Paying suppliers late",
        ],
        answer: 1,
        explanation: "Accrual profit differs from cash timing.",
      },
      {
        q: "What does depreciation represent?",
        options: [
          "Cash paid daily to staff",
          "Allocating the cost of a long-term asset over its useful life",
          "Bank interest earned",
          "Sales discounts",
        ],
        answer: 1,
        explanation: "Depreciation matches asset wear-and-tear against revenue over time.",
      },
    ],
    projectPrompt:
      "Explain how you would prepare month-end financial statements for a growing Zimbabwean logistics company operating in USD and local currency, highlighting key controls.",
  },
  {
    slug: "business-management",
    title: "Business Management & Operations Leadership",
    skillName: "Business Management",
    category: "business",
    difficulty: "Intermediate",
    estimatedHours: 7,
    serviceCategorySlug: "business",
    introduction:
      "Run teams smoothly with Standard Operating Procedures (SOPs), inventory controls, KPI tracking, and supplier management.",
    objectives: [
      "Write clear SOPs so operations don't depend on one person",
      "Set weekly team KPIs and accountability check-ins",
      "Control stock shrinkage and vendor reliability",
    ],
    lessonTopics: [
      {
        title: "SOPs & Operational Consistency",
        content:
          "Document opening/closing checklists, quality standards, and customer escalation steps so new staff onboard in days.",
        takeaways: ["Systems scale; heroics burn out"],
        exercise: "Write a 6-step opening SOP for a retail shop or agency.",
      },
      {
        title: "People, Inventory & Vendor Control",
        content:
          "Measure output fairly, run weekly 15-minute standups, and keep backup suppliers for critical inputs.",
        takeaways: ["Inspect what you expect"],
        exercise: "Define 4 weekly KPIs for a service delivery team.",
      },
    ],
    questions: [
      {
        q: "Why are Standard Operating Procedures (SOPs) critical for growing businesses?",
        options: [
          "They make work slower",
          "They ensure consistent quality and easier staff training",
          "They replace all managers",
          "Only factories use them",
        ],
        answer: 1,
        explanation: "SOPs turn tribal knowledge into repeatable team execution.",
      },
      {
        q: "What reduces single-supplier risk?",
        options: [
          "Never checking prices",
          "Maintaining qualified backup vendors and clear SLAs",
          "Paying upfront without contracts",
          "Eliminating inventory records",
        ],
        answer: 1,
        explanation: "Qualified alternates protect continuity if a supplier delays.",
      },
      {
        q: "What makes a team KPI effective?",
        options: [
          "Vague wishes like 'work harder'",
          "Specific, measurable weekly targets linked to customer outcomes",
          "Changing targets daily",
          "Secret metrics staff never see",
        ],
        answer: 1,
        explanation: "Clear measurable KPIs align daily effort with business goals.",
      },
    ],
    projectPrompt:
      "Create an operational turnaround plan for a 10-person service business experiencing missed deadlines and stock losses, covering SOPs, KPIs, and team accountability.",
  },
  {
    slug: "sales",
    title: "Consultative Sales & B2B/B2C Closing",
    skillName: "Sales",
    category: "business",
    difficulty: "Beginner",
    estimatedHours: 5,
    serviceCategorySlug: "business",
    introduction:
      "Master prospecting, discovery questions, objection handling, WhatsApp follow-ups, and closing deals ethically.",
    objectives: [
      "Qualify prospects with discovery questions before pitching",
      "Handle price and trust objections without discounting wildly",
      "Follow up systematically using a simple CRM pipeline",
    ],
    lessonTopics: [
      {
        title: "Discovery Before Pitching",
        content:
          "Ask about the buyer's timeline, pain, and cost of inaction before quoting. Tailored offers close 3x better than generic price lists.",
        takeaways: ["Listen 70%, talk 30% on discovery calls"],
        exercise: "Write 5 discovery questions for a business needing a website or marketing.",
      },
      {
        title: "Objection Handling & Follow-Up Cadence",
        content:
          "80% of deals close after the 3rd–5th polite, value-adding follow-up. Address 'too expensive' by tying price to ROI or offering phased scope.",
        takeaways: ["Never cut price without adjusting scope"],
        exercise: "Draft a 3-message WhatsApp follow-up sequence.",
      },
    ],
    questions: [
      {
        q: "What should a skilled salesperson do when a client says 'Your price is too high'?",
        options: [
          "Cut the price by 60% immediately",
          "Clarify value/ROI or adjust project scope to match their budget",
          "Argue angrily",
          "End the call abruptly",
        ],
        answer: 1,
        explanation: "Adjusting scope or demonstrating ROI protects margins and professionalism.",
      },
      {
        q: "Why ask discovery questions before presenting your solution?",
        options: [
          "To stall for time",
          "To understand exact needs and frame your solution around their priorities",
          "Because scripts prohibit pricing",
          "To avoid listening",
        ],
        answer: 1,
        explanation: "Tailored proposals resonate far more than one-size-fits-all pitches.",
      },
      {
        q: "Where are most B2B deals lost?",
        options: [
          "Lack of polite, structured follow-up after the initial quote",
          "Sending clear proposals",
          "Asking for the sale",
          "Delivering on time",
        ],
        answer: 0,
        explanation: "Consistent follow-up keeps momentum while buyers compare options.",
      },
    ],
    projectPrompt:
      "Write a complete outreach script, 5 discovery questions, 2 objection responses, and a 3-step WhatsApp follow-up sequence for selling a $100 freelance package.",
  },
  {
    slug: "customer-service",
    title: "Customer Service Excellence & Retention",
    skillName: "Customer Service",
    category: "business",
    difficulty: "Beginner",
    estimatedHours: 4,
    serviceCategorySlug: "business",
    introduction:
      "Turn first-time buyers into loyal repeat advocates through fast response times, empathy, de-escalation, and post-delivery care.",
    objectives: [
      "Handle upset customers using Listen-Acknowledge-Solve-Confirm",
      "Set clear response-time SLAs across WhatsApp, phone, and email",
      "Collect 5-star reviews and referrals naturally",
    ],
    lessonTopics: [
      {
        title: "De-escalation & Active Listening",
        content:
          "When a client is frustrated, validate their concern without defensiveness, take ownership of next steps, and give an exact timeline.",
        takeaways: ["Speed and clarity beat robotic apologies"],
        exercise: "Rewrite an abrupt defensive reply into a calm solution-focused response.",
      },
      {
        title: "Retention & Referral Loops",
        content:
          "Check in 48 hours after service delivery to confirm satisfaction and invite feedback or referrals.",
        takeaways: ["Keeping an existing client costs 5x less than finding a new one"],
        exercise: "Draft a post-delivery WhatsApp check-in message.",
      },
    ],
    questions: [
      {
        q: "What is the best first step when handling an angry customer complaint?",
        options: [
          "Blame another department",
          "Listen without interrupting and acknowledge their frustration clearly",
          "Ignore the message for 3 days",
          "Offer nothing and close the ticket",
        ],
        answer: 1,
        explanation: "Empathy and acknowledgment lower tension so solutions can be heard.",
      },
      {
        q: "Why follow up 48 hours after completing a job?",
        options: [
          "To spam the buyer",
          "To verify satisfaction, fix minor issues early, and earn 5-star reviews",
          "To demand tips",
          "It is unnecessary",
        ],
        answer: 1,
        explanation: "Proactive follow-up drives repeat bookings and referrals.",
      },
      {
        q: "What builds strongest trust in communication?",
        options: [
          "Overpromising impossible timelines",
          "Setting realistic timelines and updating early if delays occur",
          "Turning off notifications",
          "Using copy-paste templates that ignore the question",
        ],
        answer: 1,
        explanation: "Honest expectation management prevents disappointment.",
      },
    ],
    projectPrompt:
      "Write a customer service playbook covering a 15-minute WhatsApp SLA, handling a delayed delivery complaint, and requesting verified reviews.",
  },
  {
    slug: "financial-literacy",
    title: "Personal & Freelancer Financial Literacy",
    skillName: "Financial Literacy",
    category: "business",
    difficulty: "Beginner",
    estimatedHours: 4,
    serviceCategorySlug: "business",
    introduction:
      "Budget irregular freelance income, build emergency reserves, avoid predatory debt, and reinvest earnings into income-producing assets.",
    objectives: [
      "Apply the 50/30/20 or freelancer baseline budget on variable income",
      "Build a 3-month operating & personal emergency reserve",
      "Evaluate productive debt vs destructive consumer debt",
    ],
    lessonTopics: [
      {
        title: "Managing Variable Freelance Income",
        content:
          "Pay yourself a fixed base salary from your EcoCash/business wallet and sweep surplus months into a buffer for quiet weeks.",
        takeaways: ["Budget based on your lowest typical month, not your best week"],
        exercise: "Allocate a $400 monthly freelance income across needs, tax/tools, savings, and growth.",
      },
      {
        title: "Saving, Credit & Reinvesting in Skills/Tools",
        content:
          "Borrow only for assets that generate higher cashflow than the interest cost. Prioritize tools and certifications that increase your hourly rate.",
        takeaways: ["Skills and tools compound income far faster than impulse purchases"],
        exercise: "Compare ROI of buying a $120 tool that adds $60/month revenue.",
      },
    ],
    questions: [
      {
        q: "How should a freelancer budget when monthly income fluctuates?",
        options: [
          "Spend everything during high months",
          "Base fixed expenses on conservative baseline income and save surplus in high months",
          "Take high-interest loans for lifestyle",
          "Never track expenses",
        ],
        answer: 1,
        explanation: "Smoothing variable income prevents cash crunches during slow weeks.",
      },
      {
        q: "When does business borrowing make financial sense?",
        options: [
          "For luxury parties",
          "When expected net return reliably exceeds financing cost with clear repayment cashflow",
          "Never under any condition",
          "To pay off another high-interest consumption loan indefinitely",
        ],
        answer: 1,
        explanation: "Productive credit funds revenue-generating capacity.",
      },
      {
        q: "What should happen first when you receive a project payout?",
        options: [
          "Set aside materials/tax/savings allocations before discretionary spending",
          "Spend 100% immediately",
          "Delete the transaction record",
          "Stop marketing",
        ],
        answer: 0,
        explanation: "Paying obligations and reserves first protects long-term stability.",
      },
    ],
    projectPrompt:
      "Create a 90-day personal and business cash allocation plan for a freelancer earning $350/month via EcoCash, detailing emergency buffer, tool reinvestment, and savings.",
  },
  {
    slug: "project-management",
    title: "Project Management & Delivery Systems",
    skillName: "Project Management",
    category: "business",
    difficulty: "Intermediate",
    estimatedHours: 6,
    serviceCategorySlug: "business",
    introduction:
      "Deliver client and company projects on time and within budget using milestones, risk logs, Agile boards, and clear stakeholder updates.",
    objectives: [
      "Break large projects into measurable milestones and deliverables",
      "Identify scope creep early and manage change requests",
      "Run weekly status updates that keep clients confident",
    ],
    lessonTopics: [
      {
        title: "Scoping, Milestones & WBS",
        content:
          "Define what is IN scope and OUT of scope in writing. Split delivery into 3–4 milestone checkpoints tied to client sign-off.",
        takeaways: ["Ambiguous scope is the #1 cause of client disputes"],
        exercise: "Break a 4-week office renovation or website build into 4 milestones.",
      },
      {
        title: "Risk Mitigation & Change Control",
        content:
          "Track dependencies (client content delays, load-shedding, supplier lead times) and flag risks 48 hours before deadlines slip.",
        takeaways: ["Use a simple Kanban board: Backlog -> Doing -> Review -> Done"],
        exercise: "Write a polite change-order message for an out-of-scope client request.",
      },
    ],
    questions: [
      {
        q: "What is 'scope creep'?",
        options: [
          "Finishing early",
          "Uncontrolled extra work added after agreement without adjusting budget or timeline",
          "Using Kanban cards",
          "Testing a product",
        ],
        answer: 1,
        explanation: "Scope creep erodes margins and causes missed deadlines unless managed via change requests.",
      },
      {
        q: "How should you communicate an unavoidable delay?",
        options: [
          "Go silent until the deadline passes",
          "Notify early with the reason, mitigation steps, and revised delivery date",
          "Blame the client",
          "Mark incomplete work as finished",
        ],
        answer: 1,
        explanation: "Proactive transparency preserves client trust.",
      },
      {
        q: "Why tie payments to milestones on larger projects?",
        options: [
          "To confuse accounting",
          "To align cashflow with verified progress for both client and worker",
          "To avoid contracts",
          "To double the budget",
        ],
        answer: 1,
        explanation: "Milestone payments reduce risk for both buyer and provider.",
      },
    ],
    projectPrompt:
      "Build a complete 4-milestone project delivery plan with risk register and stakeholder communication schedule for a $500 client engagement.",
  },

  // ================= PRACTICAL SKILLS (8) =================
  {
    slug: "plumbing",
    title: "Residential & Commercial Plumbing Practice",
    skillName: "Plumbing",
    category: "practical",
    difficulty: "Beginner",
    estimatedHours: 8,
    serviceCategorySlug: "plumbing",
    introduction:
      "Learn pipe fitting, leak diagnostics, geyser/solar water connections, drainage slopes, and accurate job quoting for Zimbabwean homes and businesses.",
    objectives: [
      "Identify PPR, PVC, copper, and HDPE fittings and joint methods",
      "Diagnose pressure drops, concealed leaks, and blocked traps safely",
      "Prepare itemized materials + labour quotations",
    ],
    lessonTopics: [
      {
        title: "Pipe Systems, Joints & Water Pressure",
        content:
          "Match pipe material to purpose: PPR for hot/cold supply, PVC for waste/drainage, HDPE for borehole lines. Always pressure-test joints before closing walls.",
        takeaways: ["Never mix incompatible thread sealants or skip pressure testing"],
        exercise: "List the fittings required to install a kitchen sink mixer and trap.",
      },
      {
        title: "Geyser Installation, Drainage & Quoting",
        content:
          "Install safety pressure relief valves and vacuum breakers on geysers. Maintain 1:40 to 1:60 slope on waste lines so solids clear reliably.",
        takeaways: ["Separate material bill of quantities from labour charge"],
        exercise: "Draft an itemized quote for replacing a leaking bathroom cistern and tap.",
      },
    ],
    questions: [
      {
        q: "Why is a pressure relief / T&P valve mandatory on geyser installations?",
        options: [
          "To paint the tank",
          "To prevent dangerous over-pressure or overheating tank rupture",
          "To increase water bills",
          "Only for cold water",
        ],
        answer: 1,
        explanation: "Safety valves protect property and life from thermal pressure buildup.",
      },
      {
        q: "What should happen BEFORE tiling or plastering over newly laid supply pipes?",
        options: [
          "Nothing",
          "Run a pressure test and inspect every joint for weeping",
          "Turn off the main valve permanently",
          "Use drainage glue on copper",
        ],
        answer: 1,
        explanation: "Testing before closing prevents costly wall demolition later.",
      },
      {
        q: "How should a plumber present a quote for a full bathroom fix?",
        options: [
          "Guess a random number on WhatsApp",
          "Separate itemized materials list, labour fee, timeline, and workmanship warranty",
          "Ask for 100% cash before inspecting",
          "Omit fittings",
        ],
        answer: 1,
        explanation: "Clear itemized quotes win client trust and prevent disputes.",
      },
    ],
    projectPrompt:
      "Provide a step-by-step diagnostic, safety checklist, bill of materials, and labour quotation structure for installing a backup JoJo tank pump and bathroom mixer line.",
  },
  {
    slug: "electrical-work",
    title: "Electrical Wiring, Solar Backup & Safety",
    skillName: "Electrical Work",
    category: "practical",
    difficulty: "Intermediate",
    estimatedHours: 10,
    serviceCategorySlug: "electrical",
    introduction:
      "Master safe domestic wiring, DB board breakers, earthing, fault finding, and inverter/solar backup integration compliant with electrical codes.",
    objectives: [
      "Apply lockout/tagout and safe isolation testing before touching circuits",
      "Size cables, MCBs, and RCD/earth leakage protection properly",
      "Integrate hybrid solar inverters with changeover protection safely",
    ],
    lessonTopics: [
      {
        title: "Safe Isolation, Earthing & Circuit Sizing",
        content:
          "Always test your multimeter on a known live source, isolate, lock out, and re-test dead. Use 1.5mm² for lighting (6A–10A) and 2.5mm² for sockets (20A) with RCD protection.",
        takeaways: ["Never bypass an RCD/earth leakage breaker — it saves lives"],
        exercise: "Draw a labelled 4-way distribution board layout.",
      },
      {
        title: "Solar Inverter Integration & Fault Diagnostics",
        content:
          "Keep essential circuits separated from heavy geyser/stove loads, install proper DC surge arrestors, and torque battery lugs correctly to avoid fire hazards.",
        takeaways: ["Undersized DC cables and loose lugs cause heat and fire risk"],
        exercise: "Calculate battery and breaker requirements for a 5kVA backup setup.",
      },
    ],
    questions: [
      {
        q: "What is the purpose of an RCD (Earth Leakage) breaker?",
        options: [
          "To dim lights",
          "To trip rapidly when current leaks to earth, preventing fatal electrocution",
          "To store solar power",
          "To boost voltage",
        ],
        answer: 1,
        explanation: "RCDs detect milliamps of fault current and disconnect power in milliseconds.",
      },
      {
        q: "What is the correct first step before working on a faulty socket circuit?",
        options: [
          "Work live with dry hands",
          "Isolate the breaker, verify dead with a tested meter, and secure against re-energizing",
          "Cut wires together",
          "Rely only on wall switch position",
        ],
        answer: 1,
        explanation: "Safe isolation and dead-testing prevent shock and arc flash.",
      },
      {
        q: "Why separate heavy geyser/stove loads from a 3kVA solar backup circuit?",
        options: [
          "To make wiring longer",
          "Heavy resistive loads overload the inverter and drain batteries rapidly",
          "Solar power cannot run lights",
          "Breakers look nicer",
        ],
        answer: 1,
        explanation: "Load separation keeps essential lights, Wi-Fi, and fridges running safely.",
      },
    ],
    projectPrompt:
      "Document a safe isolation procedure, cable/breaker sizing plan, and handover test checklist for splitting essential loads onto a 5kVA solar hybrid inverter.",
  },
  {
    slug: "carpentry",
    title: "Carpentry, Joinery & Custom Furniture",
    skillName: "Carpentry",
    category: "practical",
    difficulty: "Beginner",
    estimatedHours: 8,
    serviceCategorySlug: "carpentry",
    introduction:
      "Measure accurately, build sturdy joints, fit doors/cabinets, finish timber cleanly, and price custom furniture projects.",
    objectives: [
      "Read cut lists and minimize board wastage",
      "Build strong mortise/tenon, pocket, and dowel joints",
      "Hang doors plumb and finish wood smoothly",
    ],
    lessonTopics: [
      {
        title: "Measuring, Cut Lists & Joinery",
        content:
          "Measure twice, cut once. Optimize 2440x1220mm board layouts before cutting so offcuts stay usable and material costs drop.",
        takeaways: ["Account for saw kerf thickness in tight cabinet cut lists"],
        exercise: "Create a cut list for a 1200x600x750mm study desk.",
      },
      {
        title: "Door Hanging, Kitchens & Finishing",
        content:
          "Check frame squareness diagonally, rebate hinges cleanly, sand progressively (80 -> 120 -> 220 grit), and wipe dust before varnishing.",
        takeaways: ["Never skip grit steps when sanding"],
        exercise: "List tools and steps to adjust a sticking wooden door.",
      },
    ],
    questions: [
      {
        q: "Why plan a full cutting diagram on a 2440x1220mm board before cutting?",
        options: [
          "To waste extra timber",
          "To minimize wastage, account for blade kerf, and quote accurately",
          "To dull saw blades",
          "To avoid measuring",
        ],
        answer: 1,
        explanation: "Sheet optimization lowers material cost and boosts profit margin.",
      },
      {
        q: "What is the proper grit progression for preparing hardwood for clear varnish?",
        options: [
          "220 -> 60",
          "80 -> 120 -> 180/220 progressing finer",
          "No sanding needed",
          "Use 40 grit only",
        ],
        answer: 1,
        explanation: "Progressive sanding removes earlier scratches for a glass-smooth finish.",
      },
      {
        q: "How do you check if a cabinet carcass is square?",
        options: [
          "Eyeball from across the room",
          "Compare both diagonal measurements — equal diagonals mean square",
          "Check paint colour",
          "Weigh the wood",
        ],
        answer: 1,
        explanation: "Equal diagonals prove 90-degree corners accurately.",
      },
    ],
    projectPrompt:
      "Provide a complete cut list, joinery method, finishing plan, and cost breakdown for building a custom wardrobe or office desk.",
  },
  {
    slug: "welding",
    title: "Metal Fabrication & Welding Craftsmanship",
    skillName: "Welding",
    category: "practical",
    difficulty: "Intermediate",
    estimatedHours: 8,
    serviceCategorySlug: "construction",
    introduction:
      "Fabricate durable gates, burglar bars, window frames, and structural steel with clean welds, PPE discipline, and anti-rust finishing.",
    objectives: [
      "Enforce eye, respiratory, and fire safety PPE on every job",
      "Select correct electrode/wire settings and avoid slag inclusions",
      "Square frames, grind cleanly, and apply red-oxide primer properly",
    ],
    lessonTopics: [
      {
        title: "Welding Safety & Arc Control",
        content:
          "Never weld near fuel drums or without auto-darkening helmet, leather gloves, and ventilation. Match amperage to metal thickness to avoid burn-through.",
        takeaways: ["Clean rust and paint before striking an arc"],
        exercise: "List amperage ranges for 1.6mm vs 3mm mild steel square tube.",
      },
      {
        title: "Fabricating Gates, Burglar Bars & Anti-Rust Finishes",
        content:
          "Tack-weld corners first, verify diagonals before full welds to stop warping, chip slag completely, and seal with zinc/red-oxide primer.",
        takeaways: ["Pin-holes in exterior welds trap rain and rust out within months"],
        exercise: "Draft a material list for a 4m sliding steel gate.",
      },
    ],
    questions: [
      {
        q: "Why tack-weld and check diagonals before running full beads on a steel gate?",
        options: [
          "To use more rods",
          "To control heat distortion and keep the frame perfectly square",
          "To skip grinding",
          "To make the gate heavier",
        ],
        answer: 1,
        explanation: "Heat pulls metal out of alignment; tacking and checking diagonals prevents twist.",
      },
      {
        q: "What causes weak, porous welds on painted or rusty steel?",
        options: [
          "Wearing leather gloves",
          "Failing to grind mill scale, rust, or paint off the weld zone",
          "Measuring accurately",
          "Using a clamp",
        ],
        answer: 1,
        explanation: "Contaminants release gas and prevent clean metal fusion.",
      },
      {
        q: "What must always be applied before final gloss enamel on exterior steelwork?",
        options: [
          "Cooking oil",
          "Anti-rust primer (red-oxide or zinc phosphate) after deslagging and degreasing",
          "Water",
          "Nothing",
        ],
        answer: 1,
        explanation: "Primer bonds to clean steel and prevents corrosion.",
      },
    ],
    projectPrompt:
      "Detail the fabrication sequence, PPE safety checks, steel bill of quantities, distortion control, and finishing steps for a custom driveway sliding gate.",
  },
  {
    slug: "hairdressing",
    title: "Hairdressing, Braiding & Salon Business",
    skillName: "Hairdressing",
    category: "practical",
    difficulty: "Beginner",
    estimatedHours: 6,
    serviceCategorySlug: "beauty",
    introduction:
      "Deliver healthy hair care, precision braiding/locs/wig installations, tool hygiene, and salon client booking growth.",
    objectives: [
      "Practice strict tool sanitization between every client",
      "Protect natural hairlines with tension-safe braiding techniques",
      "Price tiers and manage repeat appointment calendars",
    ],
    lessonTopics: [
      {
        title: "Scalp Health, Tension Control & Sanitation",
        content:
          "Sanitize combs, clippers, and shears after every appointment. Avoid excessive perimeter tension to prevent traction alopecia.",
        takeaways: ["Healthy hair retention builds lifelong loyal clients"],
        exercise: "Write a 5-step tool disinfection checklist for a salon station.",
      },
      {
        title: "Client Consultation & Repeat Booking Systems",
        content:
          "Confirm length, colour, time estimate, and price before starting. Take crisp before/after photos in good natural light for your portfolio.",
        takeaways: ["Clear pre-service pricing eliminates awkward checkout surprises"],
        exercise: "Design a 3-tier service menu with durations and prices.",
      },
    ],
    questions: [
      {
        q: "How can a braider prevent traction alopecia around a client's hairline?",
        options: [
          "Pull edges as tightly as possible",
          "Use gentle tension, smaller feed-in sections, and leave delicate baby hairs free",
          "Use heavy wet glue daily",
          "Skip detangling",
        ],
        answer: 1,
        explanation: "Low-tension techniques protect follicles while still looking neat.",
      },
      {
        q: "When should combs and clipper blades be sanitized?",
        options: [
          "Once a month",
          "Between every single client",
          "Only if visibly dirty",
          "Never",
        ],
        answer: 1,
        explanation: "Between-client disinfection prevents scalp infections and builds trust.",
      },
      {
        q: "What helps mobile hairstylists double repeat bookings?",
        options: [
          "Arriving 2 hours late without notice",
          "Punctuality, clear duration/price upfront, and clean portfolio photos",
          "Hiding prices",
          "Skipping consultations",
        ],
        answer: 1,
        explanation: "Reliability and transparent pricing differentiate pros.",
      },
    ],
    projectPrompt:
      "Create a professional hairdressing consultation checklist, sanitation protocol, and 4-service price menu designed to grow repeat clients.",
  },
  {
    slug: "tailoring",
    title: "Tailoring, Pattern Making & Garment Finishing",
    skillName: "Tailoring",
    category: "practical",
    difficulty: "Beginner",
    estimatedHours: 7,
    serviceCategorySlug: "beauty",
    introduction:
      "Take accurate body measurements, draft patterns, sew clean seams and hems, handle alterations, and build a profitable tailoring workshop.",
    objectives: [
      "Take standardized measurements and add proper ease allowances",
      "Finish seams cleanly with overlocking, pressing, and straight topstitching",
      "Estimate fabric yardage and turnaround times accurately",
    ],
    lessonTopics: [
      {
        title: "Precision Measurements & Pattern Drafting",
        content:
          "Measure over fitted undergarments with a level tape. Keep a dedicated client measurement book so repeat orders need zero re-measuring.",
        takeaways: ["Press every seam as you sew — pressing separates homemade from tailored"],
        exercise: "List the 10 key measurements for a custom tailored shirt or dress.",
      },
      {
        title: "Alterations, School Uniforms & Niche Profits",
        content:
          "Steady cashflow comes from alterations, corporate uniforms, and church/wedding outfits alongside bespoke fashion.",
        takeaways: ["Require 50% deposit upfront to cover fabric and commitment"],
        exercise: "Price fabric, notions, and labour for a custom 2-piece outfit.",
      },
    ],
    questions: [
      {
        q: "What single habit makes tailored garments look crisp and store-quality?",
        options: [
          "Sewing faster without pinning",
          "Pressing seams carefully with an iron at each construction step",
          "Skipping seam allowances",
          "Using wrong needle sizes",
        ],
        answer: 1,
        explanation: "Pressing shapes the garment and sets stitches cleanly into the fabric.",
      },
      {
        q: "Why collect a deposit before cutting fabric on bespoke orders?",
        options: [
          "To cover material cost and confirm buyer commitment",
          "Because scissors are expensive",
          "To avoid delivering on time",
          "It is never needed",
        ],
        answer: 0,
        explanation: "Deposits protect the tailor's cashflow on custom-cut cloth.",
      },
      {
        q: "What happens if seam allowance is inconsistent?",
        options: [
          "Garment fits better",
          "Panels mismatch in length and the fit pulls or twists",
          "Thread lasts longer",
          "Fabric shrinks less",
        ],
        answer: 1,
        explanation: "Consistent seam allowance ensures pattern pieces align cleanly.",
      },
    ],
    projectPrompt:
      "Outline your measurement workflow, garment construction steps, quality-check list, and pricing formula for custom corporate or wedding attire.",
  },
  {
    slug: "photography",
    title: "Commercial, Event & Product Photography",
    skillName: "Photography",
    category: "practical",
    difficulty: "Beginner",
    estimatedHours: 6,
    serviceCategorySlug: "photography",
    introduction:
      "Master exposure triangle, natural & flash lighting, composition, Lightroom culling/editing, and event/product photography packages.",
    objectives: [
      "Shoot in manual/aperture priority balancing ISO, shutter, and aperture",
      "Light portraits and SME products cleanly even with budget gear",
      "Deliver fast, curated online galleries with clear licensing",
    ],
    lessonTopics: [
      {
        title: "Exposure Triangle & Lighting Direction",
        content:
          "Use wide aperture (f/2.8–f/4) for creamy portrait separation, shutter >= 1/200s to freeze motion, and soft window/open-shade light instead of harsh midday sun.",
        takeaways: ["Light quality matters more than camera body price"],
        exercise: "Explain camera settings for an outdoor afternoon portrait vs indoor reception.",
      },
      {
        title: "Editing Workflow & Client Packages",
        content:
          "Back up SD cards immediately to two drives. Cull blurry frames ruthlessly and deliver 50 sharp edited photos rather than 400 duplicates.",
        takeaways: ["Always carry spare batteries and dual backup storage"],
        exercise: "Structure 3 wedding/event packages from $50 to $250.",
      },
    ],
    questions: [
      {
        q: "Which setting primarily blurs the background behind a portrait subject?",
        options: [
          "High ISO",
          "Wide aperture (small f-number like f/1.8 or f/2.8)",
          "Slow shutter speed",
          "Flash off",
        ],
        answer: 1,
        explanation: "A wider aperture creates a shallower depth of field.",
      },
      {
        q: "Why should a photographer shoot in RAW for paid client events?",
        options: [
          "RAW preserves much greater highlight/shadow detail for editing",
          "RAW prints directly without software",
          "RAW uses zero storage",
          "RAW adds music",
        ],
        answer: 0,
        explanation: "RAW data allows clean white-balance and exposure recovery.",
      },
      {
        q: "What is the safest storage habit right after shooting a wedding?",
        options: [
          "Format the card before checking",
          "Copy files to two separate drives/cloud backups immediately",
          "Leave everything on one card in your pocket",
          "Delete half the files in camera",
        ],
        answer: 1,
        explanation: "Redundant backups protect irreplaceable client memories.",
      },
    ],
    projectPrompt:
      "Design a shoot plan (lighting, camera settings, shot list, backup workflow, and pricing tiers) for a full-day corporate or product photography gig.",
  },
  {
    slug: "automotive-mechanics",
    title: "Automotive Mechanics & Diagnostics",
    skillName: "Automotive Mechanics",
    category: "practical",
    difficulty: "Intermediate",
    estimatedHours: 9,
    serviceCategorySlug: "errands",
    introduction:
      "Perform systematic preventive servicing, brake/suspension checks, OBD-II fault code diagnostics, and honest customer vehicle reporting.",
    objectives: [
      "Execute safe lifting with jack stands and wheel chocks always",
      "Perform routine oil, filter, brake pad, and cooling system inspections",
      "Interpret OBD-II fault codes alongside physical root-cause checks",
    ],
    lessonTopics: [
      {
        title: "Workshop Safety & Preventive Maintenance",
        content:
          "Never get under a vehicle supported only by a hydraulic jack. Torque lug nuts to spec, inspect belts/hoses, and document fluid conditions clearly.",
        takeaways: ["Show worn parts to customers so trust stays 100%"],
        exercise: "Create a 15-point pre-trip inspection checklist.",
      },
      {
        title: "OBD-II Diagnostics & Troubleshooting",
        content:
          "A fault code indicates a circuit or symptom — not automatically a bad sensor. Verify wiring, vacuum leaks, and fuel pressure before replacing costly parts.",
        takeaways: ["Diagnose root cause before ordering parts"],
        exercise: "Describe how you troubleshoot a P0300 random misfire code.",
      },
    ],
    questions: [
      {
        q: "What is mandatory before working underneath any raised vehicle?",
        options: [
          "Only a scissor jack",
          "Properly rated jack stands on solid flat ground plus wheel chocks",
          "Parking on a hill",
          "Leaving the engine in gear",
        ],
        answer: 1,
        explanation: "Hydraulic jacks can fail; mechanical jack stands protect life.",
      },
      {
        q: "What is a common mistake when reading an OBD-II fault code?",
        options: [
          "Checking freeze-frame data",
          "Replacing the named sensor immediately without testing wiring or underlying cause",
          "Inspecting battery voltage",
          "Checking spark plugs",
        ],
        answer: 1,
        explanation: "Codes point to a system fault, often caused by wiring, leaks, or fuel/air issues.",
      },
      {
        q: "How do trusted mechanics build loyal repeat clients?",
        options: [
          "Hiding old parts and adding surprise charges",
          "Getting approval before extra work and showing replaced worn components",
          "Skipping test drives",
          "Using wrong oil grades",
        ],
        answer: 1,
        explanation: "Transparency earns long-term vehicle owner trust.",
      },
    ],
    projectPrompt:
      "Write a diagnostic and preventive service workflow for a high-mileage Japanese import sedan experiencing overheating and rough idling.",
  },

  // ================= PROFESSIONAL SKILLS (6) =================
  {
    slug: "communication",
    title: "Workplace & Client Communication Mastery",
    skillName: "Communication",
    category: "professional",
    difficulty: "Beginner",
    estimatedHours: 4,
    serviceCategorySlug: "business",
    introduction:
      "Communicate clearly in meetings, WhatsApp threads, emails, and presentations so employers and clients trust your professionalism.",
    objectives: [
      "Structure updates using Situation-Action-Next Steps",
      "Write crisp, respectful emails and WhatsApp business messages",
      "Present ideas persuasively in team and client calls",
    ],
    lessonTopics: [
      {
        title: "Clarity & Structured Updates",
        content:
          "Respect busy decision-makers' time: lead with the bottom line, list key bullets, and end with a clear question or deadline.",
        takeaways: ["BLUF: Bottom Line Up Front"],
        exercise: "Condense a rambling 10-line status message into 3 crisp bullets.",
      },
      {
        title: "Cross-Cultural & Remote Etiquette",
        content:
          "Confirm meeting times with time zones, test audio before calls, and summarize action items in writing right after every discussion.",
        takeaways: ["Written recaps prevent misunderstandings"],
        exercise: "Write a post-meeting summary email with 3 action owners.",
      },
    ],
    questions: [
      {
        q: "What does BLUF stand for in professional communication?",
        options: [
          "Build Long Unclear Files",
          "Bottom Line Up Front — stating the key point or request first",
          "Block Late User Feedback",
          "Brief Letters Under Footer",
        ],
        answer: 1,
        explanation: "Leading with the main takeaway helps busy readers respond fast.",
      },
      {
        q: "What should follow every important client call?",
        options: [
          "Silence until next month",
          "A short written summary confirming agreements, owners, and deadlines",
          "Sending unrelated memes",
          "Changing the price verbally",
        ],
        answer: 1,
        explanation: "Written recaps align expectations and create a record.",
      },
      {
        q: "When working with international remote clients, how should meeting times be written?",
        options: [
          "2pm only",
          "Include explicit time zones (e.g. 14:00 CAT / 12:00 UTC)",
          "Guess their timezone",
          "Skip calendar invites",
        ],
        answer: 1,
        explanation: "Explicit time zones prevent missed calls.",
      },
    ],
    projectPrompt:
      "Draft a professional project kickoff email, a mid-project delay notice, and a final handover summary for a corporate client.",
  },
  {
    slug: "leadership",
    title: "Practical Leadership & Team Motivation",
    skillName: "Leadership",
    category: "professional",
    difficulty: "Intermediate",
    estimatedHours: 5,
    serviceCategorySlug: "business",
    introduction:
      "Lead teams effectively through delegation, constructive feedback, conflict resolution, and accountability without micromanagement.",
    objectives: [
      "Delegate outcomes with clear authority and check-in milestones",
      "Give SBI (Situation-Behavior-Impact) feedback constructively",
      "Resolve workplace friction fairly and early",
    ],
    lessonTopics: [
      {
        title: "Delegation & Accountability",
        content:
          "Delegate the outcome and guardrails, not every micro-click. Agree on 'what good looks like' upfront.",
        takeaways: ["Clear expectations make kind accountability possible"],
        exercise: "Write a delegation brief for a junior teammate.",
      },
      {
        title: "Feedback & Conflict Resolution",
        content:
          "Praise in public, coach privately. Use Situation-Behavior-Impact instead of personal labels.",
        takeaways: ["Focus on observable behavior and future improvement"],
        exercise: "Script a 3-minute coaching conversation for missed deadlines.",
      },
    ],
    questions: [
      {
        q: "What does the SBI feedback model stand for?",
        options: [
          "Speed, Budget, Income",
          "Situation, Behavior, Impact",
          "Staff, Boss, Interview",
          "Sales, Brand, Invoice",
        ],
        answer: 1,
        explanation: "SBI keeps feedback objective, specific, and actionable.",
      },
      {
        q: "What is the biggest mistake new managers make when delegating?",
        options: [
          "Clarifying deadlines",
          "Dumping tasks with unclear expectations or taking them back at the first hurdle",
          "Offering support",
          "Reviewing final outcomes",
        ],
        answer: 1,
        explanation: "Effective delegation pairs clear goals with coaching.",
      },
      {
        q: "Where should corrective performance coaching happen?",
        options: [
          "In the public company WhatsApp group",
          "In a respectful private 1-on-1 conversation",
          "Never mention it",
          "During a client pitch",
        ],
        answer: 1,
        explanation: "Private coaching preserves dignity and encourages openness.",
      },
    ],
    projectPrompt:
      "Describe how you would onboard a new 4-person team, delegate responsibilities, and resolve a conflict between two team members.",
  },
  {
    slug: "administration",
    title: "Office Administration & Executive Support",
    skillName: "Administration",
    category: "professional",
    difficulty: "Beginner",
    estimatedHours: 5,
    serviceCategorySlug: "business",
    introduction:
      "Organize calendars, filing systems, procurement logs, travel logistics, and executive correspondence for companies or remote VA roles.",
    objectives: [
      "Maintain searchable cloud folder taxonomies and naming conventions",
      "Manage executive calendars, meeting minutes, and action trackers",
      "Coordinate office procurement and petty cash vouchers cleanly",
    ],
    lessonTopics: [
      {
        title: "Digital Filing, Calendars & Minutes",
        content:
          "Name files YYYY-MM-DD_Client_DocumentType so anyone can find records in 5 seconds. Capture Decisions and Action Owners in minutes, not verbatim transcripts.",
        takeaways: ["Standard naming saves hours every week"],
        exercise: "Design a Google Drive folder tree for a 15-person company.",
      },
      {
        title: "Procurement & Virtual Assistant Workflows",
        content:
          "Obtain 3 comparable vendor quotes for major purchases, track delivery notes, and confirm receipts before payment.",
        takeaways: ["Always match Purchase Order -> Delivery Note -> Invoice"],
        exercise: "Draft a petty cash & procurement approval checklist.",
      },
    ],
    questions: [
      {
        q: "What makes meeting minutes truly useful?",
        options: [
          "Writing down every joke word-for-word",
          "Recording key decisions, action items, owners, and due dates",
          "Waiting 3 weeks to share them",
          "Omitting attendees",
        ],
        answer: 1,
        explanation: "Decision and action logs drive execution.",
      },
      {
        q: "Which file naming pattern sorts chronologically automatically?",
        options: [
          "final_final_doc2.pdf",
          "2026-12-03_Acme_Invoice_014.pdf",
          "untitled.pdf",
          "scan123.pdf",
        ],
        answer: 1,
        explanation: "ISO date prefixes keep folders cleanly ordered.",
      },
      {
        q: "What is 3-way matching in office procurement?",
        options: [
          "Matching Purchase Order, Delivery Note, and Supplier Invoice before payment",
          "Asking 3 friends",
          "Paying 3 times",
          "Printing 3 copies",
        ],
        answer: 0,
        explanation: "3-way matching prevents overbilling and phantom deliveries.",
      },
    ],
    projectPrompt:
      "Create an administrative operations kit: folder structure, meeting minutes template, and 3-quote procurement policy for an SME.",
  },
  {
    slug: "microsoft-office",
    title: "Microsoft Office & Cloud Productivity Suite",
    skillName: "Microsoft Office",
    category: "professional",
    difficulty: "Beginner",
    estimatedHours: 6,
    serviceCategorySlug: "business",
    introduction:
      "Master Excel formulas, PivotTables, professional Word formatting, and executive PowerPoint decks for corporate and admin jobs.",
    objectives: [
      "Use XLOOKUP/VLOOKUP, SUMIFS, IF, and PivotTables in Excel",
      "Format structured multi-page Word reports with Styles and TOC",
      "Build clean, visual PowerPoint presentations without text walls",
    ],
    lessonTopics: [
      {
        title: "Excel Formulas & PivotTables",
        content:
          "Stop calculating totals manually. Use Excel Tables, SUMIFS for multi-condition totals, XLOOKUP/INDEX-MATCH to join sheets, and PivotTables for instant summaries.",
        takeaways: ["Lock cell references with $ when copying formulas"],
        exercise: "Explain how SUMIFS calculates Harare sales for Q3.",
      },
      {
        title: "Word Styles & Executive PowerPoint Decks",
        content:
          "Use Heading 1/2 styles in Word for instant Table of Contents generation. Keep PowerPoint slides to 1 idea and <= 30 words each.",
        takeaways: ["Slides support your voice — they are not a teleprompter"],
        exercise: "Outline a 6-slide quarterly performance deck.",
      },
    ],
    questions: [
      {
        q: "Which Excel feature summarizes thousands of transaction rows into category totals in seconds?",
        options: ["WordArt", "PivotTable", "Merge & Center", "Page Break"],
        answer: 1,
        explanation: "PivotTables dynamically group and aggregate large datasets.",
      },
      {
        q: "Why use Heading Styles in Microsoft Word instead of manually bolding titles?",
        options: [
          "It changes printer ink",
          "It keeps formatting consistent and auto-generates an accurate Table of Contents",
          "It deletes margins",
          "Bold text cannot be saved",
        ],
        answer: 1,
        explanation: "Built-in styles power navigation panes and automatic TOCs.",
      },
      {
        q: "What makes a PowerPoint slide readable to executives?",
        options: [
          "Tiny 8pt paragraphs covering the entire slide",
          "A clear takeaway title, concise bullets or clean chart, and ample whitespace",
          "Spinning animations on every word",
          "Neon yellow on white",
        ],
        answer: 1,
        explanation: "Clean slides let decision-makers absorb insights rapidly.",
      },
    ],
    projectPrompt:
      "Describe an end-to-end monthly reporting workflow combining Excel (SUMIFS + PivotTable), Word executive report, and PowerPoint summary.",
  },
  {
    slug: "customer-relations",
    title: "Key Account & Customer Relations Management",
    skillName: "Customer Relations",
    category: "professional",
    difficulty: "Intermediate",
    estimatedHours: 5,
    serviceCategorySlug: "business",
    introduction:
      "Build long-term B2B client partnerships, manage CRM pipelines, run quarterly business reviews, and expand account lifetime value.",
    objectives: [
      "Track client health scores and renewal dates in a CRM",
      "Run value-focused check-ins that uncover expansion needs",
      "Recover at-risk accounts with structured action plans",
    ],
    lessonTopics: [
      {
        title: "CRM Discipline & Client Onboarding",
        content:
          "The first 30 days shape client retention. Welcome clients with clear onboarding milestones, points of contact, and CRM notes.",
        takeaways: ["Log every promise and preference inside your CRM"],
        exercise: "Draft a 30-day onboarding checklist for a new B2B retainer client.",
      },
      {
        title: "Quarterly Reviews & Churn Prevention",
        content:
          "Spot early churn signals (slow replies, drop in usage) and proactively share wins and optimization ideas before renewal.",
        takeaways: ["Don't wait until contract expiry to show value"],
        exercise: "Outline a 4-part Quarterly Business Review agenda.",
      },
    ],
    questions: [
      {
        q: "When is the highest risk of a new client cancelling a service?",
        options: [
          "Only after 10 years",
          "During confusing onboarding in the first 30 days if value isn't felt",
          "When results exceed expectations",
          "Never",
        ],
        answer: 1,
        explanation: "Structured onboarding ensures early wins and confidence.",
      },
      {
        q: "What is an early warning sign of account churn?",
        options: [
          "Client asking for extra seats",
          "Decreased engagement, missed check-ins, or unresolved minor tickets",
          "Prompt invoice payments",
          "Referring friends",
        ],
        answer: 1,
        explanation: "Tracking engagement drops allows proactive account recovery.",
      },
      {
        q: "What should a Quarterly Business Review focus on?",
        options: [
          "Only reading old invoices",
          "Results delivered, lessons learned, and upcoming goals for next quarter",
          "Blaming the client",
          "Skipping data",
        ],
        answer: 1,
        explanation: "Demonstrating ROI positions you as a strategic partner.",
      },
    ],
    projectPrompt:
      "Create a B2B client retention strategy including onboarding steps, CRM tracking fields, churn warning triggers, and a QBR agenda.",
  },
  {
    slug: "business-writing",
    title: "Business Writing, Proposals & Tenders",
    skillName: "Business Writing",
    category: "professional",
    difficulty: "Beginner",
    estimatedHours: 5,
    serviceCategorySlug: "writing",
    introduction:
      "Write persuasive business proposals, NGO/corporate emails, executive summaries, and tender responses that win contracts.",
    objectives: [
      "Write clear, jargon-free executive summaries in active voice",
      "Structure winning service proposals with scope, timeline, and investment",
      "Edit drafts ruthlessly for grammar, tone, and conciseness",
    ],
    lessonTopics: [
      {
        title: "Active Voice & Executive Summaries",
        content:
          "Replace wordy passive sentences ('It was decided by the team that...') with crisp active language ('The team decided...'). Put key outcomes in the opening paragraph.",
        takeaways: ["Cut filler words by 30% on every edit pass"],
        exercise: "Rewrite a 120-word paragraph into 60 crisp active words.",
      },
      {
        title: "Winning Proposals & Quotations",
        content:
          "Mirror the client's exact problem statement first, then present your methodology, deliverables, timeline, social proof, and transparent pricing.",
        takeaways: ["Proposals fail when they talk only about you instead of the client's outcome"],
        exercise: "Draft the 5 sections of a $300 SME service proposal.",
      },
    ],
    questions: [
      {
        q: "Which sentence uses clear active voice?",
        options: [
          "The report was submitted late by the team.",
          "The team submitted the report on Monday.",
          "Submission of the report occurred via the team.",
          "It was felt that reporting happened.",
        ],
        answer: 1,
        explanation: "Active voice puts the actor first and reads clearly.",
      },
      {
        q: "How should a winning business proposal open?",
        options: [
          "With 3 pages of company history",
          "By summarizing the client's specific goals and challenges",
          "With banking details only",
          "With generic legal disclaimers",
        ],
        answer: 1,
        explanation: "Showing you understand the client's problem immediately builds authority.",
      },
      {
        q: "What final step catches embarrassing typos before sending a tender?",
        options: [
          "Sending immediately without reading",
          "Reading aloud or doing a separate proofreading pass after a short break",
          "Using smaller fonts",
          "Removing headings",
        ],
        answer: 1,
        explanation: "Reading aloud exposes missing words and awkward phrasing.",
      },
    ],
    projectPrompt:
      "Write a complete 1-page formal business proposal responding to a Zimbabwean organization seeking digital transformation or marketing support.",
  },
];

export const COURSE_CATEGORIES: Array<{
  id: CourseCategory;
  name: string;
  tagline: string;
}> = [
  {
    id: "digital",
    name: "Digital Skills",
    tagline: "High-demand tech, design, marketing & AI skills for local and remote income",
  },
  {
    id: "business",
    name: "Business Skills",
    tagline: "Entrepreneurship, finance, sales & management to build sustainable ventures",
  },
  {
    id: "practical",
    name: "Practical Skills",
    tagline: "Essential trades & hands-on craft with steady daily demand across Zimbabwe",
  },
  {
    id: "professional",
    name: "Professional Skills",
    tagline: "Workplace excellence, office productivity & client communication",
  },
];

const ACADEMY_BY_CATEGORY: Record<
  CourseCategory,
  {
    provider: string;
    instructors: Array<{ name: string; title: string }>;
    prerequisites: Record<"Beginner" | "Intermediate" | "Advanced", string>;
    module4Focus: string;
  }
> = {
  digital: {
    provider: "ZimTech Digital Institute",
    instructors: [
      { name: "Tariro Chikwanda", title: "Senior Product & Brand Lead · Harare" },
      { name: "Kudzai Moyo", title: "Principal Software Architect · Bulawayo" },
      { name: "Rumbidzai Ncube", title: "Growth & Analytics Director" },
    ],
    prerequisites: {
      Beginner: "Basic computer or smartphone literacy; no prior technical background required.",
      Intermediate: "Foundational familiarity with digital tools and internet workflows.",
      Advanced: "Prior hands-on project work or Level 2+ foundational mastery.",
    },
    module4Focus: "Client Discovery, Remote Delivery & Portfolio Packaging",
  },
  business: {
    provider: "Southern Africa Business School",
    instructors: [
      { name: "Chipo Mutasa, MBA", title: "SME Growth & Finance Advisor" },
      { name: "Farai Gumbo, CA(Z)", title: "Chartered Accountant & Commercial Strategist" },
      { name: "Nyasha Dube", title: "Enterprise Operations & Sales Coach" },
    ],
    prerequisites: {
      Beginner: "Interest in entrepreneurship, freelancing, or organizational management.",
      Intermediate: "Basic numeracy and exposure to small business or team operations.",
      Advanced: "Active business operations or prior management experience.",
    },
    module4Focus: "Financial Controls, Stakeholder Reporting & Commercial Execution",
  },
  practical: {
    provider: "Harare Trades & Craft Guild",
    instructors: [
      { name: "Tendai Ndlovu", title: "Master Artisan & SAZ Standards Assessor" },
      { name: "Blessing Mupfumi", title: "Senior Technical Site Supervisor" },
      { name: "Tatenda Sibanda", title: "Vocational Workshop Director" },
    ],
    prerequisites: {
      Beginner: "Willingness to follow workshop safety protocols and hands-on practice.",
      Intermediate: "Familiarity with standard hand tools and site measurement.",
      Advanced: "Prior site experience and foundational trade safety certification.",
    },
    module4Focus: "Site Safety, Bill of Quantities, Quotations & Client Handover",
  },
  professional: {
    provider: "Pan-African Career Academy",
    instructors: [
      { name: "Rutendo Machingura", title: "Executive Communications & HR Partner" },
      { name: "Simbarashe Hove", title: "Corporate Operations & Governance Lead" },
      { name: "Vimbai Chigumba", title: "Client Experience & Leadership Coach" },
    ],
    prerequisites: {
      Beginner: "Open to job seekers, graduates, and working professionals.",
      Intermediate: "Prior workplace, customer-facing, or administrative experience.",
      Advanced: "Team coordination or supervisory responsibilities.",
    },
    module4Focus: "Workplace Accountability, Stakeholder Management & Career Advancement",
  },
};

const LESSON_TYPES: Array<"Lecture" | "Reading" | "Lab" | "Case Study"> = [
  "Lecture",
  "Case Study",
  "Lab",
  "Reading",
];

function buildStructuredCourse(s: SeedCourseSpec, courseIdx: number): CourseDefinition {
  const meta = ACADEMY_BY_CATEGORY[s.category];
  const instructor = meta.instructors[courseIdx % meta.instructors.length];
  const baseTopics = [...s.lessonTopics];

  // Ensure every course has at least 4 substantial Coursera-style modules
  while (baseTopics.length < 4) {
    if (baseTopics.length === 2) {
      baseTopics.push({
        title: `Applied ${s.skillName} Case Study & Quality Standards`,
        content: `In professional ${s.skillName} engagements across Zimbabwe and regional markets, technical accuracy alone is rarely enough—reliability, documentation, and clear client alignment separate top earners from casual operators. Walk through real project briefs, inspect edge cases before delivery, and verify every deliverable against measurable acceptance criteria.`,
        takeaways: [
          `Audit every ${s.skillName} deliverable against a written client brief before handover`,
          "Document assumptions, timelines, and revision boundaries upfront",
          "Build repeatable quality checklists to prevent costly rework",
        ],
        exercise: `Review a sample ${s.skillName} project scope and list 5 quality checks you would verify before requesting final payment.`,
      });
    } else {
      baseTopics.push({
        title: meta.module4Focus,
        content: `Turn verified ${s.skillName} competence into consistent income. Learn how to scope fixed-price packages vs milestone retainers, communicate clearly via WhatsApp and email, invoice transparently in USD or ZiG via EcoCash, and collect structured client reviews that boost your Skills Passport ranking.`,
        takeaways: [
          `Package ${s.skillName} into clear Starter, Standard, and Retainer tiers`,
          "Confirm deposit terms and acceptance criteria in writing before starting work",
          "Convert completed jobs into portfolio proof and verified client ratings",
        ],
        exercise: `Draft a 3-tier ${s.skillName} service offering with scope, turnaround time, and transparent USD pricing for your Skills Passport.`,
      });
    }
  }

  const lessons = baseTopics.map((l, idx) => {
    const obj = s.objectives[idx % s.objectives.length] || s.objectives[0];
    const lessonType = LESSON_TYPES[idx % LESSON_TYPES.length];
    const moduleNumber = idx + 1;

    const sections = [
      {
        heading: "1. Core Concept & Theoretical Foundation",
        body: `${l.content} Mastery in ${s.skillName} requires understanding both the underlying principles and why clients or employers pay for specific outcomes. Focus especially on this module's core objective: ${obj.toLowerCase()}.`,
      },
      {
        heading: "2. Step-by-Step Professional Execution",
        body: `Begin with structured discovery—clarify exact constraints, tools, materials, or datasets before producing work. Next, build a first working draft or diagnostic pass and validate against objective benchmarks (${l.takeaways.join("; ")}). Finally, prepare clean documentation so a client, supervisor, or peer reviewer can verify your output immediately.`,
      },
      {
        heading: "3. Zimbabwe & Regional Market Context",
        body: `Local SMEs, NGOs, and remote clients value clarity, mobile-friendly communication, and dependable turnaround over unnecessary complexity. Whether delivering via WhatsApp, email, or on-site handover, pair technical ${s.skillName} execution with clear milestone updates and EcoCash-ready invoicing.`,
      },
    ];

    const fallbackQuestion = s.questions[idx % s.questions.length];

    return {
      id: `${s.slug}-lesson-${moduleNumber}`,
      moduleNumber,
      moduleTitle: `Module ${moduleNumber}: ${l.title}`,
      lessonType,
      title: l.title,
      durationMinutes: 25 + idx * 5,
      content: l.content,
      sections,
      keyTakeaways: l.takeaways,
      practicalExercise: l.exercise,
      templateOrChecklist: {
        title: `${s.skillName} Module ${moduleNumber} Action Checklist`,
        items: [
          ...l.takeaways,
          `Complete practice task: ${l.exercise}`,
          "Document one portfolio-ready artifact or reflection note",
        ],
      },
      checkQuestion: {
        prompt: fallbackQuestion.q,
        options: fallbackQuestion.options,
        correctIndex: fallbackQuestion.answer,
        explanation: fallbackQuestion.explanation,
      },
    };
  });

  // Expand final exam to 5 scenario-based questions per course
  const baseQuestions = [...s.questions];
  if (baseQuestions.length < 4) {
    baseQuestions.push({
      q: `Before starting a paid ${s.skillName} engagement for a new client, what step best prevents scope creep and payment disputes?`,
      options: [
        "Starting immediately with verbal guesses and no timeline",
        "Agreeing in writing on deliverables, revision limits, timeline, and milestone payment terms",
        "Hiding pricing until after completion",
        "Copying another provider's old contract without reading it",
      ],
      answer: 1,
      explanation:
        "Clear written deliverables, revision boundaries, and milestone terms protect both the client and practitioner.",
    });
  }
  if (baseQuestions.length < 5) {
    baseQuestions.push({
      q: `Which evidence most strongly proves ${s.skillName} competence to an employer on your Skills Passport?`,
      options: [
        "Listing the skill keyword without any work samples",
        "Verified completed projects, passed assessments, and documented client outcomes",
        "Using buzzwords on social media",
        "Watching lessons without practicing",
      ],
      answer: 1,
      explanation:
        "Employers rank candidates by demonstrated mastery—verified projects, assessments, and measurable client results.",
    });
  }

  const capstoneRubric = [
    {
      criterion: "Technical Accuracy & Domain Execution",
      weight: 35,
      description: `Demonstrates sound command of ${s.skillName} concepts, workflows, and practical standards.`,
    },
    {
      criterion: "Completeness Against Project Brief",
      weight: 25,
      description: "Addresses every requirement specified in the capstone brief with concrete detail.",
    },
    {
      criterion: "Real-World Applicability & Market Fit",
      weight: 25,
      description: "Solution is practical, realistic, and tailored to real client/employer constraints.",
    },
    {
      criterion: "Clarity, Structure & Professional Presentation",
      weight: 15,
      description: "Organized clearly with actionable steps, assumptions, and clean handover notes.",
    },
  ];

  const rating = Number((4.7 + ((courseIdx % 3) * 0.1)).toFixed(1));
  const enrolledCount = 680 + ((courseIdx * 173) % 2400);

  return {
    slug: s.slug,
    title: s.title,
    skillName: s.skillName,
    category: s.category,
    difficulty: s.difficulty,
    estimatedHours: Math.max(s.estimatedHours, 6),
    xpReward: s.difficulty === "Advanced" ? 280 : s.difficulty === "Intermediate" ? 220 : 160,
    isPremium: Boolean(s.isPremium),
    priceUsd: s.priceUsd ?? 0,
    isPowerTrack: Boolean(s.isPowerTrack),
    provider: meta.provider,
    instructor,
    rating,
    enrolledCount,
    skillsGained: [
      s.skillName,
      ...s.objectives.slice(0, 3).map((o) => o.split(" ").slice(0, 4).join(" ")),
      "Client Scoping & QA",
    ],
    prerequisites: meta.prerequisites[s.difficulty],
    careerOutcomes: [
      `Freelance ${s.skillName} Specialist`,
      `Junior-to-Mid ${s.skillName} Practitioner`,
      `Independent ${s.skillName} Consultant`,
    ],
    capstoneRubric,
    introduction: s.introduction,
    objectives: s.objectives,
    lessons,
    assessmentQuestions: baseQuestions.map((q, idx): QuizQuestion => ({
      id: `${s.slug}-q-${idx + 1}`,
      question: q.q,
      options: q.options,
      correctIndex: q.answer,
      explanation: q.explanation,
    })),
    practicalProjectPrompt: s.projectPrompt,
    serviceCategorySlug: s.serviceCategorySlug,
  };
}

export const COURSES: CourseDefinition[] = SPECS.map((s, idx) =>
  buildStructuredCourse(s, idx)
);

export function getCourseBySlug(slug: string): CourseDefinition | undefined {
  return COURSES.find((c) => c.slug === slug);
}
