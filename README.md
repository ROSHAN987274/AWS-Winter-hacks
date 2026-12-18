# ResQLink Frontend

Frontend application for ResQLink (Real-Time Volunteer-to-Need Matching and Emergency Response Platform).
ResQLink is an independent volunteer coordination platform.

## Setup and Commands

```bash
npm install
npm run dev
npm run test:roles
npm run audit:design
npm run build
```

Copy `.env.example` to `.env` for local development. With `VITE_USE_MOCKS=true` (or when Cognito variables are unset), authentication uses `src/services/mocks/mockAuth.js` behind `src/services/authService.js`.

## Backend Handoff

All backend endpoints, Cognito claims, visibility projections, error envelopes, S3 presign rules, and open questions for Vivek are documented in [BACKEND_HANDOFF.md](./BACKEND_HANDOFF.md). Do not duplicate endpoint contracts elsewhere.

## AWS Amplify Deployment

Deployment build configuration is in [amplify.yml](./amplify.yml) and the full pre-release checklist is in [RELEASE_CHECKLIST.md](./RELEASE_CHECKLIST.md):
- **Build command**: `npm run build`
- **Output directory**: `dist`
- **SPA Rewrite rule**: Rewrite non-asset paths (`</^[^.]+$|\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|woff2|ttf|map|json)$)([^.]+$)/>`) to `/index.html` (`200`).

## Role Separation and Access Control

Frontend route guards and `can()` checks are a **UX layer only**. The backend (API Gateway authorizer and Lambda handlers) must enforce role, account status, and resource ownership on every API endpoint.

### Role Matrix

| Role | Entry Point | Portal Shell | Allowed Capabilities | Explicitly Forbidden |
| --- | --- | --- | --- | --- |
| `CITIZEN` | `/login` | `CitizenLayout` (`CITIZEN PORTAL`) | `emergency:create`, `emergency:read_own`, `history:read_own`, `notification:read_own`, `support:contact` | Other citizens' requests, queue, dispatch, status transitions, user management |
| `VOLUNTEER` | `/login` | `VolunteerLayout` (`VOLUNTEER PORTAL`) | `volunteer:profile_edit`, `volunteer:toggle_availability`, `assignment:respond`, `assignment:update_status`, `volunteer:history_read` | Reporting emergencies as volunteer, full queue, other volunteers, reassignment, escalation, citizen contact before acceptance |
| `COORDINATOR` | `/staff/login` | `CoordinatorLayout` (`COORDINATION DESK`) | `emergency:read_all`, `emergency:review`, `emergency:set_priority`, `assignment:manage`, `emergency:escalate`, `resource:allocate`, `volunteer:read_available`, `assignment:confirm_resolved` | User/role management, platform config, creating citizen reports unless phone-intake feature is added |
| `ADMIN` | `/staff/login` | `AdminLayout` (`ADMINISTRATION`) | `user:manage`, `user:set_role`, `platform:config`, `audit:read` | Operational dispatch screens, queue review, emergency status changes, volunteer assignment |

### Route Table

- Public (`PublicLayout`): `/`, `/login` (Citizen & Volunteer), `/register` (Citizen & Volunteer only), `/staff/login` (Coordinator & Admin only), `/forgot-password`
- Citizen (`CitizenLayout`, `CITIZEN` only): `/citizen/dashboard`, `/citizen/report`, `/citizen/track`, `/citizen/track/:id`, `/citizen/history`, `/citizen/support`
- Volunteer (`VolunteerLayout`, `VOLUNTEER` only): `/volunteer/dashboard`, `/volunteer/availability`, `/volunteer/profile`, `/volunteer/history`
- Coordinator (`CoordinatorLayout`, `COORDINATOR` only): `/coordinator/dashboard`, `/coordinator/map`, `/coordinator/volunteers`, `/coordinator/resources`, `/coordinator/escalations`
- Admin (`AdminLayout`, `ADMIN` only): `/admin/dashboard`, `/admin/approvals`, `/admin/platform`, `/admin/audit`

### How `can()` Works

1. `src/utils/permissions.js` is the single source of truth for permissions, route rules, and navigation (`NAV_BY_ROLE`).
2. Components call `can(user, 'permission:name')` rather than inline `role ===` comparisons (enforced by `npm run audit:design`).
3. Services (`emergencyService.js`, `assignmentService.js`, `dispatchService.js`, `adminService.js`) call `assertPermission(user, ...)` before any network or mock call, throwing `ForbiddenError` if unauthorized.
4. Status transitions are governed by `STATUS_TRANSITIONS` in `src/utils/constants.js` and checked via `canTransitionStatus(user, fromStatus, toStatus)`.

### Adding a New Route or Navigation Item

1. Register any new permission string in `ROLE_PERMISSIONS` inside `src/utils/permissions.js` (submit a PR to Roshan if adding permissions for Volunteer or Coordinator modules).
2. Add the item `{ to, label, permission }` under the matching role in `NAV_BY_ROLE` inside `src/utils/permissions.js`. Navigation renders automatically only when `can(user, item.permission)` returns `true`.
3. Add the `<Route>` inside the matching role block in `src/App.jsx` wrapped by `<ProtectedRoute allowedRoles={[ROLES.YOUR_ROLE]}>`.

### Dev-Only Mock Role Switcher

When running locally (`import.meta.env.DEV && VITE_USE_MOCKS === 'true'`), `/login` and `/staff/login` load a collapsed `Dev: mock accounts` button in the bottom-left corner (`src/components/dev/DevMockAccountDrawer.jsx`):
- `/login` lists only Citizen and Volunteer mock users from `src/services/mocks/mockUsers.js`.
- `/staff/login` lists only Coordinator and Admin mock users.
- Production builds (`npm run build`) strip this drawer completely.

## Team Integration Rules

- **Roshan**: Shared design system, role shells, landing page, auth UI, Citizen Portal, permissions & frontend infrastructure.
- **Hector**: Volunteer module (`src/pages/volunteer/`).
- **Raj**: Coordinator module (`src/pages/coordinator/`).
- **Vivek**: Backend, AWS infrastructure, Cognito, matching engine.

Mandatory rules for Hector and Raj:
1. Build pages inside `VolunteerLayout` or `CoordinatorLayout` and reuse `src/components/common/*` with custom Tailwind tokens only.
2. Register new permissions in `src/utils/permissions.js` via PR to Roshan; never write inline `role ===` checks in components or pages.
3. Never import files across `pages/citizen`, `pages/volunteer`, `pages/coordinator`, or `pages/admin` (enforced by `eslint.config.js` and `npm run audit:design`).
4. Run both `npm run test:roles` and `npm run audit:design` before opening a pull request.
5. Never commit `.env` or AWS credentials.

## Design System and References

All UI follows `DESIGN_BRIEF.md` and is enforced by `npm run audit:design`:
- **Humanitarian & civic UX patterns**: Clean mobile-first reporting, honest product-fact bands, segmented tabs, interactive diagrams, WCAG 2.2 AA contrast, GOV.UK form validation and Error Summary patterns.
- **Libraries**: React 18 (MIT), Vite (MIT), Tailwind CSS (MIT), React Router (MIT), Axios (MIT), React Hook Form (MIT), Zod (MIT), Lucide React (ISC), self-hosted `@fontsource` families (`Archivo`, `Atkinson Hyperlegible Next`, `JetBrains Mono`, `Noto Sans Tamil`, `Noto Sans Devanagari`), Vitest / React Testing Library (MIT, devDependencies).

## Shared Component Library Props

Core components live in `src/components/common/` and use custom ResQLink design tokens exclusively:
- `Button`: `{ variant: 'primary' | 'danger' | 'navy' | 'outline' | 'secondary' | 'ghost', size: 'sm' | 'md' | 'lg', loading, disabled, fullWidth, type }` (`primary`/`danger` are `#D7263D` rescue-red; `navy` is `#0B1B2E`).
- `Input` / `Select` / `Textarea`: `{ id, label, hint, error, required, disabled, ... }`.
- `Chip`: `{ tone: 'neutral' | 'white' | 'red' | 'amber' | 'sun' | 'leaf' | 'teal' | 'navy', selected, onClick, icon }`.
- `Tabs`: `{ items: [{ id, label, content }], activeId, onChange, label }` (arrow keys, Home/End, swipe).
- `Accordion`: `{ items: [{ id, title, content }], defaultOpenId }`.
- `Modal` / `Drawer`: `{ isOpen, onClose, title, children, footer? }` (`Drawer` adds `side: 'left' | 'right'`).
- `Toast`: `{ message, tone: 'info' | 'success' | 'warning' | 'error', onDismiss }`.
- `Skeleton` / `Loader`: `{ lines }` / `{ label, fullScreen }`.
- `StatCounter`: `{ value, suffix, label }` (scroll count-up when motion is enabled).
- `Section`: `{ id, band: 'paper' | 'white' | 'sand' | 'navy', overline, heading, subtext, headerAction, headerAlign }`.
- `Photo`: `{ slot, ratio: '16/9' | '4/3' | '1/1' | '3/2', alt, rounded, compact }` (mapped via `src/config/photoSlots.js` and documented in `PHOTO_SHOTLIST.md`).
- `StoryCard` / `TestimonialSlider`: `{ stories, sampleBadge }`.
- `Timeline` / `StatusTracker`: `{ items }` (9 statuses) / `{ currentStatus }` (5 grouped stages).
- `StatusBadge` / `PriorityTag`: `{ status, compact }` / `{ priority, showBar }`.
- `CategoryTile` / `UrgencyButton` / `Stepper`: `{ code, label, hint, to, selected, onClick }` / `{ code, label, description, selected, onClick }` / `{ value, onChange, min, max, label }`.
- `EmptyState`: `{ title, description, action, variant: 'no-requests' | 'no-notifications' | 'no-results' | 'offline' | '404' | '403' | 'pending' }`.

## Localization Notice

UI copy lives in `src/i18n/en.js`, `src/i18n/ta.js`, and `src/i18n/hi.js`:
- **English (`en`)**: Verified editorial copy within strict landing text-budget limits.
- **Tamil (`ta`) & Hindi (`hi`)**: Machine-translated — **needs native review** before public launch.
