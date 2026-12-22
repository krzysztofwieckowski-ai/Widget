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
