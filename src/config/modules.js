/**
 * Single source of truth for all 12 HI Field Manager modules.
 * Route paths, labels, groups, and simple-English descriptions
 * tailored for a Health Inspector in Tamil Nadu, India.
 */
export const APP_META = {
  name: 'HI Field Manager',
  subtitle: 'Tamil Nadu Public Health • Personal Fieldwork',
  version: '0.1.0',
  stage: 'Stage 1 — Foundation & UI'
};

export const MENU_MODULES = [
  {
    id: 'dashboard',
    order: 1,
    path: '/',
    title: 'Dashboard',
    shortTitle: 'Dashboard',
    icon: 'dashboard',
    group: 'main',
    description: 'Daily summary of fieldwork due today, completion status, upcoming reminders, and recent history.'
  },
  {
    id: 'water-chlorination',
    order: 2,
    path: '/water-chlorination',
    title: 'Water & Chlorination',
    shortTitle: 'Water',
    icon: 'water',
    group: 'fieldwork',
    description: 'Track drinking water sources, overhead tanks (OHT), chlorination checks, and residual chlorine (OT) readings.',
    plannedScope: [
      'Overhead tank (OHT), sump, and hand pump chlorination log',
      'Residual chlorine (OT) test reading records',
      'Water sample collection and lab follow-up status',
      'Daily and village-wise pending checks'
    ]
  },
  {
    id: 'anti-larval',
    order: 3,
    path: '/anti-larval',
    title: 'Anti-Larval Activities',
    shortTitle: 'Anti-Larval',
    icon: 'larvae',
    group: 'fieldwork',
    description: 'Monitor source reduction, house-to-house mosquito breeding checks, and larvicide application.',
    plannedScope: [
      'House-to-house breeding survey records',
      'Container inspection and source reduction logs',
      'Temephos / larvicide treatment tracking',
      'Street and hamlet coverage summaries'
    ]
  },
  {
    id: 'fogging',
    order: 4,
    path: '/fogging',
    title: 'Fogging',
    shortTitle: 'Fogging',
    icon: 'fogging',
    group: 'fieldwork',
    description: 'Log thermal fogging schedules, targeted areas, machine/chemical usage, and completion verification.',
    plannedScope: [
      'Street and ward fogging schedule tracking',
      'Indoor and outdoor space spraying logs',
      'Diesel and chemical quantity usage notes',
      'Follow-up fogging rounds for fever-prone areas'
    ]
  },
  {
    id: 'field-inspections',
    order: 5,
    path: '/field-inspections',
    title: 'Field Inspections',
    shortTitle: 'Inspections',
    icon: 'inspection',
    group: 'fieldwork',
    description: 'Record routine sanitation inspections for schools, anganwadis, hotels, markets, and public places.',
    plannedScope: [
      'Schools, anganwadis, and hostel hygiene checks',
      'Hotels, bakeries, and food stall sanitation reviews',
      'Public toilet and solid waste spot inspections',
      'Follow-up action notes and compliance status'
    ]
  },
  {
    id: 'disease-surveillance',
    order: 6,
    path: '/disease-surveillance',
    title: 'Disease Surveillance',
    shortTitle: 'Surveillance',
    icon: 'surveillance',
    group: 'fieldwork',
    description: 'Organize fever alerts, vector-borne and water-borne disease monitoring, and preventive follow-up visits.',
    plannedScope: [
      'Fever and suspected case alert tracking',
      'Dengue, malaria, and diarrhoea surveillance notes',
      'Containment and cluster follow-up checklists',
      'Daily field verification status'
    ]
  },
  {
    id: 'dbc-monitoring',
    order: 7,
    path: '/dbc-monitoring',
    title: 'DBC Monitoring',
    shortTitle: 'DBC',
    icon: 'dbc',
    group: 'fieldwork',
    description: 'Supervise Domestic Breeding Checkers (DBC) attendance, area allotment, daily targets, and field quality.',
    plannedScope: [
      'DBC worker daily attendance and deployment',
      'Assigned streets and house visit count targets',
      'Spot cross-check verification findings',
      'Performance follow-up observations'
    ]
  },
  {
    id: 'iec-activities',
    order: 8,
    path: '/iec-activities',
    title: 'IEC Activities',
    shortTitle: 'IEC',
    icon: 'iec',
    group: 'fieldwork',
    description: 'Track community awareness meetings, school health talks, pamphlet distribution, and cleanliness drives.',
    plannedScope: [
      'Community awareness meeting records',
      'School and SHG health education sessions',
      'Banner, notice, and pamphlet distribution logs',
      'Special public health campaign notes'
    ]
  },
  {
    id: 'custom-activities',
    order: 9,
    path: '/custom-activities',
    title: 'Custom Activities',
    shortTitle: 'Custom',
    icon: 'custom',
    group: 'fieldwork',
    description: 'Flexible space for special assignments, festival sanitation duty, VIP visits, and extra local duties.',
    plannedScope: [
      'Create your own fieldwork categories',
      'Festival, fair, and emergency duty logs',
      'Special review meeting follow-ups',
      'Personal field notes stored offline'
    ]
  },
  {
    id: 'reports',
    order: 10,
    path: '/reports',
    title: 'Reports',
    shortTitle: 'Reports',
    icon: 'reports',
    group: 'system',
    description: 'View live counts from local device storage and export backup snapshots of your fieldwork data.'
  },
  {
    id: 'reminders',
    order: 11,
    path: '/reminders',
    title: 'Reminders',
    shortTitle: 'Reminders',
    icon: 'reminders',
    group: 'system',
    description: 'Track upcoming follow-up dates, repeat chlorination alerts, and daily inspection reminders.'
  },
  {
    id: 'settings',
    order: 12,
    path: '/settings',
    title: 'Settings',
    shortTitle: 'Settings',
    icon: 'settings',
    group: 'system',
    description: 'Manage your inspector details, offline storage, backup file export, and app installation.'
  }
];

export const FIELDWORK_MODULES = MENU_MODULES.filter((m) => m.group === 'fieldwork');

export function getModuleByPath(path) {
  return MENU_MODULES.find((m) => m.path === path) || MENU_MODULES[0];
}

export function getModuleById(id) {
  return MENU_MODULES.find((m) => m.id === id) || null;
}
