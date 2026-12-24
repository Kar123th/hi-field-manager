/**
 * Config-driven definitions for all 7 official Tamil Nadu Health Inspector Daily Registers.
 * Column names match the uploaded Excel register sheets verbatim.
 */

export const DAILY_REGISTERS = [
  {
    id: 'iodine-register',
    path: '/registers/iodine-register',
    title: 'Iodine Register',
    shortTitle: 'Iodine',
    icon: 'iodine',
    linkedModuleId: 'field-inspections',
    csvFilename: 'iodine-register',
    description: 'Daily salt iodine checking log across NMC, schools, shops, and houses.',
    primaryField: 'villageName',
    secondaryField: 'address',
    dateField: 'date',
    fields: [
      { key: 'date', label: 'Date', type: 'date', required: true, defaultToday: true },
      { key: 'villageName', label: 'Name of the Village', type: 'text', required: true, placeholder: 'Enter village name' },
      {
        key: 'placeOfChecking',
        label: 'Place of Checking',
        type: 'chips',
        required: true,
        options: ['NMC', 'School', 'Shop', 'House']
      },
      { key: 'address', label: 'Address', type: 'text', placeholder: 'Street / landmark / shop or house name' },
      {
        key: 'iodineContent',
        label: 'Iodine Content',
        type: 'chips',
        required: true,
        options: ['Nil', '<15 PPM', '>15 PPM']
      },
      {
        key: 'saltSample',
        label: 'Salt Sample',
        type: 'text',
        placeholder: 'e.g., Yes / No / Sample No.'
      },
      { key: 'remarks', label: 'Remarks', type: 'textarea', placeholder: 'Observations or follow-up notes' }
    ]
  },
  {
    id: 'chlorination-register',
    path: '/registers/chlorination-register',
    title: 'Chlorination Register',
    shortTitle: 'Chlorination',
    icon: 'water',
    linkedModuleId: 'water-chlorination',
    csvFilename: 'chlorination-register',
    description: 'Drinking water chlorination checks for OHT, GLR, sump, and tap sources.',
    primaryField: 'panchayatName',
    secondaryField: 'location',
    dateField: 'date',
    fields: [
      { key: 'date', label: 'Date', type: 'date', required: true, defaultToday: true },
      { key: 'hscName', label: 'Name of the HSC', type: 'text', required: true, prefillFromProfile: 'hscOrArea', placeholder: 'Enter HSC name' },
      { key: 'panchayatName', label: 'Name of the Panchayat', type: 'text', required: true, placeholder: 'Enter panchayat name' },
      {
        key: 'sourceType',
        label: 'OHT / GLR / Sump / Tap',
        type: 'chips',
        required: true,
        options: ['OHT', 'GLR', 'Sump', 'Tap']
      },
      { key: 'location', label: 'Location', type: 'text', placeholder: 'Street / tank location' },
      { key: 'capacity', label: 'Capacity', type: 'text', placeholder: 'e.g., 30,000 L / 60,000 L' },
      { key: 'chlorineContent', label: 'Chlorine Content', type: 'text', placeholder: 'e.g., 0.5 ppm / 0.2 ppm / Nil' },
      { key: 'actionTaken', label: 'Action Taken', type: 'text', placeholder: 'e.g., Bleaching powder added / Re-checked' },
      { key: 'remarks', label: 'Remarks', type: 'textarea', placeholder: 'Optional notes' },
      { key: 'signature', label: 'Signature', type: 'text', prefillFromProfile: 'inspectorName', placeholder: 'Name or initials' }
    ]
  },
  {
    id: 'school-visit-register',
    path: '/registers/school-visit-register',
    title: 'School Visit Register',
    shortTitle: 'School Visit',
    icon: 'school',
    linkedModuleId: 'field-inspections',
    csvFilename: 'school-visit-register',
    description: 'Daily school sanitation, water, kitchen, toilet, fever, and health education log.',
    primaryField: 'schoolName',
    secondaryField: 'healthEducation',
    dateField: 'dateOfVisit',
    fields: [
      { key: 'dateOfVisit', label: 'Date of Visit', type: 'date', required: true, defaultToday: true },
      { key: 'schoolName', label: 'Name of the School', type: 'text', required: true, placeholder: 'Enter school name' },
      { key: 'feverAffectedChildren', label: "Fever Affected Children's", type: 'number', min: 0, placeholder: '0' },
      {
        key: 'protectedDrinkingWater',
        label: 'Protected Drinking Water',
        type: 'chips',
        options: ['Yes', 'No', 'Needs Attention']
      },
      {
        key: 'conditionsOfKitchen',
        label: 'Conditions of Kitchen',
        type: 'chips',
        options: ['Good', 'Satisfactory', 'Needs Improvement']
      },
      {
        key: 'wasteManagement',
        label: 'Waste Management',
        type: 'chips',
        options: ['Good', 'Satisfactory', 'Needs Improvement']
      },
      {
        key: 'toiletTeachers',
        label: 'Toilet Facility — Teachers',
        type: 'chips',
        options: ['Good', 'Needs Repair', 'Not Available']
      },
      {
        key: 'toiletChildren',
        label: "Toilet Facility — Children's",
        type: 'chips',
        options: ['Good', 'Needs Repair', 'Not Available']
      },
      { key: 'healthEducation', label: 'Health Education', type: 'text', placeholder: 'e.g., Given — Hand hygiene & Dengue awareness' },
      { key: 'remarks', label: 'Remarks', type: 'textarea', placeholder: 'Observations or follow-up notes' }
    ]
  },
  {
    id: 'scrub-typhus-register',
    path: '/registers/scrub-typhus-register',
    title: 'Scrub Typhus Case Register',
    shortTitle: 'Scrub Typhus',
    icon: 'caseFile',
    linkedModuleId: 'disease-surveillance',
    csvFilename: 'scrub-typhus-case-register',
    description: 'Case reporting, hospital dates, field visit, and action taken for Scrub Typhus.',
    primaryField: 'patientName',
    secondaryField: 'panchayatName',
    dateField: 'dateOfReceive',
    fields: [
      { key: 'informationSource', label: 'Information Source', type: 'text', placeholder: 'e.g., PHC / GH / Lab / Private' },
      { key: 'dateOfReceive', label: 'Date of Receive', type: 'date', required: true, defaultToday: true },
      { key: 'hscName', label: 'Name of the HSC', type: 'text', prefillFromProfile: 'hscOrArea', placeholder: 'Enter HSC name' },
      { key: 'panchayatName', label: 'Name of the Panchayat', type: 'text', required: true, placeholder: 'Enter panchayat name' },
      { key: 'patientName', label: 'Name', type: 'text', required: true, placeholder: 'Patient full name' },
      { key: 'ageSex', label: 'Age / Sex', type: 'text', placeholder: 'e.g., 34 / M' },
      { key: 'address', label: 'Address', type: 'text', placeholder: 'House no., street, village' },
      { key: 'mobileNumber', label: 'Mobile Number', type: 'tel', placeholder: '10-digit mobile number' },
      { key: 'hospital', label: 'Hospital', type: 'text', placeholder: 'Hospital name' },
      { key: 'dateOfOnset', label: 'Date of Onset', type: 'date' },
      { key: 'dateOfAdmission', label: 'Date of Admission', type: 'date' },
      { key: 'dateOfDischarge', label: 'Date of Discharge', type: 'date' },
      { key: 'diagnosis', label: 'Diagnosis', type: 'text', placeholder: 'e.g., Scrub Typhus IgM Positive' },
      { key: 'dateOfVisit', label: 'Date of Visit', type: 'date' },
      { key: 'actionTaken', label: 'Action Taken', type: 'textarea', placeholder: 'Field verification, awareness, follow-up taken' }
    ]
  },
  {
    id: 'leptospirosis-register',
    path: '/registers/leptospirosis-register',
    title: 'Leptospirosis Case Register',
    shortTitle: 'Leptospirosis',
    icon: 'caseFile',
    linkedModuleId: 'disease-surveillance',
    csvFilename: 'leptospirosis-case-register',
    description: 'Case reporting, hospital dates, field visit, and action taken for Leptospirosis.',
    primaryField: 'patientName',
    secondaryField: 'panchayatName',
    dateField: 'dateOfReceive',
    fields: [
      { key: 'informationSource', label: 'Information Source', type: 'text', placeholder: 'e.g., PHC / GH / Lab / Private' },
      { key: 'dateOfReceive', label: 'Date of Receive', type: 'date', required: true, defaultToday: true },
      { key: 'hscName', label: 'Name of the HSC', type: 'text', prefillFromProfile: 'hscOrArea', placeholder: 'Enter HSC name' },
      { key: 'panchayatName', label: 'Name of the Panchayat', type: 'text', required: true, placeholder: 'Enter panchayat name' },
      { key: 'patientName', label: 'Name', type: 'text', required: true, placeholder: 'Patient full name' },
      { key: 'ageSex', label: 'Age / Sex', type: 'text', placeholder: 'e.g., 42 / F' },
      { key: 'address', label: 'Address', type: 'text', placeholder: 'House no., street, village' },
      { key: 'mobileNumber', label: 'Mobile Number', type: 'tel', placeholder: '10-digit mobile number' },
      { key: 'hospital', label: 'Hospital', type: 'text', placeholder: 'Hospital name' },
      { key: 'dateOfOnset', label: 'Date of Onset', type: 'date' },
      { key: 'dateOfAdmission', label: 'Date of Admission', type: 'date' },
      { key: 'dateOfDischarge', label: 'Date of Discharge', type: 'date' },
      { key: 'diagnosis', label: 'Diagnosis', type: 'text', placeholder: 'e.g., Leptospirosis IgM Positive' },
      { key: 'dateOfVisit', label: 'Date of Visit', type: 'date' },
      { key: 'actionTaken', label: 'Action Taken', type: 'textarea', placeholder: 'Field verification, chlorination, awareness' }
    ]
  },
  {
    id: 'dengue-register',
    path: '/registers/dengue-register',
    title: 'Dengue Case Register',
    shortTitle: 'Dengue',
    icon: 'mosquito',
    linkedModuleId: 'disease-surveillance',
    csvFilename: 'dengue-case-register',
    description: 'Dengue case tracking with automatic House Index, Container Index, and Breteau Index.',
    primaryField: 'patientName',
    secondaryField: 'panchayatName',
    dateField: 'dateOfReceive',
    autoIndices: true,
    fields: [
      { key: 'informationSource', label: 'Information Source', type: 'text', placeholder: 'e.g., PHC / GH / Lab / Private' },
      { key: 'dateOfReceive', label: 'Date of Receive', type: 'date', required: true, defaultToday: true },
      { key: 'hscName', label: 'Name of the HSC', type: 'text', prefillFromProfile: 'hscOrArea', placeholder: 'Enter HSC name' },
      { key: 'panchayatName', label: 'Name of the Panchayat', type: 'text', required: true, placeholder: 'Enter panchayat name' },
      { key: 'patientName', label: 'Name', type: 'text', required: true, placeholder: 'Patient full name' },
      { key: 'ageSex', label: 'Age / Sex', type: 'text', placeholder: 'e.g., 19 / M' },
      { key: 'address', label: 'Address', type: 'text', placeholder: 'House no., street, village' },
      { key: 'mobileNumber', label: 'Mobile Number', type: 'tel', placeholder: '10-digit mobile number' },
      { key: 'hospital', label: 'Hospital', type: 'text', placeholder: 'Hospital name' },
      { key: 'dateOfOnset', label: 'Date of Onset', type: 'date' },
      { key: 'dateOfAdmission', label: 'Date of Admission', type: 'date' },
      { key: 'dateOfDischarge', label: 'Date of Discharge', type: 'date' },
      { key: 'diagnosis', label: 'Diagnosis', type: 'text', placeholder: 'e.g., NS1 Positive / IgM Positive' },
      { key: 'dateOfVisit', label: 'Date of Visit', type: 'date' },
      { key: 'housesSearched', label: 'Houses Searched', type: 'number', min: 0, placeholder: '0', calcGroup: 'indices' },
      { key: 'housePositive', label: 'House Positive', type: 'number', min: 0, placeholder: '0', calcGroup: 'indices' },
      { key: 'houseIndex', label: 'House Index (%)', type: 'computed', formula: 'HI = (House Positive ÷ Houses Searched) × 100' },
      { key: 'containersChecked', label: 'Containers Checked', type: 'number', min: 0, placeholder: '0', calcGroup: 'indices' },
      { key: 'containerPositive', label: 'Container Positive', type: 'number', min: 0, placeholder: '0', calcGroup: 'indices' },
      { key: 'containerIndex', label: 'Container Index (%)', type: 'computed', formula: 'CI = (Container Positive ÷ Containers Checked) × 100' },
      { key: 'breteauIndex', label: 'Breteau Index', type: 'computed', formula: 'BI = (Container Positive ÷ Houses Searched) × 100' },
      { key: 'actionTaken', label: 'Action Taken', type: 'textarea', placeholder: 'Source reduction, anti-larval, fogging, awareness' }
    ]
  },
  {
    id: 'fever-ip-op-register',
    path: '/registers/fever-ip-op-register',
    title: 'Fever IP - OP Register',
    shortTitle: 'Fever IP-OP',
    icon: 'thermometer',
    linkedModuleId: 'disease-surveillance',
    csvFilename: 'fever-ip-op-register',
    description: 'Daily inpatient (IP) and outpatient (OP) fever surveillance register.',
    primaryField: 'patientName',
    secondaryField: 'hospitalName',
    dateField: 'dateOfReceive',
    fields: [
      { key: 'informationSource', label: 'Information Source', type: 'text', placeholder: 'e.g., PHC / GH / UPHC / Private' },
      { key: 'dateOfReceive', label: 'Date of Receive', type: 'date', required: true, defaultToday: true },
      { key: 'hscName', label: 'Name of the HSC', type: 'text', prefillFromProfile: 'hscOrArea', placeholder: 'Enter HSC name' },
      { key: 'panchayatName', label: 'Name of the Panchayat', type: 'text', required: true, placeholder: 'Enter panchayat name' },
      { key: 'patientName', label: 'Name', type: 'text', required: true, placeholder: 'Patient full name' },
      { key: 'ageSex', label: 'Age / Sex', type: 'text', placeholder: 'e.g., 28 / F' },
      { key: 'address', label: 'Address', type: 'text', placeholder: 'House no., street, village' },
      { key: 'mobileNumber', label: 'Mobile Number', type: 'tel', placeholder: '10-digit mobile number' },
      { key: 'hospitalName', label: 'Name of the Hospital', type: 'text', placeholder: 'Hospital name' },
      {
        key: 'ipOrOp',
        label: 'IP / OP',
        type: 'chips',
        required: true,
        options: ['IP', 'OP']
      },
      { key: 'dateOfOnset', label: 'Date of Onset', type: 'date' },
      { key: 'dateOfAdmission', label: 'Date of Admission', type: 'date' },
      { key: 'dateOfDischarge', label: 'Date of Discharge', type: 'date' },
      { key: 'diagnosis', label: 'Diagnosis', type: 'text', placeholder: 'e.g., Viral Fever / Acute Febrile Illness' },
      { key: 'remarks', label: 'Remarks', type: 'textarea', placeholder: 'Follow-up or lab notes' }
    ]
  }
];

export function getRegisterById(id) {
  return DAILY_REGISTERS.find((r) => r.id === id) || null;
}

export function getRegisterByPath(path) {
  return DAILY_REGISTERS.find((r) => r.path === path) || null;
}

/**
 * Compute Dengue entomological indices safely.
 */
export function computeDengueIndices(values) {
  const hs = Number(values.housesSearched) || 0;
  const hp = Number(values.housePositive) || 0;
  const cc = Number(values.containersChecked) || 0;
  const cp = Number(values.containerPositive) || 0;

  return {
    houseIndex: hs > 0 ? ((hp / hs) * 100).toFixed(2) : '',
    containerIndex: cc > 0 ? ((cp / cc) * 100).toFixed(2) : '',
    breteauIndex: hs > 0 ? ((cp / hs) * 100).toFixed(2) : ''
  };
}
