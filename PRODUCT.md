# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React 18 + Vite, Tailwind CSS, lucide-react icons, recharts for charts. Existing codebase (not greenfield).

## Users

Gym-goers tracking their strength training. Started as a personal project for the owner, but potentially multi-user going forward (shared/installed by others as a PWA, each with their own locally-stored data — no backend/auth currently exists).

## Product Purpose

A workout-tracking PWA for weightlifting: log exercises, weights, reps and sets per session, track progress over time, and compare performance across different gyms (since equipment/weights differ between locations, e.g. Basic-Fit machines vs. free weights). Success = the user reliably logs sets during a workout (fast, low-friction, usable mid-set at the gym) and can later see meaningful progress trends.

## Positioning

Distinguishes itself by tracking weights **per gym location**, not just per exercise — useful because machine resistance/weight increments vary between gyms, which generic trackers ignore.

## Operating Context

- Used primarily mid-workout, one-handed, on a phone, often with sweaty hands / low attention — installed as a PWA (works offline, localStorage-backed).
- Screens: exercise browser/tracker (muscle-group based, with anatomical illustrations), active workout session with rest timer, session templates, history, progress charts, gym comparison, settings.
- Existing exercise database organized by muscle group (chest, back, legs, shoulders, biceps, triceps, forearms, core) plus a Basic-Fit machines set.
- Offline-first: service worker, install prompt, online/offline indicator, update-available banner.

## Capabilities and Constraints

- No backend/server: all data is local (localStorage). Multi-user is aspirational, not yet implemented — no auth/sync exists today, so the current redesign must not assume a backend.
- Supports kg/lbs unit conversion (per user settings).
- No specific gym names, app name, or brand identity are locked — free to redesign visuals, including replacing the current dark iOS-style theme.

## Brand Commitments

None locked. App name/branding is open for the redesign to (re)define if useful.

## Evidence on Hand

No real user testimonials, screenshots, or external assets on hand beyond the current in-repo implementation (current dark theme, muscle SVG illustrations, exercise data). Treat the current UI as an anti-reference/evidence baseline for the redesign, not as content to fabricate around.

## Product Principles

- Logging a set must stay fast and thumb-friendly — never let visual ambition slow down mid-workout use.
- Per-gym weight tracking is core differentiation; the redesign must keep it visible and easy, not bury it.
- Offline-first and installable: every screen must work with no network and communicate offline/update state clearly.
- Built for one-handed, sweaty, distracted use at the gym — large touch targets, high contrast, minimal reading required mid-set.
