import type { CallLanguage, CallOutcome, CallRecord, IncomingCall, Partner } from '../types';
import { initialConsultants } from './companies';

let nextCallNumber = 1;

/** Simulates a call request sent by the establishment's widget (identified by its widget key). */
export function createIncomingCall(partner: Partner, language: CallLanguage = 'Arabic'): IncomingCall {
  const callId = `CALL-${String(nextCallNumber).padStart(3, '0')}`;
  nextCallNumber += 1;
  return { callId, companyId: partner.companyId, language };
}

/**
 * Simulated routing: a Partner receives every call of their own establishment (no branches),
 * and only while they are Available. No GPS / IP / location detection.
 */
export function getRoutingResult(call: IncomingCall, partner: Partner) {
  if (call.companyId !== partner.companyId) return 'other-company' as const;
  if (partner.status !== 'AVAILABLE') return 'partner-unavailable' as const;
  return 'routed' as const;
}

/** Days before today at a given KSA time, as a local ISO string (the demo treats local time as KSA). */
function daysAgo(days: number, time: string) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  const [h, m] = time.split(':').map(Number);
  date.setHours(h, m, 0, 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(h)}:${pad(m)}:00`;
}

const seconds = (m: number, s: number) => m * 60 + s;

type Seed = [days: number, time: string, company: string, consultant: string | null, duration: number, outcome: CallOutcome];

const SEED: Seed[] = [
  [0, '10:42', 'company-001', 'consultant-001', seconds(9, 12), 'COMPLETED'],
  [1, '15:03', 'company-001', null, 0, 'MISSED'],
  [1, '11:20', 'company-001', 'consultant-002', 0, 'CANCELLED'],
  [2, '14:05', 'company-001', 'consultant-001', seconds(7, 20), 'COMPLETED'],
  [2, '09:58', 'company-002', 'consultant-003', seconds(3, 58), 'COMPLETED'],
  [3, '13:10', 'company-001', 'consultant-002', seconds(0, 41), 'FAILED'],
  [4, '16:20', 'company-002', 'consultant-003', seconds(15, 20), 'COMPLETED'],
  [5, '10:30', 'company-001', 'consultant-006', seconds(5, 45), 'COMPLETED'],
  [6, '12:12', 'company-001', 'consultant-001', seconds(11, 12), 'COMPLETED'],
  [8, '09:40', 'company-001', null, 0, 'MISSED'],
  [9, '13:25', 'company-001', 'consultant-002', seconds(9, 10), 'COMPLETED'],
  [11, '11:50', 'company-002', 'consultant-003', seconds(13, 30), 'COMPLETED'],
  [12, '15:15', 'company-001', 'consultant-001', seconds(6, 5), 'COMPLETED'],
  [14, '10:05', 'company-001', 'consultant-006', seconds(4, 15), 'COMPLETED'],
  [16, '12:45', 'company-001', 'consultant-001', seconds(11, 40), 'COMPLETED'],
  [18, '08:30', 'company-001', 'consultant-002', seconds(8, 32), 'COMPLETED'],
  [21, '14:48', 'company-001', 'consultant-001', seconds(6, 48), 'COMPLETED'],
  [24, '16:12', 'company-001', null, 0, 'MISSED'],
  [27, '11:02', 'company-001', 'consultant-002', seconds(12, 5), 'COMPLETED'],
  [30, '09:14', 'company-001', 'consultant-001', seconds(8, 2), 'COMPLETED'],
  [36, '10:10', 'company-001', 'consultant-002', seconds(4, 50), 'COMPLETED'],
  [41, '13:55', 'company-001', 'consultant-001', 0, 'CANCELLED'],
  // Abdullah (demo Partner): every call status on his Recent calls, and more than one page (23.12).
  // A Missed call keeps the Partner it was offered to (for his own list), but the Partner name stays empty in reports.
  [1, '17:30', 'company-001', 'consultant-001', 0, 'MISSED'],
  [3, '09:05', 'company-001', 'consultant-001', 37, 'FAILED'],
  [10, '16:20', 'company-001', 'consultant-001', seconds(5, 30), 'COMPLETED'],
  [19, '10:40', 'company-001', 'consultant-001', 0, 'CANCELLED'],
  [33, '12:10', 'company-001', 'consultant-001', 0, 'MISSED'],
  [38, '15:05', 'company-001', 'consultant-001', seconds(2, 10), 'FAILED'],
  [1, '09:20', 'company-002', null, 0, 'MISSED'],
  [5, '16:40', 'company-002', 'consultant-003', seconds(1, 5), 'FAILED'],
  [7, '11:15', 'company-002', 'consultant-003', 0, 'CANCELLED'],
  [20, '08:45', 'company-004', 'consultant-008', seconds(10, 30), 'COMPLETED'],
  [22, '12:00', 'company-004', 'consultant-009', seconds(6, 12), 'COMPLETED'],
  [25, '14:30', 'company-004', null, 0, 'MISSED'],
  [3, '10:00', 'company-006', 'consultant-010', seconds(5, 5), 'COMPLETED'],
  [4, '09:30', 'company-006', 'consultant-010', 0, 'CANCELLED'],
  [9, '14:15', 'company-006', null, 0, 'MISSED'],
  [15, '10:50', 'company-006', 'consultant-010', seconds(8, 40), 'COMPLETED'],
  [3, '12:30', 'company-002', 'consultant-019', seconds(6, 25), 'COMPLETED'],
  [10, '09:05', 'company-002', 'consultant-003', seconds(12, 0), 'COMPLETED'],
  [13, '15:45', 'company-002', 'consultant-019', seconds(3, 10), 'COMPLETED'],
  [19, '11:35', 'company-002', 'consultant-003', seconds(9, 55), 'COMPLETED'],
  [26, '10:20', 'company-002', null, 0, 'MISSED'],
  [33, '13:00', 'company-002', 'consultant-019', seconds(4, 40), 'COMPLETED'],
];

/** Generated calls of the other establishments with Partners, so every establishment report has data. */
const GENERATED: Seed[] = (
  [
    ['company-007', ['consultant-011', 'consultant-012']],
    ['company-008', ['consultant-013', 'consultant-015']],
    ['company-010', ['consultant-016']],
    ['company-012', ['consultant-017']],
  ] as const
).flatMap(([companyId, partners], companyIndex) =>
  Array.from({ length: 9 }, (_, i): Seed => {
    const outcome: CallOutcome = i % 7 === 3 ? 'MISSED' : i % 7 === 5 ? 'CANCELLED' : i === 8 ? 'FAILED' : 'COMPLETED';
    const consultant = outcome === 'MISSED' ? null : partners[i % partners.length];
    const duration = outcome === 'COMPLETED' ? seconds(3 + ((i * 5 + companyIndex) % 11), (i * 17) % 60) : outcome === 'FAILED' ? 37 : 0;
    const time = `${String(8 + ((i * 3 + companyIndex) % 9)).padStart(2, '0')}:${String((i * 13) % 60).padStart(2, '0')}`;
    return [1 + i * 4 + companyIndex, time, companyId, consultant, duration, outcome];
  }),
);

SEED.push(...GENERATED);

/** Calls handled before this session (newest first), across establishments, for history and reports. */
export const initialCallHistory: CallRecord[] = SEED.map(([days, time, companyId, consultantId, durationSeconds, outcome], index) => {
  const consultant = initialConsultants.find((c) => c.id === consultantId);
  return {
    callId: `CALL-${String(300 - index).padStart(3, '0')}`,
    endedAt: daysAgo(days, time),
    companyId,
    consultantId: consultant?.id,
    partnerName: outcome === 'MISSED' ? undefined : consultant?.name,
    partnerNameAr: outcome === 'MISSED' ? undefined : consultant?.nameAr,
    durationSeconds,
    outcome,
  };
});
