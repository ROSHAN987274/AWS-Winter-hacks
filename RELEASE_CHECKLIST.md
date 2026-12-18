# ResQLink Frontend Release and Demo Readiness Checklist

## 1. AWS Amplify Deployment Setup

1. Connect the Git repository in **AWS Amplify Console**.
2. Set **App root** to `frontend` (or use the included [amplify.yml](./amplify.yml)).
3. Confirm **Build command**: `npm run build` (optionally preceded by `npm run audit:design`).
4. Confirm **Output directory**: `dist`.
5. Configure **Environment Variables** in Amplify Console (never commit `.env`):
   - `VITE_API_URL` = API Gateway stage HTTPS URL (from Vivek)
   - `VITE_AWS_REGION` = AWS region, e.g. `ap-south-1`
   - `VITE_COGNITO_USER_POOL_ID` = Cognito User Pool ID
   - `VITE_COGNITO_CLIENT_ID` = Cognito SPA App Client ID (no client secret)
   - `VITE_MAP_NAME` = Amazon Location Map name
   - `VITE_MAP_API_KEY` = Amazon Location browser API key (referrer-restricted)
   - `VITE_USE_MOCKS` = `false` (for live backend) or `true` (for standalone UI preview)
6. Add **Rewrites and Redirects** rule for React Router SPA routes:
   - **Source address**: `</^[^.]+$|\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|woff2|ttf|map|json)$)([^.]+$)/>`
   - **Target address**: `/index.html`
   - **Type**: `200 (Rewrite)`

---

## 2. Pre-Release Verification Gate

- [x] `npm test` — all unit, role-separation, Citizen Core, Tracking/History, Integration, and Release suites pass.
- [x] `npm run test:roles` — route access matrix, nav isolation, permission matrix, ownership masking, and sign-out cleanup pass.
- [x] `npm run audit:design` — 0 findings across all source files and `index.html`.
- [x] `npm run build` — clean Vite production bundle in `dist/`, with `DevMockAccountDrawer` stripped from production JS.
- [x] Zero `console.log` statements in `src/` application code.
- [x] Zero exposed AWS secrets or client secrets in repository or `.env.example`.

---

## 3. Demo Readiness Script (Mock or Live Mode)

1. **Public Landing (`/`)**:
   - Confirm `"For life-threatening emergencies, call 112 first."` sits directly beneath the primary red `"Report emergency"` CTA above the fold at `1280x720`.
   - Confirm the right-hand Dispatch queue board shows 5 Chennai sample entries labelled `"Sample data for illustration. Not live."`
   - Confirm footer displays `"ResQLink is an independent volunteer coordination platform."`
2. **Citizen Portal (`/login` -> `/citizen/dashboard` -> `/citizen/report` -> `/citizen/track/:id` -> `/citizen/history`)**:
   - Sign in as Citizen (`Priya Raman`).
   - Show ruled summary strip (`Total | Active | Resolved`), active requests, and `NotificationBell` unread count + mark-read.
   - Submit an emergency report with category, priority bar, affected people stepper, description, GPS or manual Chennai address, phone, and optional image -> redirect to live tracking.
   - Inspect 9-stage vertical timeline, `EmergencyMap`, and `"Automated intake summary"` (on `RSQ1042`).
   - Filter/search on `/citizen/history`.
3. **Role Separation Proof**:
   - Signed-in Citizen visiting `/coordinator/dashboard` sees HTTP 403 `"You do not have access to this page"` inside `CITIZEN PORTAL` shell.
   - Public navbar when signed in shows only `"Go to dashboard"` and `"Sign out"`.
   - Staff roles (`Coordinator`, `Admin`) sign in via `/staff/login` only.

---

## 4. Screenshot & Viewport Verification Checklist

| View | 360px | 768px | 1280px | Notes |
| --- | --- | --- | --- | --- |
| Landing (`/`, anonymous) | [x] | [x] | [x] | Above-the-fold hero + 5-row sample table |
| Landing (`/`, signed in) | [x] | - | [x] | Navbar shows `Go to dashboard` + `Sign out` only |
| Public Sign-in (`/login`) | [x] | - | [x] | No inline mock table; `What each account type can do` |
| Staff Sign-in (`/staff/login`) | [x] | - | [x] | `Authorised staff only`; no registration link |
| Register (`/register`) | - | - | [x] | Single-column, 44px `<select>`, 2-step email verify |
| Citizen Dashboard (`/citizen/dashboard`) | [x] | [x] | [x] | Cards at 360/768px, 7-col table at lg+ |
| Report Emergency (`/citizen/report`) | [x] | [x] | [x] | Sticky submit bar at 360px, GOV.UK `ErrorBanner` |
| Track Emergency (`/citizen/track/RSQ1042`) | [x] | [x] | [x] | 9-status timeline, map, AI summary |
| Request History (`/citizen/history`) | [x] | [x] | [x] | Search/status/category filters |
| 403 Page (`/coordinator/dashboard` as Citizen) | [x] | - | [x] | Rendered inside Citizen shell |
| Volunteer / Coordinator / Admin Consoles | [x] | - | [x] | Role tags and scoped service checks |
