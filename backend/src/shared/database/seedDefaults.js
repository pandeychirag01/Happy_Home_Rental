export const DEFAULT_PROPERTY_TYPES = [
  'Flat / Apartment',
  'Independent House',
  'Villa',
  'House Portion',
  'Duplex',
  'Builder Floor',
  'Studio Apartment',
  'Penthouse',
  '1 RK',
  'Office',
  'Shop',
  'Godown',
  'PG / Hostel',
  'Warehouse',
  'Plot / Land',
  'Other'
];

export const DEFAULT_BHK_OPTIONS = [
  '1 RK',
  '1 BHK',
  '2 BHK',
  '3 BHK',
  '4 BHK',
  '5+ BHK',
  'Studio',
  'Office',
  'Shop',
  'Godown',
  'Not applicable'
];

export const DEFAULT_TENANT_CATEGORIES = [
  'Family',
  'Bachelor',
  'Bachelor Male',
  'Bachelor Female',
  'Working Professionals',
  'Company',
  'Students',
  'Any'
];

export const DEFAULT_MOVE_IN_TIMELINES = [
  'Immediately',
  'Within 1 Week',
  'Within 2 Weeks',
  'Within 1 Month',
  'Within 2 Months',
  'Flexible',
  'Specific Date'
];

export const DEFAULT_PROFESSIONS = [
  'Salaried / Private Job',
  'Government Job',
  'Business Owner',
  'Self-Employed',
  'Student',
  'Other'
];

export const DEFAULT_FURNISHING_OPTIONS = [
  'Fully Furnished',
  'Semi-Furnished',
  'Unfurnished',
  'Any',
  'Custom',
  'Other'
];

export const DEFAULT_VEG_POLICIES = [
  'Vegetarian Family Only',
  'Non-Vegetarian Family Allowed',
  'Non-Vegetarian Family Not Allowed',
  'No Restriction',
  'Confirm with Owner'
];

export const DEFAULT_INDEPENDENT_OPTIONS = ['Independent', 'Non-Independent', 'Both'];

export const DEFAULT_LISTING_SOURCES = [
  'Direct Owner',
  'Other Agent / Broker',
  'Sub-Agent / Reference',
  'Builder / Company',
  'Other'
];

export const DEFAULT_PROPERTY_STATUSES = [
  'Available for Rent',
  'Available for Sale',
  'Reserved',
  'Rented',
  'On Hold',
  'Inactive'
];

export const DEFAULT_CLIENT_STATUSES = [
  'New Lead',
  'Active Lead',
  'Contacted',
  'Visit Scheduled',
  'Negotiation',
  'Converted',
  'Closed',
  'Not Interested'
];

export const DEFAULT_AMENITIES = [
  'Lift',
  'Covered Car Parking',
  '2-Wheeler Parking',
  'Balcony',
  'Power Backup',
  'Security Guard',
  'CCTV Surveillance',
  'Modular Kitchen',
  'Pet Friendly',
  '24/7 Water Supply',
  'Private Garden / Lawn',
  'Gas Pipeline',
  'Air Conditioner',
  'Solar Water Heater'
];

export const DEFAULT_WORKFLOW_TASKS = [
  { id: 'm1', time: 'Morning (09:30 - 11:30)', title: 'Review New Properties & Inventory Availability', done: false, sort_order: 1 },
  { id: 'm2', time: 'Morning (09:30 - 11:30)', title: "Follow-up on yesterday's pending enquiries", done: false, sort_order: 2 },
  { id: 'm3', time: 'Morning (09:30 - 11:30)', title: "Confirm keys & gate access for today's scheduled visits", done: false, sort_order: 3 },
  { id: 'd1', time: 'Midday (11:30 - 14:00)', title: 'Call prospective owners to list new flats / verify terms', done: false, sort_order: 4 },
  { id: 'd2', time: 'Midday (11:30 - 14:00)', title: 'Qualify client requirements (Budget, Area, BHK, Possession)', done: false, sort_order: 5 },
  { id: 'd3', time: 'Midday (11:30 - 14:00)', title: 'Generate & send sanitized WhatsApp shortlists to active leads', done: false, sort_order: 6 },
  { id: 'a1', time: 'Afternoon (14:30 - 17:30)', title: 'Conduct scheduled on-site property visits with clients', done: false, sort_order: 7 },
  { id: 'a2', time: 'Afternoon (14:30 - 17:30)', title: 'Collect immediate feedback after each site visit', done: false, sort_order: 8 },
  { id: 'a3', time: 'Afternoon (14:30 - 17:30)', title: 'Communicate genuine client offers to property owners', done: false, sort_order: 9 },
  { id: 'e1', time: 'Evening (17:30 - 19:30)', title: 'Send visit follow-up notes & alternative options', done: false, sort_order: 10 },
  { id: 'e2', time: 'Evening (17:30 - 19:30)', title: 'Update CRM registers, site visit logs, and deal pipeline', done: false, sort_order: 11 },
  { id: 'e3', time: 'Evening (17:30 - 19:30)', title: 'Daily close report to Senior Broker / Team Lead', done: false, sort_order: 12 }
];

export const DEFAULT_CUSTOM_DROPDOWNS = {
  propertyTypes: DEFAULT_PROPERTY_TYPES,
  bhkOptions: DEFAULT_BHK_OPTIONS,
  tenantCategories: DEFAULT_TENANT_CATEGORIES,
  moveInTimelines: DEFAULT_MOVE_IN_TIMELINES,
  professions: DEFAULT_PROFESSIONS,
  furnishingOptions: DEFAULT_FURNISHING_OPTIONS,
  vegPolicies: DEFAULT_VEG_POLICIES,
  independentOptions: DEFAULT_INDEPENDENT_OPTIONS,
  listingSources: DEFAULT_LISTING_SOURCES,
  propertyStatuses: DEFAULT_PROPERTY_STATUSES,
  clientStatuses: DEFAULT_CLIENT_STATUSES,
  amenities: DEFAULT_AMENITIES
};
