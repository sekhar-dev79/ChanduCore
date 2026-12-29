# itschandu.dev

Chandra Sekhar Pinninti’s software engineering portfolio. The static React, TypeScript and Vite application includes a custom Three.js particle scene, six persistent visual themes, product and engineering catalogues, an AI Lab, Creator Studio, Insights and a professional résumé center.

## Run locally

Use Node.js 22.19 or later in the Node 22 line and npm. From the project root:

```sh
npm ci
npm run dev
```

Open the address Vite prints. To preview exactly what will be deployed:

```sh
npm run build
npm run preview
```

The build writes the deployable site to `dist/`. Public routes receive individual HTML documents with canonical URLs, social previews, JSON-LD and descriptions. The build also generates the sitemap, robots file and branded 404 response. The WebGL renderer and article renderer load on demand.

## Content and maintenance

| Content | Source |
| --- | --- |
| Professional profile, employment dates, education and skills | `src/data/profile.ts` |
| Project case studies, products, releases, links and platform filters | `src/data/catalogue.ts` |
| Navigation, rotating roles, creator profiles and enquiry types | `src/data/site.ts` |
| Lab and article inventory | `src/data/editorial.ts` |
| Route metadata and structured data | `src/data/metadata.ts` |
| Theme names and swatches | `src/themes.ts` |
| Theme colors, typography and responsive layouts | `src/styles/base.css` |
| Technical résumé assets | `public/resume/` |
| Three.js particle circuit | `src/scenes/` |

Keep public inventories limited to cleared material. Set an employment end month in the profile to stop the experience counter. Add supplied screenshots to a catalogue entry’s `gallery` with descriptive alt text. Public product captures illustrate the independent work. The professional admin case study uses a generalized architecture diagram. Official Instagram links open the creator profiles. The homepage layers a portrait cutout inside a 3D orbit, an extruded name and a live tide drawn on canvas. Selected case studies stack as they scroll, and the season window crossfades four renders of the 3D beach (`public/room/coast-*.webp`). Every layer holds still under minimal motion or `prefers-reduced-motion`.

The 3D world at `/3d` lives in `src/world`. `climate.ts` turns an hour and a season into light, sky, weather and foliage. `terrain.ts` holds the shoreline, walkable areas, places and shells. `coast.ts`, `shore.ts` and `weather.ts` draw the beach, and `portrait.ts` builds the seated and standing avatar. Browsers without WebGL 2 use the pre-rendered faces in `public/room`. FreeMeals is included in the work archive, showroom, online résumé and downloads.

To publish an authored insight, add a Markdown file under `src/content/insights/`. Surround a JSON metadata object with lines containing three hyphens. Required keys are `slug`, `title`, `description`, `date` (ISO date), and `category`. Set `cover` to an optional local image path. Use level-two headings for table-of-contents links and fenced blocks for code. The article route, reading time, related links, sitemap entry and metadata are generated on rebuild.

The professional PDF is based on the supplied résumé, with its phone number removed. The editable Word download uses native paragraphs and lists. All four online designs share the same professional content. Use the browser print dialog on the résumé page for the selected A4 design.

The hero circuit uses buffer geometry and custom shaders. It follows the theme color, pauses when offscreen or when the tab is hidden, and falls back to a static grid in reduced-motion mode or if WebGL fails. On touch devices, the renderer uses a lower frame rate and resolution. The portrait, backplate, and case study previews move at different speeds as the page scrolls.

## Optional services

Copy `.env.example` to `.env.local` for local overrides. A production change requires a rebuild.

- **Canonical domain.** Set `VITE_SITE_ORIGIN` to a fully qualified origin before building. The default is `https://itschandu.dev`.
- **Contact form.** Without `VITE_CONTACT_ENDPOINT`, validation opens an email draft for the visitor to send. To enable submission, set an HTTPS endpoint that accepts JSON with `name`, `email`, `subject`, `type`, `message` and the empty honeypot field `website`. The service should validate inputs, reject filled honeypots, rate-limit requests and return a successful HTTP status only after accepting delivery. Configure CORS for the actual portfolio origin. Put service credentials on the backend. Vite variables are public.
- **GitHub.** The projects page reads public repository metadata without credentials. It caches results for 30 minutes, provides manual refresh and retains the curated catalogue if GitHub is unavailable.
- **AI Lab.** The network visualizer runs locally. No model endpoint or API key is needed.

## Tests

```sh
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

The browser suite starts a local production preview. To use an existing Chrome installation, set `PLAYWRIGHT_CHANNEL=chrome` in your shell. In PowerShell use `$env:PLAYWRIGHT_CHANNEL='chrome'`. The tests cover public routes, production metadata, responsive layouts, accessibility, printing, commands, themes and error recovery. Test fixtures stay out of the production bundle.

## GitHub and Cloudflare Pages

The source repository is private. Clone it with an account that has access.

```sh
git clone https://github.com/sekhar-dev79/ChanduCore.git
cd ChanduCore
npm ci
```

1. In Cloudflare Workers & Pages, create a **Pages** project using Git integration. Authorize Cloudflare to read `sekhar-dev79/ChanduCore` and choose `main` as the production branch.
2. Use the repository root, build command `npm run build`, output directory `dist`, and an appropriate Node 22 build environment. Configure the production origin and any optional contact endpoint.
3. Deploy and test the assigned `pages.dev` URL. Open a detail URL directly and check the résumé download, canonical metadata and 404 page. Pages resolves the generated route directories; `404.html` boots the same SPA for unknown paths.
4. Once the domain is owned, add `itschandu.dev` to the Pages project’s **Custom domains**. For an apex domain, add the Cloudflare zone and follow the registrar nameserver instructions. Preserve existing email and other DNS records when transferring DNS. For an externally managed subdomain, first associate it with Pages and then point its CNAME to the assigned `pages.dev` host.
5. Wait for the domain and certificate to become active. Open the canonical HTTPS URL, a nested detail URL, `/robots.txt` and `/sitemap.xml`; verify redirects and the certificate in the browser. Subsequent pushes to the production branch trigger builds. Use branch previews for changes before merging.

Cloudflare’s documentation covers [Git integration](https://developers.cloudflare.com/pages/configuration/git-integration/github-integration/), [static file and fallback routing](https://developers.cloudflare.com/pages/configuration/serving-pages/) and [custom domains and DNS](https://developers.cloudflare.com/pages/configuration/custom-domains/).

For Netlify the included configuration builds the same static output. For Vercel choose Vite, the same build command and `dist` as the output directory.


## Delivery checks

The portrait edition generated static metadata for 34 public routes. The production build, strict TypeScript checks, lint, eight unit tests and eleven browser scenarios passed. The browser suite covers the 320–1920 px layout range, accessible navigation, GitHub recovery, theme persistence, WebGL context loss, downloads and the four single-page A4 print designs. The photo résumé PDF was reopened and checked for its portrait, selectable FreeMeals entry and removal of the personal phone number.

A local mobile Lighthouse run measured performance 84, accessibility 100, best practices 100 and SEO 100. Largest Contentful Paint was 4.1 seconds and cumulative layout shift was 0.004. The measured LCP exceeded the 2.5-second target. Physical handset testing and production field measurements remain open. Cloudflare Pages, DNS, HTTPS on the custom domain and a mail delivery service require account configuration. The contact form currently composes an email draft.
