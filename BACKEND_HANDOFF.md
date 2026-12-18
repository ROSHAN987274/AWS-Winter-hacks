# ResQLink Backend Handoff Specification

**Owner (Frontend):** Roshan
**Target Owner (Backend & AWS):** Vivek
**Teammate Modules:** Hector (Volunteer), Raj (Coordinator)
**Status Markers:** Every specification item is tagged `CONFIRMED`, `ASSUMPTION`, or `NEEDS DECISION`. Nothing is final until Vivek signs off.

---

## 1. Purpose and How to Use This File

This document is the single source of truth for connecting the ResQLink React frontend (`frontend/`) to the AWS backend (API Gateway, Lambda, DynamoDB, Cognito, S3, EventBridge, SNS, Bedrock, Amazon Location Service). Vivek can implement every backend endpoint, authorizer, and payload projection from this file alone without reading React components. Once deployed and `.env` values are supplied, the frontend switches from local mocks (`VITE_USE_MOCKS=true`) to the live backend (`VITE_USE_MOCKS=false`) with zero code changes.

### Sign-Off Checklist

| Item | Status | Owner | Date |
| --- | --- | --- | --- |
| Environment & Cognito client values (Section 2) | NEEDS DECISION | Vivek | Pending |
| Cognito token claim (`custom:role` vs `cognito:groups`) (Section 3) | NEEDS DECISION | Vivek | Pending |
| Volunteer approval workflow (`PENDING` vs `PENDING_APPROVAL`) (Section 3) | ASSUMPTION | Vivek | Pending |
| Citizen & Volunteer endpoint contracts (Section 5) | ASSUMPTION | Vivek / Roshan | Pending |
| Volunteer (Hector) & Coordinator (Raj) endpoint contracts (Section 5) | ASSUMPTION | Vivek / Hector / Raj | Pending |
| Status transition & escalation authority (Section 7) | ASSUMPTION | Vivek / Raj | Pending |
| Server-side visibility filtering rules (Section 8) | ASSUMPTION | Vivek | Pending |
| Standard error JSON envelope & 404 masking (Section 10) | ASSUMPTION | Vivek / Roshan | Pending |
| S3 presigned upload & CORS origins (Sections 11-12) | ASSUMPTION | Vivek | Pending |
| Polling vs WebSocket decision (Section 13) | NEEDS DECISION | Vivek | Pending |
| Bedrock `ai_analysis` payload shape (Section 14) | NEEDS DECISION | Vivek | Pending |
| Amazon Location browser auth method (Section 15) | NEEDS DECISION | Vivek | Pending |

---

## 2. Environment and Handover Values

The frontend reads only public Vite build-time variables (`VITE_*`). Never expose IAM secret keys, Cognito client secrets, or database credentials in the frontend.

| Variable | Status | Required Value / Purpose |
| --- | --- | --- |
| `VITE_API_URL` | NEEDS DECISION | Base HTTPS URL of API Gateway stage, e.g. `https://api.resqlink.example.org/prod` (no trailing slash). |
| `VITE_AWS_REGION` | NEEDS DECISION | AWS region hosting Cognito, S3, and Location Service, e.g. `ap-south-1`. |
| `VITE_COGNITO_USER_POOL_ID` | NEEDS DECISION | Cognito User Pool ID, e.g. `ap-south-1_xxxxxxxxx`. |
| `VITE_COGNITO_CLIENT_ID` | NEEDS DECISION | Cognito App Client ID (public SPA client). **Must have NO client secret.** |
| `VITE_MAP_NAME` | NEEDS DECISION | Amazon Location Service Map resource name, e.g. `resqlink-chennai-map`. |
| `VITE_COGNITO_IDENTITY_POOL_ID` | NEEDS DECISION | Required if browser MapLibre tiles use Cognito Identity Pool unauthenticated/authenticated AWS credentials (Section 15). |
| `VITE_USE_MOCKS` | CONFIRMED | `true` for offline/mock development; `false` for live AWS backend integration. |

**Important:** The Cognito App Client configured for the browser SPA **must be created without a client secret** (`GenerateSecret: false`), because public browser apps cannot keep a client secret confidential.

---

## 3. Authentication

The frontend authenticates via `aws-amplify` (client-side Cognito SDK) wrapped behind `src/services/authService.js`.

### 3.1 Cognito User Flows Used by Frontend
- **Sign up (`signUp`)**: Collects full name, email, phone, role (`CITIZEN` or `VOLUNTEER` only), and preferred language (`en`, `ta`, `hi`).
- **Email verification (`confirmSignUp`)**: Submits the 6-digit verification code sent by Cognito to the user's email.
- **Sign in (`signIn`)**: Authenticates with email and password.
  - Public portal (`/login`): Accepts `CITIZEN` and `VOLUNTEER` only. If a `COORDINATOR` or `ADMIN` authenticates on `/login`, the frontend signs them out immediately and displays `"This portal is for citizen and volunteer accounts only."`
  - Staff portal (`/staff/login`): Accepts `COORDINATOR` and `ADMIN` only. If a `CITIZEN` or `VOLUNTEER` authenticates on `/staff/login`, the frontend signs them out immediately and displays `"This account does not have staff access."`
- **Forgot password (`forgotPassword` / `confirmForgotPassword`)**: Requests 6-digit reset code by email, then confirms code + new password (min 8 chars, 1 uppercase, 1 digit).

### 3.2 Token & API Gateway Authorizer
- **ASSUMPTION: confirm** `[ ]` The frontend Axios interceptor attaches the **Cognito ID token** (`Authorization: Bearer <idToken>`) because custom attributes (`custom:role`, `name`, `phone_number`) live on the ID token rather than the access token.
- **NEEDS DECISION**: Confirm whether API Gateway Cognito Authorizer validates the **ID token** (recommended) or **Access token**, and confirm token TTL.

### 3.3 Role & Sign-Up Attributes
- **NEEDS DECISION**: Where does the authoritative role live in Cognito?
  - Option A (Recommended): Cognito Groups (`cognito:groups` claim containing `CITIZEN`, `VOLUNTEER`, `COORDINATOR`, or `ADMIN`) paired with a Pre-Token Generation / Post-Confirmation trigger that prevents self-assigning `COORDINATOR` or `ADMIN`.
  - Option B: Custom attribute `custom:role` (read-only after registration or validated by Pre-SignUp Lambda so users cannot pass `COORDINATOR` or `ADMIN`).
- **ASSUMPTION: confirm** `[ ]` Sign-up attributes sent to Cognito:
  - `email` (username / sign-in alias)
  - `name` (full name, 2-80 chars)
  - `phone_number` (E.164 format, e.g. `+919840112233`)
  - `custom:role` (`CITIZEN` or `VOLUNTEER`; rejected server-side if `COORDINATOR` or `ADMIN`)
  - `custom:preferred_language` (`en` | `ta` | `hi`)

### 3.4 Volunteer Approval & Account States
- **Account states expected**: `ACTIVE`, `PENDING_APPROVAL` (currently represented as `PENDING` in frontend mock constants — normalize during Phase 4 alignment), `SUSPENDED`.
- **ASSUMPTION: confirm** `[ ]` Self-registered `CITIZEN` accounts become `ACTIVE` immediately upon email verification. Self-registered `VOLUNTEER` accounts enter `PENDING_APPROVAL` until an `ADMIN` approves them.
- **ASSUMPTION: confirm** `[ ]` The frontend learns the authoritative `role` and `status` from the Cognito token claim and `GET /users/me`. Users in `PENDING_APPROVAL` or `SUSPENDED` are blocked at `ProtectedRoute` and must also be blocked at API Gateway / Lambda.

---

## 4. Roles and Permissions

Frontend `can()` helpers (`src/utils/permissions.js`) are a **UX layer only**. The backend must enforce every permission and ownership check on every request.

### 4.1 `CITIZEN`
| Allowed Actions | Permission Key | Forbidden Actions |
| --- | --- | --- |
| Create emergency report | `emergency:create` | View other citizens' requests |
| View & track own requests | `emergency:read_own` | View full queue or map |
| View own request history | `history:read_own` | Assign or reassign volunteers |
| View & mark own notifications | `notification:read_own` | Change emergency status or priority |
| View support desk info | `support:contact` | View volunteer lists or user lists |

### 4.2 `VOLUNTEER`
| Allowed Actions | Permission Key | Forbidden Actions |
| --- | --- | --- |
| Edit onboarding profile & consent | `volunteer:profile_edit` | Submit citizen emergencies as volunteer |
| Toggle availability status | `volunteer:toggle_availability` | View full emergency queue |
| Accept or decline assignment offers | `assignment:respond` | View other volunteers |
| Update accepted task (`EN_ROUTE`, `IN_PROGRESS`, `RESOLVED`) | `assignment:update_status` | Reassign or escalate requests |
| View own task history | `volunteer:history_read` | View citizen contact/exact address before `ACCEPTED` |

### 4.3 `COORDINATOR`
| Allowed Actions | Permission Key | Forbidden Actions |
| --- | --- | --- |
| View full queue & operational map | `emergency:read_all` | Manage user accounts or roles |
| Move `SUBMITTED -> UNDER_REVIEW -> MATCHING` | `emergency:review` | Change platform configuration |
| Set or change priority | `emergency:set_priority` | View admin audit logs (unless granted) |
| Assign, reassign, or unassign volunteers | `assignment:manage` | Create citizen reports unless a dedicated phone-intake endpoint is added |
| Escalate or de-escalate incidents | `emergency:escalate` | |
| Allocate relief resources | `resource:allocate` | |
| View available volunteers (authorised) | `volunteer:read_available` | |
| Confirm `RESOLVED` closure | `assignment:confirm_resolved` | |

### 4.4 `ADMIN`
| Allowed Actions | Permission Key | Forbidden Actions |
| --- | --- | --- |
| List users, approve volunteers, suspend, create coordinators | `user:manage` | Dispatch or assign volunteers |
| Assign roles | `user:set_role` | Change emergency status or priority |
| Configure platform settings | `platform:config` | Report emergencies or view operational queue details |
| Read audit log | `audit:read` | Any operational dispatch screen |

---

## 5. Endpoint Reference

All authenticated endpoints require:
- Header `Authorization: Bearer <cognitoIdToken>`
- Header `Content-Type: application/json` (for JSON bodies)

### 5.1 Citizen & Shared Core Endpoints

#### 1. `POST /emergencies` (ASSUMPTION: confirm `[ ]`)
- **Purpose**: Create a new emergency report.
- **Roles allowed**: `CITIZEN` (`ACTIVE` only).
- **Headers**: `Authorization`, `Content-Type: application/json`.
- **Path / Query params**: None.
- **Request Body Validation** (matches `emergencyReportSchema` in `src/utils/validators.js`):
  - `category`: string, required, enum (`MEDICAL`, `FLOOD_RESCUE`, `FIRE`, `FOOD`, `SHELTER`, `TRANSPORTATION`, `MISSING_PERSON`, `OTHER`)
  - `priority`: string, required, enum (`CRITICAL`, `HIGH`, `MEDIUM`, `NORMAL`)
  - `affectedCount`: integer, required, `1` to `500`
  - `preferredLanguage`: string, required, enum (`en`, `ta`, `hi`)
  - `description`: string, required, trimmed `15` to `1500` chars
  - `requiredAssistance`: array of strings, optional (enum values in Section 6)
  - `locality`: string, optional, max `120` chars
  - `address`: string, conditional required (`>= 5` chars if `coordinates` is null/absent; max `300` chars)
  - `coordinates`: object `{ lat: number (-90..90), lng: number (-180..180) } | null`, conditional required if `address` is empty
  - `contactPhone`: string, required, Indian mobile format `/^(\+91[\-\s]?)?[6-9]\d{9}$/`
  - `attachmentKey`: string | null, optional, S3 object key returned by `POST /uploads/presign`
- **Ownership**: Backend must derive `ownerId` strictly from the verified JWT `sub`, ignoring any client-supplied `ownerId` or `status`, and initialize `status = "SUBMITTED"`.
- **HTTP Status Codes**: `201 Created`, `400`, `401`, `403`, `422`, `429`, `500`.

Example Request:
```json
{
  "category": "FLOOD_RESCUE",
  "priority": "CRITICAL",
  "affectedCount": 3,
  "preferredLanguage": "en",
  "description": "Water entered ground floor up to 3 feet. Two elderly adults need boat evacuation.",
  "requiredAssistance": ["EVACUATION_RESCUE", "MOBILITY_SUPPORT"],
  "locality": "Adyar, Gandhi Nagar",
  "address": "14, 2nd Crescent Park Road, Gandhi Nagar, Adyar, Chennai 600020",
  "coordinates": { "lat": 13.0067, "lng": 80.2564 },
  "contactPhone": "+919840112233",
  "attachmentKey": "uploads/usr-cit-01/1765948000-flood.jpg"
}
```

Example Response (`201 Created`):
```json
{
  "id": "RSQ1042",
  "category": "FLOOD_RESCUE",
  "priority": "CRITICAL",
  "status": "SUBMITTED",
  "locality": "Adyar, Gandhi Nagar",
  "address": "14, 2nd Crescent Park Road, Gandhi Nagar, Adyar, Chennai 600020",
  "coordinates": { "lat": 13.0067, "lng": 80.2564 },
  "affectedCount": 3,
  "description": "Water entered ground floor up to 3 feet. Two elderly adults need boat evacuation.",
  "requiredAssistance": ["EVACUATION_RESCUE", "MOBILITY_SUPPORT"],
  "preferredLanguage": "en",
  "attachmentKey": "uploads/usr-cit-01/1765948000-flood.jpg",
  "assignedVolunteer": null,
  "coordinatorContact": null,
  "ai_analysis": null,
  "createdAt": "2026-12-17T04:45:00.000Z",
  "updatedAt": "2026-12-17T04:45:00.000Z"
}
```

#### 2. `GET /emergencies/my` (ASSUMPTION: confirm `[ ]`)
- **Purpose**: List all emergencies created by the authenticated citizen.
- **Roles allowed**: `CITIZEN` (`ACTIVE` only).
- **Query params (optional)**: `status`, `category`, `limit`, `cursor` (currently client-side filtering is used; server pagination supported if `{ items, nextCursor }` or array is returned).
- **Ownership**: Filter strictly by `ownerId === callerSub`. Project `assignedVolunteer` only when `status` is `ACCEPTED` or later.
- **HTTP Status Codes**: `200 OK`, `401`, `403`, `500`.

Example Request: `GET /emergencies/my` (no body)

Example Response (`200 OK`):
```json
[
  {
    "id": "RSQ1042",
    "category": "FLOOD_RESCUE",
    "priority": "CRITICAL",
    "status": "EN_ROUTE",
    "locality": "Adyar, Gandhi Nagar",
    "address": "14, 2nd Crescent Park Road, Gandhi Nagar, Adyar, Chennai 600020",
    "coordinates": { "lat": 13.0067, "lng": 80.2564 },
    "affectedCount": 3,
    "description": "Water entered ground floor up to 3 feet. Two elderly adults need boat evacuation.",
    "requiredAssistance": ["EVACUATION_RESCUE", "MOBILITY_SUPPORT"],
    "preferredLanguage": "en",
    "attachmentKey": null,
    "assignedVolunteer": {
      "firstName": "Karthik",
      "phone": "+919840223344"
    },
    "coordinatorContact": {
      "deskName": "Adyar Zone Desk",
      "phone": "+914424419112"
    },
    "createdAt": "2026-12-17T04:45:00.000Z",
    "updatedAt": "2026-12-17T05:12:00.000Z"
  }
]
```

#### 3. `GET /emergencies/{id}` (ASSUMPTION: confirm `[ ]`)
- **Purpose**: Fetch tracking detail for a single emergency owned by the citizen.
- **Roles allowed**: `CITIZEN` (`ACTIVE` only).
- **Path params**: `id` (string, e.g. `RSQ1042`).
- **Ownership**: Verify `record.ownerId === callerSub`. If not found OR owned by a different citizen, return **HTTP `404`** (`"Request not found"`) so ID existence is never leaked.
- **HTTP Status Codes**: `200 OK`, `401`, `404`, `500`.

Example Request: `GET /emergencies/RSQ1042`

Example Response (`200 OK`):
```json
{
  "id": "RSQ1042",
  "category": "FLOOD_RESCUE",
  "priority": "CRITICAL",
  "status": "EN_ROUTE",
  "locality": "Adyar, Gandhi Nagar",
  "address": "14, 2nd Crescent Park Road, Gandhi Nagar, Adyar, Chennai 600020",
  "coordinates": { "lat": 13.0067, "lng": 80.2564 },
  "affectedCount": 3,
  "description": "Water entered ground floor up to 3 feet. Two elderly adults need boat evacuation.",
  "requiredAssistance": ["EVACUATION_RESCUE", "MOBILITY_SUPPORT"],
  "preferredLanguage": "en",
  "attachmentKey": null,
  "assignedVolunteer": {
    "firstName": "Karthik",
    "phone": "+919840223344"
  },
  "coordinatorContact": {
    "deskName": "Adyar Zone Desk",
    "phone": "+914424419112"
  },
  "ai_analysis": {
    "detectedCategory": "FLOOD_RESCUE",
    "urgency": "CRITICAL",
    "keyDetails": [
      "Boat or high-clearance evacuation",
      "Two elderly residents with limited mobility",
      "Standing water 3 ft inside ground floor"
    ],
    "confidence": 0.92
  },
  "createdAt": "2026-12-17T04:45:00.000Z",
  "updatedAt": "2026-12-17T05:12:00.000Z"
}
```

#### 4. `GET /emergencies/{id}/timeline` (ASSUMPTION: confirm `[ ]`)
- **Purpose**: Fetch chronological status transitions recorded for the emergency.
- **Roles allowed**: `CITIZEN` (owner only).
- **Ownership**: Return `404` if not found or `record.ownerId !== callerSub`.
- **HTTP Status Codes**: `200 OK`, `401`, `404`, `500`.

Example Response (`200 OK`):
```json
[
  {
    "status": "SUBMITTED",
    "timestamp": "2026-12-17T04:45:00.000Z",
    "note": "Emergency report logged by citizen."
  },
  {
    "status": "UNDER_REVIEW",
    "timestamp": "2026-12-17T04:47:00.000Z",
    "note": "Reviewed by Adyar Zone Desk duty coordinator."
  }
]
```

#### 5. `POST /uploads/presign` (ASSUMPTION: confirm `[ ]`)
- **Purpose**: Issue a short-lived S3 presigned PUT URL for optional emergency photo attachment.
- **Roles allowed**: `CITIZEN` (`ACTIVE` only).
- **Request Body**:
  - `contentType`: required enum (`image/jpeg`, `image/png`, `image/webp`)
  - `fileSizeBytes`: required integer, `1` to `5242880` (5 MB)
  - `fileName`: optional string (sanitized server-side; never trusted directly for path traversal)
- **HTTP Status Codes**: `200 OK`, `400`, `401`, `403`, `413`, `422`, `500`.

Example Request:
```json
{
  "contentType": "image/jpeg",
  "fileSizeBytes": 842190,
  "fileName": "velachery-flood.jpg"
}
```

Example Response (`200 OK`):
```json
{
  "uploadUrl": "https://resqlink-attachments.s3.ap-south-1.amazonaws.com/uploads/usr-cit-01/1765948000-velachery-flood.jpg?X-Amz-Signature=...",
  "objectKey": "uploads/usr-cit-01/1765948000-velachery-flood.jpg",
  "expiresInSeconds": 300
}
```

#### 6. `GET /users/me` (ASSUMPTION: confirm `[ ]`)
- **Purpose**: Return authoritative profile, `role`, and `status` for the authenticated user.
- **Roles allowed**: `CITIZEN`, `VOLUNTEER`, `COORDINATOR`, `ADMIN` (including `PENDING_APPROVAL` / `SUSPENDED` so frontend can display account status screen).
- **HTTP Status Codes**: `200 OK`, `401`, `500`.

Example Response (`200 OK`):
```json
{
  "id": "usr-cit-01",
  "fullName": "Priya Raman",
  "email": "priya.raman@resqlink.in",
  "phone": "+919840112233",
  "role": "CITIZEN",
  "status": "ACTIVE",
  "preferredLanguage": "en",
  "locality": "Adyar, Chennai"
}
```

#### 7. `GET /notifications` (ASSUMPTION: confirm `[ ]`)
- **Purpose**: List notifications belonging to the authenticated user.
- **Roles allowed**: `CITIZEN`, `VOLUNTEER`, `COORDINATOR` (`ACTIVE` only).
- **Ownership**: Filter strictly by `userId === callerSub`.
- **HTTP Status Codes**: `200 OK`, `401`, `403`, `500`.

Example Response (`200 OK`):
```json
[
  {
    "id": "ntf-101",
    "category": "STATUS_UPDATE",
    "title": "Responder en route (RSQ1042)",
    "message": "Karthik has departed for Adyar, Gandhi Nagar.",
    "emergencyId": "RSQ1042",
    "createdAt": "2026-12-17T05:12:00.000Z",
    "read": false
  }
]
```

#### 8. `PATCH /notifications/{id}/read` (ASSUMPTION: confirm `[ ]`)
- **Purpose**: Mark a single owned notification as read.
- **Roles allowed**: `CITIZEN`, `VOLUNTEER`, `COORDINATOR`.
- **Ownership**: Return `404` if notification belongs to another user.
- **HTTP Status Codes**: `200 OK`, `401`, `404`, `500`.

Example Response (`200 OK`):
```json
{
  "id": "ntf-101",
  "read": true
}
```

#### 9. `POST /notifications/read-all` (ASSUMPTION: confirm `[ ]`)
- **Purpose**: Mark all notifications for the caller as read.
- **Roles allowed**: `CITIZEN`, `VOLUNTEER`, `COORDINATOR`.
- **HTTP Status Codes**: `200 OK`, `401`, `500`.

Example Response (`200 OK`):
```json
{
  "updatedCount": 1
}
```

---

### 5.2 Volunteer Endpoints (Needed for Hector's Module)

#### 10. `GET /volunteer/assignments` (ASSUMPTION: confirm `[ ]` - Hector)
- **Purpose**: List assignment offers and active tasks assigned to the authenticated volunteer.
- **Roles allowed**: `VOLUNTEER` (`ACTIVE` only).
- **Visibility rule**: Withhold exact `address`, `coordinates`, and `citizenContact` when status is `ASSIGNED` (offer state); include them only once `status` is `ACCEPTED` or later.
- **HTTP Status Codes**: `200 OK`, `401`, `403`, `500`.

Example Response (`200 OK`):
```json
[
  {
    "id": "RSQ1040",
    "category": "TRANSPORTATION",
    "priority": "MEDIUM",
    "status": "ASSIGNED",
    "locality": "Adyar, Gandhi Nagar",
    "address": null,
    "coordinates": null,
    "citizenContact": null,
    "affectedCount": 2,
    "description": "Need clinic transport for dialysis appointment.",
    "createdAt": "2026-12-17T04:50:00.000Z",
    "updatedAt": "2026-12-17T05:00:00.000Z"
  }
]
```

#### 11. `POST /volunteer/assignments/{id}/respond` (ASSUMPTION: confirm `[ ]` - Hector)
- **Purpose**: Accept or decline an assignment offer addressed to this volunteer.
- **Roles allowed**: `VOLUNTEER` (`ACTIVE`, assigned volunteer only).
- **Request Body**: `{ "decision": "ACCEPT" | "DECLINE", "reason"?: string }`.
- **HTTP Status Codes**: `200 OK`, `400`, `401`, `403`, `404`, `409`, `500`.

Example Request:
```json
{
  "decision": "ACCEPT"
}
```

Example Response (`200 OK`):
```json
{
  "assignmentId": "RSQ1040",
  "status": "ACCEPTED",
  "address": "8, 1st Main Road, Gandhi Nagar, Adyar, Chennai 600020",
  "coordinates": { "lat": 13.0071, "lng": 80.2552 },
  "citizenContact": "+919840118899",
  "updatedAt": "2026-12-17T05:04:00.000Z"
}
```

#### 12. `PATCH /volunteer/assignments/{id}/status` (ASSUMPTION: confirm `[ ]` - Hector)
- **Purpose**: Advance accepted task (`ACCEPTED -> EN_ROUTE -> IN_PROGRESS -> RESOLVED`).
- **Roles allowed**: `VOLUNTEER` (assigned volunteer only).
- **Request Body**: `{ "status": "EN_ROUTE" | "IN_PROGRESS" | "RESOLVED", "note"?: string }`.
- **HTTP Status Codes**: `200 OK`, `400`, `401`, `403`, `404`, `409` (invalid transition), `500`.

Example Request:
```json
{
  "status": "EN_ROUTE",
  "note": "Departed from Velachery staging point."
}
```

Example Response (`200 OK`):
```json
{
  "assignmentId": "RSQ1042",
  "status": "EN_ROUTE",
  "updatedAt": "2026-12-17T05:12:00.000Z"
}
```

#### 13. `GET /volunteer/assignments/history` (ASSUMPTION: confirm `[ ]` - Hector)
- **Purpose**: List completed tasks handled by the authenticated volunteer.
- **Roles allowed**: `VOLUNTEER` (`ACTIVE` only).
- **HTTP Status Codes**: `200 OK`, `401`, `403`, `500`.

Example Response (`200 OK`):
```json
[
  {
    "id": "RSQ1036",
    "category": "FOOD",
    "locality": "Adyar, Besant Nagar",
    "status": "RESOLVED",
    "completedAt": "2026-12-16T10:40:00.000Z"
  }
]
```

#### 14. `PUT /volunteer/profile` (ASSUMPTION: confirm `[ ]` - Hector)
- **Purpose**: Save volunteer onboarding skills, languages, travel radius, availability, and location-sharing consent.
- **Roles allowed**: `VOLUNTEER` (and `PENDING_APPROVAL` if onboarding before admin approval is permitted; confirm in Section 20).
- **HTTP Status Codes**: `200 OK`, `400`, `401`, `403`, `422`, `500`.

Example Request:
```json
{
  "skills": ["FIRST_AID", "BOAT_RESCUE"],
  "languages": ["ta", "en"],
  "travelRadiusKm": 10,
  "available": true,
  "locationSharingConsent": true,
  "locality": "Velachery, Chennai"
}
```

Example Response (`200 OK`):
```json
{
  "userId": "usr-vol-01",
  "available": true,
  "travelRadiusKm": 10,
  "updatedAt": "2026-12-17T04:30:00.000Z"
}
```

---

### 5.3 Coordinator Endpoints (Needed for Raj's Module)

#### 15. `GET /coordinator/emergencies` (ASSUMPTION: confirm `[ ]` - Raj)
- **Purpose**: List full emergency queue with filters (`status`, `priority`, `category`, `locality`, `limit`, `cursor`).
- **Roles allowed**: `COORDINATOR` (`ACTIVE` only).
- **HTTP Status Codes**: `200 OK`, `401`, `403`, `500`.

Example Response (`200 OK`):
```json
[
  {
    "id": "RSQ1042",
    "ownerId": "usr-cit-01",
    "category": "FLOOD_RESCUE",
    "priority": "CRITICAL",
    "status": "EN_ROUTE",
    "locality": "Adyar, Gandhi Nagar",
    "affectedCount": 3,
    "citizenContact": "+919840112233",
    "assignedVolunteerId": "usr-vol-01",
    "createdAt": "2026-12-17T04:45:00.000Z",
    "updatedAt": "2026-12-17T05:12:00.000Z"
  }
]
```

#### 16. `PATCH /coordinator/emergencies/{id}/status` (ASSUMPTION: confirm `[ ]` - Raj)
- **Purpose**: Perform coordinator transitions (`SUBMITTED -> UNDER_REVIEW -> MATCHING -> ASSIGNED`, `IN_PROGRESS -> RESOLVED`, or de-escalation).
- **Roles allowed**: `COORDINATOR` (`ACTIVE` only).
- **Request Body**: `{ "status": string, "note"?: string }`.
- **HTTP Status Codes**: `200 OK`, `400`, `401`, `403`, `404`, `409`, `500`.

Example Request:
```json
{
  "status": "UNDER_REVIEW",
  "note": "Verified address with caller."
}
```

Example Response (`200 OK`):
```json
{
  "id": "RSQ1041",
  "status": "UNDER_REVIEW",
  "updatedAt": "2026-12-17T05:15:00.000Z"
}
```

#### 17. `PATCH /coordinator/emergencies/{id}/priority` (ASSUMPTION: confirm `[ ]` - Raj)
- **Purpose**: Update triage priority (`CRITICAL`, `HIGH`, `MEDIUM`, `NORMAL`).
- **Roles allowed**: `COORDINATOR` (`ACTIVE` only).
- **HTTP Status Codes**: `200 OK`, `400`, `401`, `403`, `404`, `500`.

Example Request:
```json
{
  "priority": "CRITICAL"
}
```

Example Response (`200 OK`):
```json
{
  "id": "RSQ1041",
  "priority": "CRITICAL",
  "updatedAt": "2026-12-17T05:16:00.000Z"
}
```

#### 18. `POST /coordinator/emergencies/{id}/assign` (ASSUMPTION: confirm `[ ]` - Raj)
- **Purpose**: Assign, reassign, or unassign (`volunteerId: null`) a volunteer.
- **Roles allowed**: `COORDINATOR` (`ACTIVE` only).
- **HTTP Status Codes**: `200 OK`, `400`, `401`, `403`, `404`, `409`, `500`.

Example Request:
```json
{
  "volunteerId": "usr-vol-01"
}
```

Example Response (`200 OK`):
```json
{
  "emergencyId": "RSQ1041",
  "volunteerId": "usr-vol-01",
  "status": "ASSIGNED",
  "updatedAt": "2026-12-17T05:18:00.000Z"
}
```

#### 19. `POST /coordinator/emergencies/{id}/escalate` (ASSUMPTION: confirm `[ ]` - Raj)
- **Purpose**: Escalate an unassigned or overdue request.
- **Roles allowed**: `COORDINATOR` (`ACTIVE` only).
- **HTTP Status Codes**: `200 OK`, `400`, `401`, `403`, `404`, `500`.

Example Request:
```json
{
  "reason": "No volunteer response within 15 minutes; escalated to Zone Lead."
}
```

Example Response (`200 OK`):
```json
{
  "emergencyId": "RSQ1041",
  "status": "ESCALATED",
  "updatedAt": "2026-12-17T05:25:00.000Z"
}
```

#### 20. `POST /coordinator/emergencies/{id}/resources` (ASSUMPTION: confirm `[ ]` - Raj)
- **Purpose**: Allocate relief resources to an affected location.
- **Roles allowed**: `COORDINATOR` (`ACTIVE` only).
- **HTTP Status Codes**: `201 Created`, `400`, `401`, `403`, `404`, `422`, `500`.

Example Request:
```json
{
  "resourceType": "WATER_PACKETS",
  "quantity": 20,
  "unit": "cases",
  "depot": "Tambaram Relief Store"
}
```

Example Response (`201 Created`):
```json
{
  "allocationId": "RES-401",
  "emergencyId": "RSQ1039",
  "resourceType": "WATER_PACKETS",
  "quantity": 20,
  "allocatedAt": "2026-12-17T05:26:00.000Z"
}
```

#### 21. `GET /coordinator/volunteers/available` (ASSUMPTION: confirm `[ ]` - Raj)
- **Purpose**: List available verified volunteers and authorised coordinates (only volunteers who granted `locationSharingConsent`).
- **Roles allowed**: `COORDINATOR` (`ACTIVE` only).
- **HTTP Status Codes**: `200 OK`, `401`, `403`, `500`.

Example Response (`200 OK`):
```json
[
  {
    "id": "usr-vol-01",
    "fullName": "Karthik Subramanian",
    "locality": "Velachery, Chennai",
    "skills": ["FIRST_AID", "BOAT_RESCUE"],
    "available": true,
    "coordinates": { "lat": 12.9815, "lng": 80.218 }
  }
]
```

---

### 5.4 Admin Endpoints (Needed for Admin Module)

#### 22. `GET /admin/users` (ASSUMPTION: confirm `[ ]` - Admin)
- **Purpose**: List user accounts (supports `?role=&status=&q=`). Never returns emergency payload details.
- **Roles allowed**: `ADMIN` (`ACTIVE` only).
- **HTTP Status Codes**: `200 OK`, `401`, `403`, `500`.

Example Response (`200 OK`):
```json
[
  {
    "id": "usr-vol-02",
    "fullName": "Divya Krishnan",
    "email": "divya.k@resqlink.in",
    "role": "VOLUNTEER",
    "status": "PENDING_APPROVAL",
    "locality": "Anna Nagar, Chennai",
    "createdAt": "2026-12-17T04:00:00.000Z"
  }
]
```

#### 23. `POST /admin/users/{id}/approve` (ASSUMPTION: confirm `[ ]` - Admin)
- **Purpose**: Approve a `PENDING_APPROVAL` volunteer account (`status -> ACTIVE`).
- **Roles allowed**: `ADMIN` (`ACTIVE` only).
- **HTTP Status Codes**: `200 OK`, `401`, `403`, `404`, `409`, `500`.

Example Response (`200 OK`):
```json
{
  "id": "usr-vol-02",
  "status": "ACTIVE",
  "updatedAt": "2026-12-17T05:30:00.000Z"
}
```

#### 24. `PATCH /admin/users/{id}/suspend` (ASSUMPTION: confirm `[ ]` - Admin)
- **Purpose**: Suspend or reactivate a user account.
- **Roles allowed**: `ADMIN` (`ACTIVE` only).
- **Request Body**: `{ "status": "SUSPENDED" | "ACTIVE", "reason"?: string }`.
- **HTTP Status Codes**: `200 OK`, `400`, `401`, `403`, `404`, `500`.

Example Request:
```json
{
  "status": "SUSPENDED",
  "reason": "Duplicate unverified registration"
}
```

Example Response (`200 OK`):
```json
{
  "id": "usr-vol-02",
  "status": "SUSPENDED",
  "updatedAt": "2026-12-17T05:31:00.000Z"
}
```

#### 25. `PATCH /admin/users/{id}/role` (ASSUMPTION: confirm `[ ]` - Admin)
- **Purpose**: Assign or update a user's role (`CITIZEN`, `VOLUNTEER`, `COORDINATOR`, `ADMIN`).
- **Roles allowed**: `ADMIN` (`ACTIVE` only).
- **HTTP Status Codes**: `200 OK`, `400`, `401`, `403`, `404`, `500`.

Example Request:
```json
{
  "role": "COORDINATOR"
}
```

Example Response (`200 OK`):
```json
{
  "id": "usr-crd-02",
  "role": "COORDINATOR",
  "updatedAt": "2026-12-17T05:32:00.000Z"
}
```

#### 26. `POST /admin/coordinators` (ASSUMPTION: confirm `[ ]` - Admin)
- **Purpose**: Provision a new coordinator account (since self-registration is blocked for staff).
- **Roles allowed**: `ADMIN` (`ACTIVE` only).
- **HTTP Status Codes**: `201 Created`, `400`, `401`, `403`, `409`, `422`, `500`.

Example Request:
```json
{
  "fullName": "Lakshmi Narasimhan",
  "email": "lakshmi.coord@resqlink.in",
  "phone": "+919840551122",
  "locality": "T. Nagar, Chennai"
}
```

Example Response (`201 Created`):
```json
{
  "id": "usr-crd-02",
  "fullName": "Lakshmi Narasimhan",
  "role": "COORDINATOR",
  "status": "ACTIVE"
}
```

#### 27. `PUT /admin/platform/config` (ASSUMPTION: confirm `[ ]` - Admin)
- **Purpose**: Update platform configuration (for example escalation timeout minutes).
- **Roles allowed**: `ADMIN` (`ACTIVE` only).
- **HTTP Status Codes**: `200 OK`, `400`, `401`, `403`, `422`, `500`.

Example Request:
```json
{
  "escalationTimeoutMinutes": 15,
  "maxAttachmentSizeMb": 5
}
```

Example Response (`200 OK`):
```json
{
  "escalationTimeoutMinutes": 15,
  "maxAttachmentSizeMb": 5,
  "updatedAt": "2026-12-17T05:35:00.000Z"
}
```

#### 28. `GET /admin/audit` (ASSUMPTION: confirm `[ ]` - Admin)
- **Purpose**: Read administrative and security audit log entries (without citizen emergency PII).
- **Roles allowed**: `ADMIN` (`ACTIVE` only).
- **HTTP Status Codes**: `200 OK`, `401`, `403`, `500`.

Example Response (`200 OK`):
```json
[
  {
    "id": "AUD-9001",
    "actorId": "usr-adm-01",
    "action": "USER_APPROVED",
    "targetUserId": "usr-vol-02",
    "timestamp": "2026-12-17T05:30:00.000Z"
  }
]
```

---

## 6. Enumerations

Exact uppercase strings defined in `src/utils/constants.js` (`CONFIRMED` on frontend, `ASSUMPTION` for backend):

- **Roles (`ROLES`)**: `CITIZEN`, `VOLUNTEER`, `COORDINATOR`, `ADMIN`
- **Account States (`ACCOUNT_STATUSES`)**: `ACTIVE`, `PENDING` / `PENDING_APPROVAL` (align in Section 20), `SUSPENDED`
- **Emergency Statuses (`EMERGENCY_STATUSES`)**: `SUBMITTED`, `UNDER_REVIEW`, `MATCHING`, `ASSIGNED`, `ACCEPTED`, `EN_ROUTE`, `IN_PROGRESS`, `RESOLVED`, `ESCALATED`
- **Priorities (`PRIORITY_LEVELS`)**: `CRITICAL`, `HIGH`, `MEDIUM`, `NORMAL`
- **Categories (`EMERGENCY_CATEGORIES`)**: `MEDICAL`, `FLOOD_RESCUE`, `FIRE`, `FOOD`, `SHELTER`, `TRANSPORTATION`, `MISSING_PERSON`, `OTHER`
- **Required Assistance (`REQUIRED_ASSISTANCE_OPTIONS`)**: `MEDICAL_FIRST_AID`, `EVACUATION_RESCUE`, `FOOD_WATER`, `SHELTER_PLACEMENT`, `CLINIC_TRANSPORT`, `MOBILITY_SUPPORT`
- **Supported Languages (`LANGUAGES`)**: `en`, `ta`, `hi`, `te`, `ml`, `kn`
- **Notification Types**: `STATUS_UPDATE`, `DISPATCH`, `SYSTEM` (ASSUMPTION)

---

## 7. Status Workflow

Encoded in `STATUS_TRANSITIONS` (`src/utils/constants.js`). The backend must reject (`409` or `403`) any transition not listed below or attempted by a non-owning role.

| From | To | Owning Role(s) | Notes |
| --- | --- | --- | --- |
| `SUBMITTED` | `UNDER_REVIEW` | `COORDINATOR` | Coordinator begins intake check |
| `UNDER_REVIEW` | `MATCHING` | `COORDINATOR` | Opens volunteer matching |
| `MATCHING` | `ASSIGNED` | `COORDINATOR` / System | Dispatch offer sent to volunteer |
| `ASSIGNED` | `ACCEPTED` | `VOLUNTEER` | Assigned volunteer accepts task |
| `ACCEPTED` | `EN_ROUTE` | `VOLUNTEER` | Responder travelling to site |
| `EN_ROUTE` | `IN_PROGRESS` | `VOLUNTEER` | Responder on site |
| `IN_PROGRESS` | `RESOLVED` | `VOLUNTEER`, `COORDINATOR` | Volunteer completes; coordinator confirms |
| `SUBMITTED`..`IN_PROGRESS` | `ESCALATED` | `COORDINATOR` / System timeout | EventBridge rule escalates overdue unassigned requests |
| `ESCALATED` | `UNDER_REVIEW`, `MATCHING`, `ASSIGNED`, `RESOLVED` | `COORDINATOR` | De-escalation or closure |
| `CITIZEN` | (none) | Read only | Citizen cannot trigger any transition |

- **Timeline Entry Shape**: `{ "status": string, "timestamp": ISO-8601 string, "note": string }`.
- **Future Statuses**: The backend returns only **recorded** timeline entries. The frontend merges them with all 9 `EMERGENCY_STATUSES` to render completed, current, and upcoming nodes.

---

## 8. Data Visibility Rules

The backend must project and filter fields server-side; the frontend renders only what it receives:

- **Citizen**:
  - Sees only emergencies where `ownerId === callerSub`.
  - Sees `assignedVolunteer: { firstName, phone }` **only** when `status` is `ACCEPTED`, `EN_ROUTE`, `IN_PROGRESS`, or `RESOLVED`.
  - Never receives raw volunteer live coordinates unless explicitly authorised by backend policy.
- **Volunteer**:
  - Sees approximate `locality` before accepting (`ASSIGNED`).
  - Receives exact `address`, `coordinates`, and `citizenContact` **only** after accepting (`ACCEPTED` or later).
- **Coordinator**:
  - Sees all operational incident fields and authorised volunteer availability/locations.
- **Admin**:
  - Sees user accounts, approval status, roles, config, and audit logs. Does **not** receive citizen emergency payload details.

---

## 9. Data Models

### 9.1 Core Frontend Shapes (`ASSUMPTION: confirm`)
- **Emergency**: `{ id, category, priority, status, locality, address, coordinates: { lat, lng } | null, affectedCount, description, requiredAssistance: string[], preferredLanguage, attachmentKey, assignedVolunteer: { firstName, phone } | null, coordinatorContact: { deskName, phone } | null, ai_analysis?: object | null, createdAt, updatedAt }`
- **TimelineEntry**: `{ status, timestamp, note }`
- **Volunteer (Public view to citizen post-ACCEPT)**: `{ firstName, phone }`
- **Volunteer (Coordinator view)**: `{ id, fullName, locality, skills, available, coordinates? }`
- **Notification**: `{ id, category, title, message, emergencyId, createdAt, read }`
- **User**: `{ id, fullName, email, phone, role, status, preferredLanguage, locality }`
- **Assignment**: `{ id, category, priority, status, locality, address | null, coordinates | null, citizenContact | null, affectedCount, description, createdAt, updatedAt }`
- **Resource**: `{ allocationId, emergencyId, resourceType, quantity, unit, depot, allocatedAt }`
- **AuditEntry**: `{ id, actorId, action, targetUserId, timestamp }`

### 9.2 Suggested DynamoDB Access Patterns (Suggestion Only - Vivek Owns Schema)
- **Emergencies by Owner ("my emergencies")**: GSI `GSI_OwnerCreated` (`PK = ownerId`, `SK = createdAt#id`).
- **Queue by Status & Priority**: GSI `GSI_StatusPriority` (`PK = status`, `SK = priorityRank#createdAt`).
- **Assignments by Volunteer**: GSI `GSI_VolunteerStatus` (`PK = assignedVolunteerId`, `SK = updatedAt#id`).
- **Timeline by Emergency**: Base table item collection (`PK = EMERGENCY#<id>`, `SK = TIMELINE#<timestamp>`).
- **Notifications by User**: Base table (`PK = USER#<userId>`, `SK = NOTIF#<createdAt>#<id>`).

---

## 10. Error Contract

Every non-2xx response must return:
```json
{
  "code": "VALIDATION_ERROR",
  "message": "Plain explanation of what failed and what the user should do next.",
  "details": [
    { "field": "contactPhone", "message": "Enter a valid 10-digit Indian mobile number." }
  ]
}
```

| HTTP Code | Meaning | Frontend Handling |
| --- | --- | --- |
| `400` | Malformed JSON or bad parameter | Show `ErrorBanner` with `message`; keep form inputs intact |
| `401` | Missing or expired Cognito token | Clear client session (`AuthContext` + timers) and redirect to `/login` or `/staff/login` |
| `403` | Wrong role or inactive account | Render `ForbiddenPage` / `ErrorBanner` without leaking data |
| `404` | Missing ID or another user's resource | Show `"Request not found"` (never reveal existence of other citizens' IDs) |
| `409` | Invalid status transition or duplicate conflict | Show `ErrorBanner` and refresh state |
| `413` | Attachment larger than 5 MB | Reject upload and display size error |
| `422` | Field validation error | Map `details[]` into GOV.UK `ErrorBanner` + inline field errors |
| `429` | Rate limit exceeded | Show plain retry message; preserve form data |
| `500` | Unhandled server error | Show `"We could not send your request. Your details are saved on this page."` |

---

## 11. Image Upload Flow

1. User selects a JPEG, PNG, or WebP file (`<= 5 MB`). Frontend validates locally first.
2. On submit, frontend calls `POST /uploads/presign` with `{ contentType, fileSizeBytes, fileName }`.
3. Backend validates `contentType`, `fileSizeBytes <= 5242880`, generates key `uploads/{callerSub}/{timestamp}-{sanitizedName}`, and returns `{ uploadUrl, objectKey, expiresInSeconds: 300 }`.
4. Browser sends `PUT` directly to `uploadUrl` with header `Content-Type: <file.type>` (and **no** `Authorization` header).
5. Frontend submits `POST /emergencies` including `attachmentKey: objectKey`.
6. **Backend verification**: Lambda calls S3 `HeadObject` on `attachmentKey` to verify existence, MIME type, and size `<= 5 MB` before saving the emergency record.
7. **S3 CORS**: Must allow `PUT` and `GET` from `http://localhost:5173` and the Amplify domain with `Content-Type` allowed.

---

## 12. CORS and Networking

- **Allowed Origins**: `http://localhost:5173` (development) and the AWS Amplify production domain (e.g. `https://main.<app-id>.amplifyapp.com`).
- **API Gateway Allowed Headers**: `Authorization`, `Content-Type`.
- **API Gateway Allowed Methods**: `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `OPTIONS`.
- **Preflight**: `OPTIONS` must return `200`/`204` with matching `Access-Control-Allow-Origin`, `Access-Control-Allow-Methods`, and `Access-Control-Allow-Headers` without requiring auth on `OPTIONS`.

---

## 13. Real-Time Updates

- **Current implementation**: Visibility-aware polling via `useEmergency` and `useNotifications`:
  - `GET /emergencies/{id}` and `GET /emergencies/{id}/timeline` every **12 seconds** on `/citizen/track/:id` (paused when `document.hidden` is true).
  - `GET /emergencies/my` every **12 seconds** on `/citizen/dashboard`.
  - `GET /notifications` every **15 seconds** when signed in as Citizen.
- **NEEDS DECISION**: Confirm whether to keep 12-15s polling for hackathon demo or add API Gateway WebSocket push. If WebSocket is added, `useEmergency` accepts a `subscribeUpdates` adapter expecting JSON frames:
  ```json
  {
    "type": "EMERGENCY_UPDATED",
    "emergencyId": "RSQ1042",
    "status": "EN_ROUTE",
    "updatedAt": "2026-12-17T05:12:00.000Z"
  }
  ```

---

## 14. AI (Bedrock) Fields

- **NEEDS DECISION**: The tracking page renders an `"Automated intake summary"` panel **only** when the backend supplies the optional `ai_analysis` object (mapped in `emergencyService.js` to `aiSummary`). When absent or `null`, the panel is completely hidden.
- Expected JSON shape:
  ```json
  {
    "detectedCategory": "FLOOD_RESCUE",
    "urgency": "CRITICAL",
    "keyDetails": [
      "Boat or high-clearance evacuation",
      "Two elderly residents with limited mobility"
    ],
    "confidence": 0.92
  }
  ```

---

## 15. Maps

- **Map Resource**: Amazon Location Service map named by `VITE_MAP_NAME`.
- **NEEDS DECISION**: Confirm MapLibre browser authentication method:
  - Option A: Amazon Location API Key (read-only map tile scope restricted to Amplify + localhost referrers).
  - Option B: Cognito Identity Pool (`VITE_COGNITO_IDENTITY_POOL_ID`) issuing temporary SigV4 credentials for `geo:GetMap*`.
- **Location Fields**: Frontend reads `coordinates: { lat, lng }`, `locality`, and `address`.
- **Volunteer Location Rule**: Volunteer coordinates are **never** exposed to citizens unless explicitly authorised by backend policy; `EmergencyMap` only renders a volunteer marker if `volunteerLocation` is returned.

---

## 16. Notifications

- Shape: `{ id, category, title, message, emergencyId, createdAt, read }`.
- Categories: `STATUS_UPDATE`, `DISPATCH`, `SYSTEM`.
- Frontend tracks read/unread state via `GET /notifications`, `PATCH /notifications/{id}/read`, and `POST /notifications/read-all`.
- **NEEDS DECISION**: Confirm whether `PATCH /notifications/{id}/read` and `POST /notifications/read-all` will be backed by DynamoDB or if read-state is persisted in a separate table/attribute.

---

## 17. Mock Parity

Setting `VITE_USE_MOCKS=false` with valid `.env` values switches all services below from `src/services/mocks/` to live Axios/Amplify calls:

| Mock File | Simulated Behaviour | Real Backend Replacement |
| --- | --- | --- |
| `mocks/mockAuth.js` + `mocks/mockUsers.js` | Sign-up, `123456` code confirm, sign-in, reset, session token | AWS Cognito User Pool (`aws-amplify`) + `GET /users/me` |
| `mocks/mockEmergencies.js` | `listMine`, `getMineById`, `getTimelineForCitizen`, `createForCitizen`, ownership 404 masking, volunteer contact projection | `GET /emergencies/my`, `GET /emergencies/{id}`, `GET /emergencies/{id}/timeline`, `POST /emergencies` |
| `mocks/mockNotifications.js` | `listForUser`, `markRead`, `markAllRead` | `GET /notifications`, `PATCH /notifications/{id}/read`, `POST /notifications/read-all` |
| `uploadService.js` (mock branch) | Simulated progress + `mock-uploads/...` key | `POST /uploads/presign` + direct S3 `PUT` |

---

## 18. Integration Test Checklist (Vivek + Roshan)

Run in sequence with `VITE_USE_MOCKS=false`:
1. [ ] Register new Citizen at `/register`, verify email code, sign in at `/login`.
2. [ ] Verify `GET /users/me` returns `{ role: "CITIZEN", status: "ACTIVE" }`.
3. [ ] Submit emergency with JPEG photo (`<= 5 MB`) at `/citizen/report`: verify `POST /uploads/presign`, S3 `PUT` `200`, `POST /emergencies` `201`.
4. [ ] Confirm emergency appears in `/citizen/dashboard` (`GET /emergencies/my`) and `/citizen/track/:id` (`GET /emergencies/{id}` + `/timeline`).
5. [ ] Coordinator signs in at `/staff/login`, updates status (`UNDER_REVIEW -> MATCHING -> ASSIGNED`).
6. [ ] Volunteer signs in at `/login`, accepts assignment (`ACCEPTED`), updates to `EN_ROUTE`.
7. [ ] Citizen sees `EN_ROUTE` and volunteer `firstName` + `phone` appear on `/citizen/track/:id` on next poll.
8. [ ] Negative auth test: Citizen calling `GET /coordinator/emergencies` returns `403`.
9. [ ] Ownership test: Citizen A requesting Citizen B's emergency ID returns `404` (`"Request not found"`).
10. [ ] Expired token returns `401` and clears client session.
11. [ ] `OPTIONS` preflight succeeds from `http://localhost:5173` and Amplify domain for API Gateway and S3.

---

## 19. Security Checklist for Backend

- [ ] Enforce Cognito JWT verification, role check, and account `status === ACTIVE` on every API Gateway route and Lambda handler.
- [ ] Enforce strict ownership (`ownerId === callerSub` for citizens; `assignedVolunteerId === callerSub` for volunteers).
- [ ] Re-validate all payloads server-side (Indian phone regex, integer bounds, MIME types, `<= 5 MB` upload limit).
- [ ] Never accept `ownerId`, `role`, or initial `status` from client request bodies.
- [ ] Rate-limit `POST /emergencies` and `POST /uploads/presign` per user/IP via API Gateway throttling/WAF.
- [ ] Sanitize all free-text fields before logging or Bedrock prompt insertion; never log citizen phone numbers, addresses, or JWT tokens in CloudWatch.
- [ ] Verify S3 object exists and matches size/MIME via `HeadObject` on emergency creation.
- [ ] Use least-privilege IAM roles per Lambda function.

---

## 20. Open Questions for Vivek

- [ ] **Q1 (Token Claim)**: Should the frontend read the role from `cognito:groups` or `custom:role`, and validate ID token vs Access token in API Gateway? *(Recommended default: ID token + `cognito:groups`.)*
- [ ] **Q2 (Volunteer Approval State)**: Confirm whether `PENDING_APPROVAL` (vs `PENDING`) is the exact status string and whether `PENDING_APPROVAL` volunteers can call `PUT /volunteer/profile` before admin approval. *(Recommended default: `PENDING_APPROVAL`, onboarding allowed before approval, assignments blocked until `ACTIVE`.)*
- [ ] **Q3 (Visibility Rules)**: Confirm `assignedVolunteer` fields (`firstName`, `phone`) appear to citizens only from `ACCEPTED` onwards, and confirm whether volunteer coordinates are ever shared with citizens. *(Recommended default: never share raw volunteer coordinates with citizens.)*
- [ ] **Q4 (Bedrock Field Contract)**: Confirm exact `ai_analysis` object structure and field names (`detectedCategory`, `urgency`, `keyDetails`, `confidence`). *(Recommended default: schema in Section 14.)*
- [ ] **Q5 (Real-Time Transport)**: Keep 12-15s visibility-aware polling for MVP or provision API Gateway WebSockets? *(Recommended default: keep polling for Phase 4 MVP, add WebSocket later if time allows.)*
- [ ] **Q6 (Amazon Location Auth)**: API Key or Cognito Identity Pool for browser MapLibre map tiles? *(Recommended default: Cognito Identity Pool for authenticated portals, or referrer-restricted API key.)*
- [ ] **Q7 (Notifications Persistence)**: Confirm `PATCH /notifications/{id}/read` and `POST /notifications/read-all` endpoints. *(Recommended default: DynamoDB `read` boolean updated via both endpoints.)*

---

## 21. Change Log

**Contract Rule:** Any backend API, enum, or schema change must be updated in `BACKEND_HANDOFF.md` first and communicated to Roshan (and Hector/Raj where affected) before deployment.

| Date | Change | Author |
| --- | --- | --- |
| 2026-12-17 | Initial complete handoff generated from verified frontend code (Phases 1-3) | Roshan (Frontend) |
