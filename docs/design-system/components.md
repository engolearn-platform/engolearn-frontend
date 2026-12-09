# Component Specifications

## Learning surfaces

Navigation reference correction: all category/subgroup count badges use learning-mint (#DDF5F4) with primary (#006565), including zero. The actual learning category uses learning-nav-active (#F5FEFE) and learning-nav-border (#C4DFDF); completed categories stay neutral. Selected leaf rows use solid primary/white with a “Đang xem” pill and retain their completion icon. Header resume is always present during an active learning attempt, subtle at its frontier and mint-highlighted elsewhere. Review has no invented learning frontier/resume. The duplicate sidebar overall-progress summary is removed; the page header retains it.

Lesson/review cards use `learning-outline` with white primary cards, neutral nested examples, `learning-mint`/`learning-mint-border` for viewed rows, learner/customer dialogue and positive feedback, and `learning-note`/`learning-note-ink` for existing tips and word-class badges. Tokens are declared centrally in tokens.yaml/App.css; the global header/palette stays unchanged. Speaker labels remain the API names; unknown roles use neutral styling. Keep English stronger than translations, meaningful 16–20px icons and 48px actions. Selected/completed/current/locked states retain text/icons as well as color.

## Button

### Primary

- Background: primary
- Text: on-primary
- Radius: md / 12px
- Font: label-lg
- Font weight: 600

### Secondary

- Background: transparent
- Border: 1px
- Text: on-surface
- Radius: md

### Icon Button

- Minimum touch target: 48x48px
- Icon: line style
- Stroke: 2px

---

## Learning Card

- Radius: lg / 16px
- Border: 1px outline-variant
- Internal padding: 20px
- Background: surface-container-lowest

Use for:

- vocabulary
- grammar
- exercise prompts

## Learner App Shell — V1 (2026-12-09)

The shared LearningLayout uses a 256px expanded / 72px compact desktop sidebar and a 64px top bar. Below 768px, the existing accessible dialog becomes the navigation drawer. The approved App Shell V1 prototype is the visual reference; keep the existing Hanken Grotesk and EngoLearn tokens.

- Home is standalone; visible groups are Learning, Practice and Assessment. Unavailable dictionary/review entries are hidden. Existing route matching, topic submenu, keyboard-accessible compact flyout and stored compact preference remain intact.
- App Shell separators use the dedicated app-shell-divider (#E6EBED) token; navigation hover uses surface-container-low, with a thin primary focus-visible outline for keyboard navigation. Global card borders remain unchanged.
- Active navigation uses learning-mint and primary without a ring. Top bar shows the page label or submenu breadcrumb; no greeting or CEFR badge. CEFR provider remains available to learning content.
- Account trigger shows initials and the profile display name when available (email-prefix fallback; AuthUser has no display-name field). Full email, profile, existing role-gated management link, subscription, usage, purchase history and logout stay in the account dropdown. No route, authorization or API changes.
- Dashboard content, standalone learning/attempt flows, management layout, public navigation and Companion are out of scope.

Verify expanded/compact geometry, submenu/route selection, dropdown and mobile drawer against the real FE/BE, plus build and lint.
