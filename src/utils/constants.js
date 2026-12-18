export const ROLES = {
  CITIZEN: 'CITIZEN',
  VOLUNTEER: 'VOLUNTEER',
  COORDINATOR: 'COORDINATOR',
  ADMIN: 'ADMIN',
};

export const ACCOUNT_STATUSES = {
  ACTIVE: 'ACTIVE',
  PENDING: 'PENDING',
  SUSPENDED: 'SUSPENDED',
};

export const ROLE_LABELS = {
  CITIZEN: 'Citizen',
  VOLUNTEER: 'Volunteer',
  COORDINATOR: 'Emergency Coordinator',
  ADMIN: 'Administrator',
};

export const ROLE_HOME_ROUTES = {
  CITIZEN: '/citizen/dashboard',
  VOLUNTEER: '/volunteer/dashboard',
  COORDINATOR: '/coordinator/dashboard',
  ADMIN: '/admin/dashboard',
};

export const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'ta', label: 'Tamil (தமிழ்)' },
  { value: 'hi', label: 'Hindi (हिन्दी)' },
];

export const LANGUAGE_CODES = LANGUAGES.map((l) => l.value);

export const EMERGENCY_STATUSES = [
  {
    code: 'SUBMITTED',
    label: 'Submitted',
    meaning: 'Request logged in the intake queue with a reference ID.',
    markerClass: 'bg-ink-700',
  },
  {
    code: 'UNDER_REVIEW',
    label: 'Under review',
    meaning: 'A duty coordinator is checking location and resource needs.',
    markerClass: 'bg-ink-900',
  },
  {
    code: 'MATCHING',
    label: 'Matching',
    meaning: 'System is identifying nearby verified volunteers with matching skills.',
    markerClass: 'bg-signal-medium',
  },
  {
    code: 'ASSIGNED',
    label: 'Assigned',
    meaning: 'A responder has been nominated and sent the dispatch notice.',
    markerClass: 'bg-signal-high',
  },
  {
    code: 'ACCEPTED',
    label: 'Accepted',
    meaning: 'Assigned volunteer has confirmed availability and accepted the task.',
    markerClass: 'bg-signal-normal',
  },
  {
    code: 'EN_ROUTE',
    label: 'En route',
    meaning: 'Responder is travelling to the reported location.',
    markerClass: 'bg-signal-normal',
  },
  {
    code: 'IN_PROGRESS',
    label: 'In progress',
    meaning: 'On-site assistance is underway.',
    markerClass: 'bg-signal-normal',
  },
  {
    code: 'RESOLVED',
    label: 'Resolved',
    meaning: 'Assistance is complete and the incident record is closed.',
    markerClass: 'bg-signal-normal',
  },
  {
    code: 'ESCALATED',
    label: 'Escalated',
    meaning: 'Unassigned or overdue request escalated to senior command or 112 desk.',
    markerClass: 'bg-signal-critical',
  },
];

export const STATUS_MAP = Object.fromEntries(
  EMERGENCY_STATUSES.map((item) => [item.code, item])
);

export const STATUS_TRANSITIONS = [
  {
    from: 'SUBMITTED',
    to: 'UNDER_REVIEW',
    roles: [ROLES.COORDINATOR],
    note: 'Coordinator takes intake review.',
  },
  {
    from: 'UNDER_REVIEW',
    to: 'MATCHING',
    roles: [ROLES.COORDINATOR],
    note: 'Coordinator opens volunteer matching.',
  },
  {
    from: 'MATCHING',
    to: 'ASSIGNED',
    roles: [ROLES.COORDINATOR],
    note: 'Coordinator or matching engine assigns responder.',
  },
  {
    from: 'ASSIGNED',
    to: 'ACCEPTED',
    roles: [ROLES.VOLUNTEER],
    note: 'Assigned volunteer accepts task.',
  },
  {
    from: 'ACCEPTED',
    to: 'EN_ROUTE',
    roles: [ROLES.VOLUNTEER],
    note: 'Assigned volunteer departs for site.',
  },
  {
    from: 'EN_ROUTE',
    to: 'IN_PROGRESS',
    roles: [ROLES.VOLUNTEER],
    note: 'Assigned volunteer arrives on site.',
  },
  {
    from: 'IN_PROGRESS',
    to: 'RESOLVED',
    roles: [ROLES.VOLUNTEER, ROLES.COORDINATOR],
    note: 'Volunteer marks complete; coordinator confirms closure.',
  },
  {
    from: 'SUBMITTED',
    to: 'ESCALATED',
    roles: [ROLES.COORDINATOR],
    note: 'Coordinator or timeout rule escalates unassigned request.',
  },
  {
    from: 'UNDER_REVIEW',
    to: 'ESCALATED',
    roles: [ROLES.COORDINATOR],
    note: 'Coordinator escalates request.',
  },
  {
    from: 'MATCHING',
    to: 'ESCALATED',
    roles: [ROLES.COORDINATOR],
    note: 'Coordinator escalates overdue matching request.',
  },
  {
    from: 'ASSIGNED',
    to: 'ESCALATED',
    roles: [ROLES.COORDINATOR],
    note: 'Coordinator escalates unacknowledged assignment.',
  },
  {
    from: 'ACCEPTED',
    to: 'ESCALATED',
    roles: [ROLES.COORDINATOR],
    note: 'Coordinator escalates delayed response.',
  },
  {
    from: 'EN_ROUTE',
    to: 'ESCALATED',
    roles: [ROLES.COORDINATOR],
    note: 'Coordinator escalates en-route obstruction.',
  },
  {
    from: 'IN_PROGRESS',
    to: 'ESCALATED',
    roles: [ROLES.COORDINATOR],
    note: 'Coordinator escalates on-site incident.',
  },
  {
    from: 'ESCALATED',
    to: 'UNDER_REVIEW',
    roles: [ROLES.COORDINATOR],
    note: 'Coordinator de-escalates into active review.',
  },
  {
    from: 'ESCALATED',
    to: 'MATCHING',
    roles: [ROLES.COORDINATOR],
    note: 'Coordinator returns request to matching.',
  },
  {
    from: 'ESCALATED',
    to: 'ASSIGNED',
    roles: [ROLES.COORDINATOR],
    note: 'Coordinator directly assigns escalated incident.',
  },
  {
    from: 'ESCALATED',
    to: 'RESOLVED',
    roles: [ROLES.COORDINATOR],
    note: 'Coordinator closes escalated incident.',
  },
];

export const PRIORITY_LEVELS = [
  {
    code: 'CRITICAL',
    label: 'Critical',
    description: 'Immediate danger to life, trapped persons, severe injury or active fire.',
    barClass: 'bg-signal-critical',
    borderLeftClass: 'border-l-signal-critical',
    textClass: 'text-signal-critical-text',
  },
  {
    code: 'HIGH',
    label: 'High',
    description: 'Urgent medical, flood evacuation or vulnerable person needing rapid help.',
    barClass: 'bg-signal-high',
    borderLeftClass: 'border-l-signal-high',
    textClass: 'text-signal-high-text',
  },
  {
    code: 'MEDIUM',
    label: 'Medium',
    description: 'Essential supplies, stranded transport or non-critical medical support.',
    barClass: 'bg-signal-medium',
    borderLeftClass: 'border-l-signal-medium',
    textClass: 'text-signal-medium-text',
  },
  {
    code: 'NORMAL',
    label: 'Normal',
    description: 'Routine welfare check, shelter inquiry or scheduled relief delivery.',
    barClass: 'bg-signal-normal',
    borderLeftClass: 'border-l-signal-normal',
    textClass: 'text-signal-normal-text',
  },
];

export const PRIORITY_MAP = Object.fromEntries(
  PRIORITY_LEVELS.map((item) => [item.code, item])
);

export const EMERGENCY_CATEGORIES = [
  {
    code: 'MEDICAL',
    label: 'Medical aid',
    shortLabel: 'Medical',
    guidance: 'State symptoms, consciousness, mobility needs and nearby hospital access.',
  },
  {
    code: 'FLOOD_RESCUE',
    label: 'Flood rescue',
    shortLabel: 'Flood rescue',
    guidance: 'Include water depth, floor level, number of people and safe access road.',
  },
  {
    code: 'FIRE',
    label: 'Fire hazard',
    shortLabel: 'Fire',
    guidance: 'Call 101 or 112 first. State building type and whether anyone is trapped.',
  },
  {
    code: 'FOOD',
    label: 'Food and water',
    shortLabel: 'Food',
    guidance: 'Specify headcount, infant or dietary needs and accessible drop-off point.',
  },
  {
    code: 'SHELTER',
    label: 'Temporary shelter',
    shortLabel: 'Shelter',
    guidance: 'Note family size, elderly members, medical devices and current location.',
  },
  {
    code: 'TRANSPORTATION',
    label: 'Emergency transport',
    shortLabel: 'Transport',
    guidance: 'Include pickup point, destination clinic or relief centre and mobility aid.',
  },
  {
    code: 'MISSING_PERSON',
    label: 'Missing person',
    shortLabel: 'Missing person',
    guidance: 'Provide last seen locality, time, age, clothing description and contact.',
  },
  {
    code: 'OTHER',
    label: 'Other assistance',
    shortLabel: 'Other',
    guidance: 'Describe the situation plainly and list immediate hazards on site.',
  },
];

export const CATEGORY_MAP = Object.fromEntries(
  EMERGENCY_CATEGORIES.map((item) => [item.code, item])
);

export const HELPLINES = [
  { number: '112', label: 'National Emergency' },
  { number: '108', label: 'Ambulance' },
  { number: '101', label: 'Fire and Rescue' },
];

export const CHENNAI_LOCALITIES = [
  'Anna Nagar',
  'Velachery',
  'T. Nagar',
  'Tambaram',
  'Adyar',
  'Mylapore',
  'Guindy',
  'Perambur',
];

export const REQUIRED_ASSISTANCE_OPTIONS = [
  { code: 'MEDICAL_FIRST_AID', label: 'Medical first aid' },
  { code: 'EVACUATION_RESCUE', label: 'Evacuation or water rescue' },
  { code: 'FOOD_WATER', label: 'Drinking water and food packets' },
  { code: 'SHELTER_PLACEMENT', label: 'Temporary shelter placement' },
  { code: 'CLINIC_TRANSPORT', label: 'Transport to hospital or relief centre' },
  { code: 'MOBILITY_SUPPORT', label: 'Wheelchair or elderly mobility support' },
];

export const ALLOWED_UPLOAD_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
];

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export const SAMPLE_LANDING_INCIDENTS = [
  {
    id: 'RSQ1042',
    category: 'FLOOD_RESCUE',
    locality: 'Velachery, 4th Main Rd',
    priority: 'CRITICAL',
    status: 'EN_ROUTE',
    elapsed: '08m',
  },
  {
    id: 'RSQ1041',
    category: 'MEDICAL',
    locality: 'T. Nagar, Usman Rd',
    priority: 'HIGH',
    status: 'ACCEPTED',
    elapsed: '14m',
  },
  {
    id: 'RSQ1040',
    category: 'TRANSPORTATION',
    locality: 'Adyar, Gandhi Nagar',
    priority: 'MEDIUM',
    status: 'ASSIGNED',
    elapsed: '23m',
  },
  {
    id: 'RSQ1039',
    category: 'FOOD',
    locality: 'Tambaram East',
    priority: 'NORMAL',
    status: 'IN_PROGRESS',
    elapsed: '41m',
  },
  {
    id: 'RSQ1038',
    category: 'MISSING_PERSON',
    locality: 'Anna Nagar West',
    priority: 'HIGH',
    status: 'UNDER_REVIEW',
    elapsed: '52m',
  },
];
