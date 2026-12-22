/**
 * Mock data of the Mowaamah mobile app, shown in the Admin panel's "Mowaamah app" section:
 * - providers (translators and volunteers) — MWA-714 / MWA-650;
 * - Sign Language and Visual guide calls for the translators report — MWA-713 / MWA-652 (same rows as the MWA-515 SQL).
 */

export type SupportType = 'SIGN_LANGUAGE' | 'VISUAL_GUIDE';

export interface Provider {
  id: string;
  fullName: string;
  fullNameAr: string;
  nationalId: string;
  phone: string;
  supportTypes: SupportType[];
  registeredAt: string;
  gender: 'MALE' | 'FEMALE';
}

export const providers: Provider[] = [
  { id: 'p-01', fullName: 'Ahmed Al-Zahrani', fullNameAr: 'أحمد الزهراني', nationalId: '1023456789', phone: '+966551000101', supportTypes: ['SIGN_LANGUAGE'], registeredAt: '2026-12-20', gender: 'MALE' },
  { id: 'p-02', fullName: 'Nora Al-Saud', fullNameAr: 'نورة آل سعود', nationalId: '1034567890', phone: '+966551000102', supportTypes: ['SIGN_LANGUAGE', 'VISUAL_GUIDE'], registeredAt: '2026-12-18', gender: 'FEMALE' },
  { id: 'p-03', fullName: 'Yousef Al-Malki', fullNameAr: 'يوسف المالكي', nationalId: '2045678901', phone: '+966551000103', supportTypes: ['VISUAL_GUIDE'], registeredAt: '2026-12-15', gender: 'MALE' },
  { id: 'p-04', fullName: 'Sara Al-Mutairi', fullNameAr: 'سارة المطيري', nationalId: '1056789012', phone: '+966551000104', supportTypes: ['SIGN_LANGUAGE'], registeredAt: '2026-12-11', gender: 'FEMALE' },
  { id: 'p-05', fullName: 'Majed Al-Qahtani', fullNameAr: 'ماجد القحطاني', nationalId: '1067890123', phone: '+966551000105', supportTypes: ['VISUAL_GUIDE'], registeredAt: '2026-12-09', gender: 'MALE' },
  { id: 'p-06', fullName: 'Lama Al-Harbi', fullNameAr: 'لمى الحربي', nationalId: '1078901234', phone: '+966551000106', supportTypes: ['SIGN_LANGUAGE', 'VISUAL_GUIDE'], registeredAt: '2026-12-02', gender: 'FEMALE' },
  { id: 'p-07', fullName: 'Turki Al-Anazi', fullNameAr: 'تركي العنزي', nationalId: '2089012345', phone: '+966551000107', supportTypes: ['SIGN_LANGUAGE'], registeredAt: '2026-11-28', gender: 'MALE' },
  { id: 'p-08', fullName: 'Hessa Al-Dosari', fullNameAr: 'حصة الدوسري', nationalId: '1090123456', phone: '+966551000108', supportTypes: ['VISUAL_GUIDE'], registeredAt: '2026-11-21', gender: 'FEMALE' },
  { id: 'p-09', fullName: 'Bandar Al-Shammari', fullNameAr: 'بندر الشمري', nationalId: '1101234567', phone: '+966551000109', supportTypes: ['SIGN_LANGUAGE'], registeredAt: '2026-11-14', gender: 'MALE' },
  { id: 'p-10', fullName: 'Ruba Al-Juhani', fullNameAr: 'ربى الجهني', nationalId: '1112345678', phone: '+966551000110', supportTypes: ['VISUAL_GUIDE'], registeredAt: '2026-11-03', gender: 'FEMALE' },
  { id: 'p-11', fullName: 'Saad Al-Ghamdi', fullNameAr: 'سعد الغامدي', nationalId: '1123456789', phone: '+966551000111', supportTypes: ['SIGN_LANGUAGE'], registeredAt: '2026-10-27', gender: 'MALE' },
  { id: 'p-12', fullName: 'Abeer Al-Shahrani', fullNameAr: 'عبير الشهراني', nationalId: '2134567890', phone: '+966551000112', supportTypes: ['SIGN_LANGUAGE', 'VISUAL_GUIDE'], registeredAt: '2026-10-19', gender: 'FEMALE' },
];

/** One row per call, columns as in MWA-515 / MWA-713. */
export interface TranslatorCallRow {
  videoCallId: string;
  volunteerNationalId: string;
  volunteerFullName: string;
  volunteerFullNameAr: string;
  volunteerPhone: string;
  pwdPhone: string;
  supportType: SupportType;
  /** KSA date "YYYY-MM-DD" and time "HH:mm". */
  callDate: string;
  callTime: string;
  durationSeconds: number;
}

function isoDaysAgo(days: number) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

const PWD_PHONES = ['+966559001001', '+966559001002', '+966559001003', '+966559001004', '+966559001005'];
const TIMES = ['08:15', '09:40', '10:05', '11:32', '13:20', '14:48', '16:02', '18:30', '20:11'];

/** About 60 calls over the last 45 days; only providers' calls with the outcome Completed or connection failure. */
export const translatorCalls: TranslatorCallRow[] = Array.from({ length: 62 }, (_, index) => {
  const provider = providers[(index * 7) % providers.length];
  const supportType: SupportType = provider.supportTypes[index % provider.supportTypes.length];
  return {
    videoCallId: `VC-${String(5320 - index).padStart(5, '0')}`,
    volunteerNationalId: provider.nationalId,
    volunteerFullName: provider.fullName,
    volunteerFullNameAr: provider.fullNameAr,
    volunteerPhone: provider.phone,
    pwdPhone: PWD_PHONES[index % PWD_PHONES.length],
    supportType,
    callDate: isoDaysAgo(Math.floor(index * 0.75)),
    callTime: TIMES[index % TIMES.length],
    durationSeconds: 60 + ((index * 137) % 1500),
  };
});
