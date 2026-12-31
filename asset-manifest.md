# SICET Find – Local Visual Asset Manifest

All visual assets in `SICET Find` are 100% self-contained locally under `public/assets/brand/` and `public/assets/illustrations/` so the PWA loads in <0.5s inside SICET campus jammer zones and incurs zero external transfer quota on Firebase Hosting Spark Plan.

## Brand Assets (`public/assets/brand/`)

| Asset Path | Purpose | Format | Origin & License |
| --- | --- | --- | --- |
| `/assets/brand/sicet-find-logo.svg` | Main SICET Find brand emblem (crystal location pin + shield + ID card motif) | SVG | Original custom vector artwork for SICET Find (MIT / Project-owned) |
| `/assets/brand/sicet-find-navbar.svg` | Compact top navigation bar brand badge | SVG | Original custom vector artwork for SICET Find (MIT / Project-owned) |
| `/assets/brand/sicet-find-mono.svg` | Monochrome watermark & print variant (`currentColor`) | SVG | Original custom vector artwork for SICET Find (MIT / Project-owned) |
| `/assets/brand/sicet-find-splash.svg` | PWA splash & onboarding campus crest artwork | SVG | Original custom vector artwork for SICET Find (MIT / Project-owned) |
| `/assets/brand/favicon.svg` | Browser tab & bookmark favicon | SVG | Original custom vector artwork for SICET Find (MIT / Project-owned) |
| `/assets/brand/icon-192.png` | PWA 192×192 install icon (maskable & any) | PNG | Generated locally from SICET Find brand geometry (Project-owned) |
| `/assets/brand/icon-512.png` | PWA 512×512 install icon (maskable & any) | PNG | Generated locally from SICET Find brand geometry (Project-owned) |

## Illustrations & Fallbacks (`public/assets/illustrations/`)

| Asset Path | Purpose | Format | Origin & License |
| --- | --- | --- | --- |
| `/assets/illustrations/campus-hero.svg` | Landing hero architectural illustration of SICET campus (Main Block, Central Library, CSE/IT Block, Auditorium) | SVG | Original custom vector artwork for SICET Find (MIT / Project-owned) |
| `/assets/illustrations/cat-id-card.svg` | Category fallback graphic for College ID Cards when no photo is uploaded | SVG | Original custom vector artwork for SICET Find (MIT / Project-owned) |
| `/assets/illustrations/cat-lab-record.svg` | Category fallback graphic for Lab Records & Notes | SVG | Original custom vector artwork for SICET Find (MIT / Project-owned) |
| `/assets/illustrations/cat-calculator.svg` | Category fallback graphic for Scientific Calculators | SVG | Original custom vector artwork for SICET Find (MIT / Project-owned) |
| `/assets/illustrations/cat-electronics.svg` | Category fallback graphic for Chargers & Electronics | SVG | Original custom vector artwork for SICET Find (MIT / Project-owned) |
| `/assets/illustrations/cat-backpack.svg` | Category fallback graphic for Bags & Bottles | SVG | Original custom vector artwork for SICET Find (MIT / Project-owned) |
| `/assets/illustrations/cat-other.svg` | Category fallback graphic for Other Campus Items | SVG | Original custom vector artwork for SICET Find (MIT / Project-owned) |
| `/assets/illustrations/smart-match-radar.svg` | Weighted Smart Matching Engine visual header | SVG | Original custom vector artwork for SICET Find (MIT / Project-owned) |
| `/assets/illustrations/otp-recovery.svg` | 4-Digit Handover OTP verification & recovery badge | SVG | Original custom vector artwork for SICET Find (MIT / Project-owned) |
| `/assets/illustrations/empty-state.svg` | Empty search/feed state illustration | SVG | Original custom vector artwork for SICET Find (MIT / Project-owned) |
| `/assets/illustrations/error-state.svg` | Error / recovery prompt illustration | SVG | Original custom vector artwork for SICET Find (MIT / Project-owned) |

> **Photo Policy**: Actual user-uploaded photographs (compressed client-side via HTML5 Canvas to JPEG ≤800px) are always displayed directly on item cards and detail views; category SVG fallbacks only render when an item report has no uploaded photo.
