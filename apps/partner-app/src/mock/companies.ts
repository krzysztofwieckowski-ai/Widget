import type { Company, Consultant, WorkingHours } from '../types';

/** A new establishment is open all the time until the admin sets working hours (MWA-679). */
export const DEFAULT_WORKING_HOURS: WorkingHours = { mode: 'FULL_TIME' };

const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString();

/** Fictional establishments (Al Rawdah Bank is also the mock bank website in apps/bank-website). */
export const initialCompanies: Company[] = [
  {
    id: 'company-001',
    name: 'Al Rawdah Bank',
    nameAr: 'بنك الروضة',
    laborOfficeId: '12',
    sequenceNumber: '1045821',
    website: 'https://alrawdah.example.com',
    unn: '7001234567',
    address: {
      region: 'Riyadh',
      city: 'Riyadh',
      district: 'Al Olaya',
      street: 'King Fahd Road',
      buildingNumber: '7421',
      secondaryNumber: '3310',
      postalCode: '12214',
    },
    responsible: { firstName: 'Mariam', lastName: 'Al-Qahtani', phone: '+966501112233', email: 'accessibility@alrawdah.example.com' },
    key: 'twc_live_7f3a9c21e4b0d58a',
    createdAt: '2026-09-01T10:00:00',
    active: true,
    workingHours: { mode: 'SCHEDULED', days: [0, 1, 2, 3, 4], from: '08:00', to: '16:00' },
  },
  {
    id: 'company-002',
    name: 'Najd Insurance',
    nameAr: 'تأمين نجد',
    laborOfficeId: '7',
    sequenceNumber: '220913',
    website: 'https://najd-insurance.example.com',
    address: {
      region: 'Qassim',
      city: 'Buraidah',
      district: 'Al Rayyan',
      street: 'Omar Bin Al Khattab Street',
      buildingNumber: '2210',
      postalCode: '52366',
    },
    responsible: { firstName: 'Khalid', lastName: 'Al-Dosari', phone: '+966552223344', email: 'operations@najd-insurance.example.com' },
    key: 'twc_live_c4d81e6b20f93a57',
    createdAt: '2026-09-10T10:00:00',
    active: true,
    workingHours: { mode: 'SCHEDULED', days: [0, 1, 2, 3, 4], from: '09:00', to: '17:00' },
  },
  {
    id: 'company-003',
    name: 'Sahl Telecom',
    nameAr: 'سهل للاتصالات',
    laborOfficeId: '12',
    sequenceNumber: '3398102',
    website: 'https://sahl.example.com',
    address: {
      region: 'Makkah',
      city: 'Jeddah',
      district: 'Al Rawdah',
      street: 'Prince Sultan Road',
      buildingNumber: '6603',
      postalCode: '23435',
    },
    responsible: { firstName: 'Noura', lastName: 'Al-Harbi', phone: '+966563334455', email: 'cx@sahl.example.com' },
    key: 'twc_live_5b92f0a7d3e1c846',
    createdAt: '2026-10-01T10:00:00',
    active: true,
    workingHours: DEFAULT_WORKING_HOURS,
  },
  // Deactivated establishment: its Partners cannot log in (MWA-710), the list shows "Deactivated".
  {
    id: 'company-004',
    name: 'Tabuk Medical Center',
    nameAr: 'مركز تبوك الطبي',
    laborOfficeId: '31',
    sequenceNumber: '508812',
    website: 'https://tabuk-medical.example.com',
    unn: '7009876543',
    address: { region: 'Tabuk', city: 'Tabuk', district: 'Al Muruj', street: 'Prince Fahd Bin Sultan Road', buildingNumber: '4410', secondaryNumber: '2201', postalCode: '47912' },
    responsible: { firstName: 'Salman', lastName: 'Al-Balawi', phone: '+966544445566', email: 'admin@tabuk-medical.example.com' },
    key: 'twc_live_9e1d7c3b5a2f0846',
    createdAt: '2026-10-05T10:00:00',
    active: false,
    workingHours: { mode: 'SCHEDULED', days: [0, 1, 2, 3, 4, 6], from: '07:00', to: '19:00' },
  },
  // New establishment without Partners and calls (empty states on the establishment page).
  {
    id: 'company-005',
    name: 'Hail Real Estate',
    nameAr: 'حائل العقارية',
    laborOfficeId: '44',
    sequenceNumber: '1201',
    website: 'https://hail-realestate.example.com',
    address: { region: 'Hail', city: 'Hail', district: 'Al Naqrah', street: 'King Abdulaziz Road', buildingNumber: '8120', postalCode: '55421' },
    responsible: { firstName: 'Mansour', lastName: 'Al-Rashidi', phone: '+966545556677', email: 'contact@hail-realestate.example.com' },
    key: 'twc_live_1a4c8e2b6d0f3957',
    createdAt: '2026-12-20T09:00:00',
    active: true,
    workingHours: DEFAULT_WORKING_HOURS,
  },
  // Same responsible person e-mail as Al Rawdah Bank: a second branch of the bank (the e-mail is not unique, MWA-718).
  {
    id: 'company-006',
    name: 'Al Rawdah Bank – Dammam branch',
    nameAr: 'بنك الروضة – فرع الدمام',
    laborOfficeId: '12',
    sequenceNumber: '1045822',
    website: 'https://alrawdah.example.com/dammam',
    address: { region: 'Eastern Province', city: 'Dammam', district: 'Al Faisaliyah', street: 'King Saud Street', buildingNumber: '3021', postalCode: '32272' },
    responsible: { firstName: 'Mariam', lastName: 'Al-Qahtani', phone: '+966501112233', email: 'accessibility@alrawdah.example.com' },
    key: 'twc_live_6f2b9d4e1c8a7035',
    createdAt: '2026-11-02T10:00:00',
    active: true,
    workingHours: { mode: 'SCHEDULED', days: [0, 1, 2, 3, 4], from: '08:00', to: '15:00' },
  },
  ...(
    [
      ['company-007', 'Asir Pharmacies', 'صيدليات عسير', '52', '77310', 'Asir', 'Abha', '2026-10-12'],
      ['company-008', 'Madinah Hotels', 'فنادق المدينة', '18', '90455', 'Madinah', 'Madinah', '2026-10-19'],
      ['company-009', 'Jazan Logistics', 'جازان للخدمات اللوجستية', '61', '13008', 'Jazan', 'Jazan', '2026-10-26'],
      ['company-010', 'Qassim Dates Co.', 'شركة تمور القصيم', '7', '220914', 'Qassim', 'Unaizah', '2026-11-09'],
      ['company-011', 'Najran Electronics', 'نجران للإلكترونيات', '73', '4120', 'Najran', 'Najran', '2026-11-16'],
      ['company-012', 'Jouf Agriculture', 'الجوف الزراعية', '80', '66012', 'Al Jouf', 'Sakaka', '2026-11-23'],
    ] as const
  ).map(
    ([id, name, nameAr, laborOfficeId, sequenceNumber, region, city, created], index): Company => {
      const slug = name.toLowerCase().replace(/[^a-z]+/g, '-').replace(/-$/, '');
      return {
      id,
      name,
      nameAr,
      laborOfficeId,
      sequenceNumber,
      website: `https://${slug}.example.com`,
      address: { region, city, district: 'Al Aziziyah', street: 'King Faisal Road', buildingNumber: String(1100 + index * 37), postalCode: String(31000 + index * 11) },
      responsible: { firstName: 'Fahad', lastName: 'Al-Subaie', phone: `+96655000${String(1000 + index).slice(-4)}`, email: `info@${slug}.example.com` },
      key: `twc_live_${id.replace('company-', '')}a7b3c9d1e5f2`,
      createdAt: `${created}T10:00:00`,
      active: true,
      workingHours: index % 2 === 0 ? DEFAULT_WORKING_HOURS : { mode: 'SCHEDULED', days: [0, 1, 2, 3, 4], from: '09:00', to: '17:00' },
      };
    },
  ),
];

export const initialConsultants: Consultant[] = [
  {
    id: 'consultant-001',
    name: 'Abdullah Al-Shehri',
    nameAr: 'عبدالله الشهري',
    firstName: 'Abdullah',
    lastName: 'Al-Shehri',
    email: 'abdullah@example.com',
    phone: '+966501234567',
    companyId: 'company-001',
    passwordSet: true,
    invitationSentAt: '2026-09-01T11:00:00',
    deactivated: false,
  },
  {
    id: 'consultant-002',
    name: 'Omar Haddad',
    nameAr: 'عمر حداد',
    firstName: 'Omar',
    lastName: 'Haddad',
    email: 'omar@example.com',
    phone: '+966502345678',
    companyId: 'company-001',
    passwordSet: true,
    invitationSentAt: '2026-09-02T09:30:00',
    deactivated: false,
  },
  {
    id: 'consultant-004',
    name: 'Reem Al-Otaibi',
    nameAr: 'ريم العتيبي',
    firstName: 'Reem',
    lastName: 'Al-Otaibi',
    email: 'reem@example.com',
    phone: '+966503456789',
    companyId: 'company-001',
    passwordSet: false,
    invitationSentAt: hoursAgo(5),
    deactivated: false,
  },
  {
    id: 'consultant-005',
    name: 'Faisal Al-Mutairi',
    nameAr: 'فيصل المطيري',
    firstName: 'Faisal',
    lastName: 'Al-Mutairi',
    email: 'faisal@example.com',
    phone: '+966504567890',
    companyId: 'company-001',
    passwordSet: false,
    invitationSentAt: hoursAgo(80),
    deactivated: false,
  },
  {
    id: 'consultant-006',
    name: 'Huda Al-Ghamdi',
    nameAr: 'هدى الغامدي',
    firstName: 'Huda',
    lastName: 'Al-Ghamdi',
    email: 'huda@example.com',
    phone: '+966505678901',
    companyId: 'company-001',
    passwordSet: true,
    invitationSentAt: '2026-09-05T10:00:00',
    deactivated: true,
  },
  {
    id: 'consultant-003',
    name: 'Layla Hassan',
    nameAr: 'ليلى حسن',
    firstName: 'Layla',
    lastName: 'Hassan',
    email: 'layla@example.com',
    phone: '+966506789012',
    companyId: 'company-002',
    passwordSet: true,
    invitationSentAt: '2026-09-10T12:00:00',
    deactivated: false,
  },
  {
    id: 'consultant-007',
    name: 'Nasser Al-Zahrani',
    nameAr: 'ناصر الزهراني',
    firstName: 'Nasser',
    lastName: 'Al-Zahrani',
    email: 'nasser@example.com',
    phone: '+966507890123',
    companyId: 'company-003',
    passwordSet: true,
    invitationSentAt: '2026-10-01T12:00:00',
    deactivated: false,
  },
  {
    id: 'consultant-008',
    name: 'Sami Al-Balawi',
    nameAr: 'سامي البلوي',
    firstName: 'Sami',
    lastName: 'Al-Balawi',
    email: 'sami@example.com',
    phone: '+966508901234',
    companyId: 'company-004',
    passwordSet: true,
    invitationSentAt: '2026-10-05T12:00:00',
    deactivated: false,
  },
  {
    id: 'consultant-009',
    name: 'Amal Al-Anazi',
    nameAr: 'أمل العنزي',
    firstName: 'Amal',
    lastName: 'Al-Anazi',
    email: 'amal@example.com',
    phone: '+966509012345',
    companyId: 'company-004',
    passwordSet: true,
    invitationSentAt: '2026-10-06T12:00:00',
    deactivated: true,
  },
  {
    id: 'consultant-010',
    name: 'Yazeed Al-Dosari',
    nameAr: 'يزيد الدوسري',
    firstName: 'Yazeed',
    lastName: 'Al-Dosari',
    email: 'yazeed@example.com',
    phone: '+966500123456',
    companyId: 'company-006',
    passwordSet: true,
    invitationSentAt: '2026-11-02T12:00:00',
    deactivated: false,
  },
  // Partners of some of the other establishments; Hail Real Estate, Jazan Logistics and Najran Electronics have none.
  ...(
    [
      ['consultant-011', 'Rakan', 'Al-Asmari', 'راكان', 'الأسمري', 'company-007', true, false],
      ['consultant-012', 'Ghada', 'Al-Faifi', 'غادة', 'الفيفي', 'company-007', true, false],
      ['consultant-013', 'Ibrahim', 'Al-Juhani', 'إبراهيم', 'الجهني', 'company-008', true, false],
      ['consultant-014', 'Shahad', 'Al-Harthi', 'شهد', 'الحارثي', 'company-008', false, false],
      ['consultant-015', 'Mohammed', 'Al-Khalidi', 'محمد', 'الخالدي', 'company-008', true, true],
      ['consultant-016', 'Ali', 'Al-Rasheed', 'علي', 'الرشيد', 'company-010', true, false],
      ['consultant-017', 'Lina', 'Al-Shammari', 'لينا', 'الشمري', 'company-012', true, false],
      ['consultant-018', 'Hamad', 'Al-Ruwaili', 'حمد', 'الرويلي', 'company-012', false, false],
      ['consultant-019', 'Wafa', 'Al-Qurashi', 'وفاء', 'القرشي', 'company-002', true, false],
    ] as const
  ).map(
    ([id, firstName, lastName, firstNameAr, lastNameAr, companyId, passwordSet, deactivated], index): Consultant => ({
      id,
      name: `${firstName} ${lastName}`,
      nameAr: `${firstNameAr} ${lastNameAr}`,
      firstName,
      lastName,
      email: `${firstName.toLowerCase()}@example.com`,
      phone: `+9665060${String(10000 + index * 731).slice(-5)}`,
      companyId,
      passwordSet,
      invitationSentAt: passwordSet ? '2026-11-20T10:00:00' : hoursAgo(10 + index * 20),
      deactivated,
    }),
  ),
];

/**
 * Random hex string. Uses crypto.getRandomValues, which every browser supports, also on
 * non-secure origins (e.g. a LAN IP) — unlike crypto.randomUUID, which is missing there
 * and in older Safari.
 */
function randomHex(bytes: number) {
  return Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/** Random widget key, e.g. "twc_live_3f9c…". Mock only: the real key is issued by the backend (MWA-720). */
export function generateCompanyKey() {
  return `twc_live_${randomHex(8)}`;
}

export function createId(prefix: string) {
  return `${prefix}-${randomHex(4)}`;
}
