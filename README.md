# ESTELA — patient app prototype

A mobile application prototype for a blood-testing ecosystem. A patient opens the app, reads their
latest test, understands their headline measurements and how they have moved, follows the testing
process, finds an ESTELA location, and books an appointment.

> **This is a frontend prototype.** There is no backend, no authentication, no encryption, no
> connection to any analyser or laboratory system, no map provider, no device location, no payment
> processing, no calendar integration, and no regulatory review. Every result, measurement, location,
> appointment and price in it is fabricated demonstration data. Nothing in the interface claims
> otherwise.

Built against the founder's references, kept in [docs/references/](docs/references/):

| File | What it establishes |
| --- | --- |
| [`layout-reference.png`](docs/references/layout-reference.png) | The nine-screen layout, the bright palette, the five-item nav with a raised centre Test button, and the tulip mark |
| [`launch-sketch.png`](docs/references/launch-sketch.png) | The launch sequence — *"flower will open then fade into the name"* — and *"once launched, the logo will remain on the top"* |

---

## Running it

```bash
npm install
npm start          # Expo dev server — press i / a, or scan the QR code with Expo Go
```

| Command | What it does |
| --- | --- |
| `npm start` | Dev server for iOS, Android and web |
| `npm run ios` / `npm run android` | Open directly in a simulator/emulator |
| `npm run web` | Run in a browser |
| `npm run typecheck` | `tsc --noEmit`, strict |
| `npm run lint` | `expo lint` |
| `npm test` | Jest — range and date logic |
| `npm run export:web` | Single-page web build into `dist/` (see note below) |
| `npm run brand:assets` | Regenerate wordmark artwork from the source logo |

**On a phone:** `npm start`, then scan the QR code with [Expo Go](https://expo.dev/go).

**For a laptop demo:** `npm run web`. Above 900 px the app presents itself inside a phone frame with
the wordmark and a "Prototype · demo data" chip. Below that it goes full-bleed.

**Hosting the export.** `npm run export:web` emits a single-page app, so the host needs a catch-all
rewrite to `index.html` — one line on Netlify (`/* /index.html 200`), Vercel, or nginx
(`try_files $uri /index.html`). Without it, only `/` resolves and a refresh on a deeper screen 404s.
This is deliberate: the demo's timestamps are relative to the moment the app loads, which a build-time
prerender can never match, and the mismatch surfaced as a React hydration error in the console.

---

## Stack

React Native · **Expo SDK 57** · TypeScript (strict) · **Expo Router** (file-based routing).

No UI kit, no state library, no chart library, and no navigation library beyond Expo Router.
`react-native-svg` draws the tulip, the charts and the illustrated map; animation uses React Native's
built-in `Animated`; icons are Feather via `@expo/vector-icons` and nothing else.

```
app/                          # Routes only — thin files; composition lives in src/
  _layout.tsx                 # Font gate + Theme, DemoData, Appointment providers, root Stack
  index.tsx                   # Launch sequence → /home
  (onboarding)/               # welcome · sign-in
  (tabs)/                     # home · history · test · insights · profile
  result/[id].tsx             # Result detail
  processing/[id].tsx         # Live sample progress
  locations/                  # index (search + map) · [id] (details)
  booking/                    # service → schedule → confirm → confirmed
  appointments/index.tsx      # View, reschedule, cancel
  notifications.tsx  settings.tsx  clinician.tsx
src/
  theme/                      # brand · palette · healthState · tokens · typography · ThemeProvider
  components/
    brand/                    # TulipMark · BrandLogo · BrandHeader · BrandMark · LaunchExperience
    navigation/               # BottomNavigation
    common/                   # ScreenContainer · Card · buttons · SegmentedTabs · SelectSheet · states
    home/                     # LatestTestHeroCard · MeasurementCard · HealthTrendChart
    results/                  # ReferenceRangeBar · TrendChart · badges · HistoryItem · …
    locations/                # SimulatedMap · LocationCard
    booking/                  # StepProgress · SummaryRow · BookingIncomplete
    insights/  test/  notifications/
    dev/                      # DemoStatePanel (never rendered in production)
  data/  hooks/  types/  utils/  constants/
assets/branding/              # Generated wordmark artwork
docs/references/              # The founder's sketches
scripts/                      # Brand asset pipeline
```

Route files hold no mock objects, no raw hex values and no user-facing strings.

---

## Where things live

| To change… | Edit |
| --- | --- |
| **The launch phrase** | `launchPhrase` in [src/theme/brand.ts](src/theme/brand.ts) — one line. Alternatives are listed in `LAUNCH_PHRASES` in the same file. |
| **The ESTELA wordmark** | `BRAND.logo.wordmark.source` in [src/theme/brand.ts](src/theme/brand.ts), or run `npm run brand:assets -- --source new-logo.png` |
| **The tulip** | [src/components/brand/TulipMark.tsx](src/components/brand/TulipMark.tsx) — the paths are the mark |
| **Theme colours** | `colors` in [src/theme/palette.ts](src/theme/palette.ts); semantic tokens directly below it |
| **Health-state colours and icons** | [src/theme/healthState.ts](src/theme/healthState.ts) — the single mapping layer |
| **Spacing, radii, nav height** | [src/theme/tokens.ts](src/theme/tokens.ts) |
| **Type ramp** | [src/theme/typography.ts](src/theme/typography.ts) |
| **Any user-facing wording** | [src/constants/copy.ts](src/constants/copy.ts) |
| **Navigation paths** | [src/constants/routes.ts](src/constants/routes.ts) |
| **Mock data** | [src/data/](src/data/) — `patient` · `results` · `measurements` · `insights` · `locations` · `services` · `appointments` · `notifications` · `scenarios` |

### Replacing the logo

```bash
npm run brand:assets -- --source path/to/new-logo.png
```

Regenerates every derived asset from the new artwork. Nothing else changes, because `BrandLogo` is the
only component that touches a logo file, it measures the artwork at runtime and lays out from its real
proportions, and `maxWidth` plus `resizeMode="contain"` mean it is never stretched.

`logo.png` in the repository root is the founder's draft mark — deep navy `#03235C` on an opaque white
background. The script keys out the background by unpremultiplying against it, which preserves
anti-aliased glyph edges, then trims to the artwork. The navy is preserved pixel-exact; only padding
and background are removed.

**The tulip is drawn, not imported.** It has to recolour (navy on light, white on the navy Test
button), stay crisp from a 15 pt map pin to a 92 pt splash mark, and animate petal by petal — none of
which a raster asset allows. Swap `TulipMark.tsx` to change it everywhere.

---

## The launch sequence

`app/index.tsx` renders `LaunchExperience` and replaces to `/home`. Roughly 1.8 s:

| Stage | ~ms | What happens |
| --- | --- | --- |
| Bloom | 0 → 900 | Tulip fades in at 0.86 scale over a soft periwinkle wash; the two side petals swing out from the base |
| Reveal | 900 → 1320 | Mark lifts slightly, wordmark and phrase ease up beneath it |
| Hold | → 1800 | The phrase stays readable for a beat |
| Hand-off | 1800 | `router.replace('/home')`, where the same lockup already sits in `BrandHeader` |

Under reduced motion the mark is simply present and the whole thing collapses to ~700 ms. `replace`
keeps the route out of the history stack, so the sequence runs on cold start and never between screens.

---

## Screens

| Route | Screen |
| --- | --- |
| `/` | Launch — tulip bloom, wordmark, *Here for You.* |
| `/home` | Greeting, in-flight sample, navy latest-test hero, key measurements, health trends |
| `/history` | Test history with trend and a review-status filter |
| `/test` | "Ready for your test?" — the four-step process |
| `/insights` | For You · Trends · Learn |
| `/profile` | Results, Appointments, Locations, Device, Settings, Help |
| `/result/[id]` | Full result — value, range, status, review information, clinician note, disclaimer |
| `/processing/[id]` | Live sample progress, labelled as a simulation |
| `/locations` | Search, filters, illustrated map, "Near You" list |
| `/locations/[id]` | Details, capabilities, hours, Book / Directions |
| `/booking/*` | Four steps: service → date & time → review → confirmed |
| `/appointments` | View, reschedule, cancel |
| `/settings` | Account, notifications, privacy, accessibility, medical, about |
| `/notifications` | Read/unread list, opened from the header bell |
| `/clinician` | Reviewer-side demo |
| `/welcome`, `/sign-in` | Onboarding, reached via Settings → Exit demo |

Also built as designed states: loading skeletons, empty history, empty notifications, awaiting review,
processing, missing reference range, no clinician note, no locations matching a search, an incomplete
booking, and a retryable network error.

**Demo-state selector.** In development a control appears above the bottom bar (sliders icon) that
switches the app between its mock states. It is `__DEV__`-guarded and renders nothing in a production
build.

---

## Design

- **Palette** — ESTELA Navy `#0A1F44` for primary action and brand, Soft Navy `#1E3A72` for supporting
  elements, four pastels (periwinkle, mint, lavender, peach) for health categories, Light Gray
  `#F5F7FA` canvas, Dark Text `#0D1424`. One appearance: every reference is light, and pastel category
  surfaces do not survive being darkened.
- **Two status axes** — range status runs on mint/peach, review status on periwinkle/navy. Two mint
  badges side by side read as one repeated fact when they are two independent ones.
- **No red in the result path.** Both directions out of range read as peach — attention without alarm —
  differentiated by icon and label. Red is reserved for genuine failures like a lost connection.
- **Type** — Inter in four weights, one seven-step scale, tabular figures on every measurement.
- **Motion** — the tulip bloom, card entrances, press feedback, a settling range marker. Every
  animation is gated on the OS reduce-motion setting.

### Accessibility

Status is never carried by colour alone — always an icon, a label and supporting text together. Touch
targets are at least 44 pt. Cards and rows expose composed screen-reader labels. The charts carry text
summaries, and the location list is the accessible alternative to the illustrated map. Safe-area insets
are handled centrally, and web gets a keyboard focus ring drawn as an overlay so gaining focus never
shifts the layout.

Verified with no horizontal overflow at 375 × 812, 390 × 844, 393 × 852 and 430 × 932.

---

## Medical content

Wording is centralised in [src/constants/copy.ts](src/constants/copy.ts) so it can be reviewed in one
place. It holds to a few rules:

- Hematocrit is described as **the percentage of blood that is made up of red blood cells**, with an
  explicit line that it is *not* a direct measurement of iron and is one of several measurements a
  clinician reads together.
- Status labels are positional, never verdicts: *Within / Below / Above reference range*, *Awaiting
  review*, *Unable to determine*. No "normal", "healthy", "safe" or "dangerous", and no named
  condition anywhere.
- Reference ranges are only ever read from the record and always carry laboratory attribution. When a
  panel arrives without bounds the app says so and shows no range bar — it never substitutes a range
  from elsewhere. [`deriveRangeStatus`](src/utils/range.ts) returns `indeterminate` whenever the value
  or either bound is missing, so in-range is never a fallback.
- Range status and review status are separate concepts on every screen.
- Insights describe what the demonstration data shows or explain what a measurement is. None concludes
  anything about the patient's health or implies that follow-up is or is not needed.

**Hydration, Inflammation and Cell Health** are demonstration categories reproduced from the founder's
reference, not clinically available assays. Every record carries `isDemoData`, their descriptions say
what the number represents without interpreting it, and the app-level demonstration notice covers them.

`npm test` covers the range classification and date logic directly, because misclassifying a result is
the one bug in this app that would actually matter.

---

## What is simulated

| Area | Reality |
| --- | --- |
| Blood-testing device | No connectivity. `/test` is instructional; `/processing/[id]` is a timer, and both say so on screen. |
| Map | Drawn in SVG. No provider, no API key, no device location. The list is the real interface. |
| Location photograph | Drawn illustration — a remote image is the likeliest thing to fail mid-demo. |
| Appointment availability | Fixed mock slots; one day is deliberately unavailable to show the disabled state. |
| Prices | Demonstration figures for layout. No payment is processed. |
| Add to Calendar | Opens a note saying calendar integration is not implemented. No event is created. |
| Get Directions | Opens a note saying maps integration is not implemented. No route is opened. |
| Clinician review | A one-screen illustration of the reviewer's side, not a clinical tool. |
| Authentication | The sign-in form validates but creates no account and transmits nothing. Biometrics are shown as planned and disabled. |

### Future integrations

Each boundary is isolated to one file: a map provider replaces
[`SimulatedMap`](src/components/locations/SimulatedMap.tsx) and gives `EstelaLocation` real coordinates
instead of `mapPosition`; a scheduling backend replaces the mock data behind
[`AppointmentProvider`](src/hooks/AppointmentProvider.tsx); device telemetry replaces the timer in
`app/processing/[id].tsx`.

## Known limitations

- **Not run on physical hardware.** Verified on web at every target width, and typecheck, lint and
  tests pass — but it has not been run on a real iOS or Android device. Worth doing before showing it:
  `npm start` and scan with Expo Go.
- **The native app icon is still the wordmark, not the tulip.** The founder's sketch shows a tulip
  icon; producing one means rasterising vector paths, which the asset script does not do yet.
- **State is in memory.** Bookings, read notifications and preferences reset on reload.
- **`node_modules` under OneDrive.** This project sits in a synced folder. Excluding `node_modules/`
  and `.expo/` from OneDrive sync makes Metro noticeably faster.
