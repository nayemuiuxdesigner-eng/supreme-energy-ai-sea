# Supreme Energy AI-SEA

A web application for beverage companies to manage brands, products, bilingual branding, label translation, inventory, market compliance and promotional campaigns.

**Live site:** https://supreme-energy-ai-sea.vercel.app

> This is a front-end application with sample data. No backend or third-party service is connected yet — see [What is simulated](#what-is-simulated) and [External services](#external-services-required-for-production).

## Technology stack

| Area | Used |
|---|---|
| Framework | React 19 + TypeScript |
| Build tool | Vite 6 |
| Routing | React Router 7 |
| Styling | Plain CSS with design tokens |
| Icons and flags | Hugeicons, flag-icons |
| PDF export | jsPDF (loaded only when a PDF is downloaded) |
| Campaign video | Canvas rendering + MediaRecorder, in the browser |
| Hosting | Vercel |

## Requirements

- Node.js 20 or newer (developed with Node 24) and npm
- A current version of Chrome, Edge or Firefox (video generation uses MediaRecorder)

All packages are listed in `package.json` and pinned in `package-lock.json`.

## Installation and local development

```bash
git clone https://github.com/nayemuiuxdesigner-eng/supreme-energy-ai-sea.git
cd supreme-energy-ai-sea
npm install
npm run dev
```

The app opens at http://localhost:5173.

**Demo sign-in (sample account shown on the login screen):** `demo@supreme-energy.com` / `Supreme2026`

## Production build

```bash
npm run build     # type-check, then build into dist/
npm run preview   # serve the production build locally
npm run lint      # ESLint
```

## Environment variables

None are required. See [`.env.example`](.env.example). Never commit real keys or `.env` files.

## Folder structure

```
.
├── index.html
├── package.json
├── vercel.json              Vercel build settings and single-page-app rewrite
├── public/                  Static assets served as-is
│   ├── auth/                Sign-in and onboarding artwork
│   ├── brand/               Application logo and browser icon
│   ├── brands/              Brand logos, banners and brand assets
│   ├── moon/                Send Me to the Moon artwork
│   │   ├── figma/           Can shapes, artwork, empty-state art
│   │   ├── templates/       The four template videos (original filenames) and a poster frame from each
│   │   └── vcola/           Campaign logo, can image and sample video (see "Brand assets")
│   ├── packaging/           Packaging & Labels artwork
│   └── products/            Product cans, packs and label thumbnails
└── src/
    ├── main.tsx, App.tsx    Entry point and routes
    ├── app/                 Navigation and in-app state (store)
    ├── components/          Reusable UI (layout, icons, form fields, modals, charts, uploads…)
    ├── data/                Sample data, languages, countries and product content
    ├── hooks/               Shared React hooks
    ├── lib/                 Business logic (inventory, compliance, campaigns, video, exports)
    ├── pages/               One folder per section
    └── styles/              Design tokens and global styles
```

## Main routes

| Route | Screen |
|---|---|
| `/login`, `/signup`, `/forgot-password`, `/reset-password` | Account screens |
| `/onboarding`, `/pricing` | Company setup and 7-day free trial (Monthly or 12-Month plan) |
| `/dashboard` | Overview |
| `/brands`, `/brands/:id` | Brand management |
| `/products`, `/products/:sku` | Product management |
| `/languages` | Bilingual branding |
| `/translation`, `/translation/output` | Label translation and PDF/text export |
| `/inventory`, `/inventory/:id` | Inventory, stock changes and history |
| `/compliance`, `/compliance/:code` | Central Regulatory Compliance: 12 countries, information availability and compliance status |
| `/reports` | Reports and analytics |
| `/moon` | Send Me to the Moon: campaigns |
| `/moon/new`, `/moon/:id` | Campaign wizard: branding → product and can → video → messages → review, share and download |
| `/moon/:id/view` | Campaign page |
| `/packaging` | Packaging & Labels (coming soon) |
| `/settings`, `/subscription` | Account and plan |

## What is simulated

- **Data** is sample data held in memory (`src/app/store.ts`, `src/data/`). Most changes reset on page reload.
- **Saved in the browser:** country information and compliance status, campaigns (localStorage) and generated videos (IndexedDB). They are not shared between devices or users.
- **Accounts and payments:** sign-up and sign-in work against an in-memory list. No email is sent and no payment provider is connected.
- **Translations** are prepared sample text and are not legally verified.
- **Compliance** statuses are recorded manually. They are not legal advice or government approval.
- **Campaign video** is rendered in the browser from templates using the campaign's can, colours and text. It is not AI-generated.
- **Custom AI prompt** is optional. With no prompt, the video is generated from the campaign settings. A written prompt is saved with the campaign but nothing is generated from it until an AI video service is connected.
- **Campaign links** open only in the browser where the campaign was created. Nothing is published to social media.

## External services required for production

| Feature | Needs |
|---|---|
| Shared data, accounts, file storage | Backend API and database |
| Payments and subscriptions | Payment provider |
| Email (verification, password reset) | Email service |
| Machine translation | Translation API |
| Video from a written prompt | AI video generation service |
| Public campaign pages and links | Hosting for campaign data (backend) |
| Direct social publishing and analytics | Platform APIs |
| Campaign QR code | A QR code library (not yet added) |

## Deployment

The production site is the Vercel project `supreme-energy-ai-sea`. `vercel.json` sets the Vite framework, `npm run build`, the `dist` output directory and a rewrite so deep links work on refresh.

- The Vercel project is connected to this repository: pushing to `main` deploys to production.
- Manual deployment: `npx vercel deploy --prod`

## Brand assets

The files in `public/moon/vcola/` (logo, can image and sample video) and the template videos in `public/moon/templates/` show the "Vcola Energy" brand. They are published on the project owner's confirmation that this use is approved. Keep a record of that approval. To use a different brand, replace those files (paths are set in `src/pages/moon/shared.tsx` and `src/lib/moon.ts`). A template's name in the app comes from its video filename.

Product facts such as calories and caffeine come from the client's can artwork; ingredients, warnings and translations are sample text and must be approved before real use.
