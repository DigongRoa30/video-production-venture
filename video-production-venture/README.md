# Video Production Venture

Next.js App Router + TypeScript + Tailwind CSS v4 + GSAP/ScrollTrigger + Lenis.

## Run locally

```bash
npm install
npm run dev
```

## Content and media

- All website copy, package content, FAQs, and portfolio placeholders are centralized in `content/site-content.ts`.
- Replace `public/videos/showreel.mp4` with the approved muted hero/showreel video. The same path is used by the sound-enabled player.
- Add `public/videos/showreel.en.vtt` for accurate captions.
- Four selected-work video samples are stored in `public/videos/`: two long-form and two short-form edits. The selected-work cards include native playback controls. Video editing attribution is credited to the team.
- Replace `public/social/og-image.svg` if a final social sharing image is created.

## Inquiry form

The form validates fields in the browser and has loading/success/error UI. The API currently returns a clear 503 because no email or CRM provider has been configured. Connect a provider and persist/forward the inquiry before enabling successful submissions. Until then, the booking CTA is the working primary conversion path.

## Deploy

Deploy the project root to Vercel with the Next.js framework preset. No environment variables are required for the booking CTA. Configure an email/CRM integration before accepting website form submissions.

## QA notes

Responsive breakpoints are authored for mobile (375px), tablet (768px), laptop (1024px), and desktop (1440px). Reduced-motion preferences disable GSAP/Lenis motion. Run `npm run build` and test keyboard navigation, form error states, video captions, and real media before launch.

### Inquiry delivery configuration

Set `INQUIRY_WEBHOOK_URL` in the Vercel project environment variables to a trusted HTTPS webhook (for example, your CRM automation endpoint). The API validates the submitted fields, ignores a filled honeypot field, forwards the inquiry server-side, and only returns success when the configured endpoint responds successfully. Without this environment variable, the form deliberately shows an error and directs visitors to Calendly rather than pretending an inquiry was delivered.

## Pre-launch QA status

- Source syntax was checked for all TypeScript/TSX files.
- Responsive CSS covers mobile (≤640px), tablet/small laptop (641–900px), and desktop (>900px), including the requested 375px, 768px, 1024px and 1440px layout ranges.
- Keyboard-visible focus styles, semantic landmarks, labelled fields, live form status, FAQ expanded state, modal Escape handling and modal focus restoration/trapping are included.
- Reduced-motion users skip Lenis and GSAP motion; video previews are muted and lazy-loaded with `preload="none"`.
- A full Next.js production build and Lighthouse run have not been completed in this environment because dependency installation could not finish. Run `npm install`, `npm run typecheck` and `npm run build` after extracting the project, then test the deployed site at the four target widths.
- Replace all labelled portfolio placeholders with authorized media and add the real showreel plus accurate captions before launch. No client, testimonial or performance claim has been fabricated.


## Latest website update

- Added four supplied video samples to the Selected Work section (two landscape long-form samples and two portrait short-form samples).
- Updated monthly package pricing to $1,397 / $2,897 / $3,697.
- Added podcast editing as an available service and inquiry-form option.
- Changed the hero secondary CTA to “Watch Sample” and linked it to the supplied YouTube URL.
- Used the first long-form sample as the hero background footage.
- Improved responsive CTA layout and added subtle hover/scroll motion refinements.

### Testimonials

The testimonial area intentionally does not contain a third-party review presented as a customer of Video Production Venture. Publish only feedback from your own clients, quoted accurately and with their permission.
