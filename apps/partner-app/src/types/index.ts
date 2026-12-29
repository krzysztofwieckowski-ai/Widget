export type Language = 'en' | 'ar';

/** The partner switches between AVAILABLE and OFFLINE; BUSY is set automatically during a call. */
export type PartnerStatus = 'AVAILABLE' | 'BUSY' | 'OFFLINE';

/** Language the PWD user communicates in. */
export type CallLanguage = 'Arabic' | 'English';

/** Why a call ended without the partner ending it (demo: simulated with buttons on the call page). */
export type CallEndReason = 'USER_LEFT' | 'TRANSLATOR_LEFT' | 'CONNECTION_LOST';

/** Screens shown after login. There is no router: the current page is plain React state. */
export type Page = 'dashboard' | 'call' | 'callEnded';

/** Admin panel screens. */
export type AdminPage = 'companies' | 'new-company' | 'company' | 'mowaamah';

/** Working hours of an establishment (MWA-721). Times are KSA time (Riyadh, GMT+3). */
export type WorkingHours =
  | { mode: 'FULL_TIME' }
  | {
      mode: 'SCHEDULED';
      /** Days of the week, 0 = Sunday … 6 = Saturday. */
      days: number[];
      /** 24-hour "HH:mm"; one time range for all selected days. */
      from: string;
      to: string;
    };

/** Establishment address (MWA-718, fields as in IMS). */
export interface Address {
  region: string;
  city: string;
  district: string;
  street: string;
  buildingNumber: string;
  secondaryNumber?: string;
  postalCode: string;
}

/** Person responsible on the establishment side (MWA-718). */
export interface ResponsiblePerson {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
}

/** An establishment (e.g. a bank branch). Its widget key links the establishment's widget to it (MWA-720). */
export interface Company {
  id: string;
  name: string;
  /** Mock-only: Arabic name for seeded establishments; establishments added by the admin have one name. */
  nameAr?: string;
  laborOfficeId: string;
  sequenceNumber: string;
  website: string;
  unn?: string;
  address: Address;
  responsible: ResponsiblePerson;
  /** Widget key (public; it only identifies the establishment). */
  key: string;
  createdAt: string;
  /** False = deactivated by the admin (MWA-715): its Partners cannot use the panel, the widget is unavailable. */
  active: boolean;
  /** null = not set yet: a new establishment has no working hours until the Admin chooses them (decision 29.12). */
  workingHours: WorkingHours | null;
}

/** Data the admin enters in the establishment form (add and edit). */
export type EstablishmentInput = Omit<Company, 'id' | 'key' | 'createdAt' | 'active' | 'workingHours' | 'nameAr'>;

/** A Partner of an establishment; signs in to the Partner panel. Created by the admin (MWA-672). */
export interface Consultant {
  id: string;
  /** Full name, kept in sync with firstName + lastName. */
  name: string;
  /** Mock-only: the same name written in Arabic, shown when the app is in Arabic. */
  nameAr?: string;
  firstName: string;
  lastName: string;
  email: string;
  /** E.164, e.g. +966501234567. */
  phone: string;
  companyId: string;
  /** True once the Partner set a password via the invitation link. */
  passwordSet: boolean;
  /** ISO date-time of the latest invitation (the link is valid for 48 h). */
  invitationSentAt: string;
  /** Deactivated by the admin (MWA-715). */
  deactivated: boolean;
}

/** Partner status on the list (MWA-712). */
export type PartnerAccountStatus = 'INVITED' | 'LINK_EXPIRED' | 'ACTIVE' | 'DEACTIVATED';

/** The consultant signed in to the Partner Portal, with their live availability. */
export interface Partner extends Consultant {
  status: PartnerStatus;
}

/** A call request coming from a company's PWD widget (simulated). */
export interface IncomingCall {
  callId: string;
  companyId: string;
  language: CallLanguage;
}

export interface Translator {
  id: string;
  name: string;
  nameAr: string;
  languages: CallLanguage[];
  status: 'AVAILABLE' | 'BUSY';
}

/**
 * searching → connecting → connected. Starts automatically when the partner joins:
 * "searching" = looking for a free translator, "connecting" = found, joining the call.
 */
export type TranslatorState = 'searching' | 'connecting' | 'connected';

/** Call statuses as in MWA-723 / MWA-724 (final list in the video call epic). */
export type CallOutcome = 'COMPLETED' | 'CANCELLED' | 'MISSED' | 'FAILED';

export interface CallRecord {
  callId: string;
  /** ISO date-time of when the call started (KSA time in the demo data). */
  endedAt: string;
  companyId: string;
  /** Empty for a call that no Partner took (Missed). */
  consultantId?: string;
  /** Partner name at the time of the call (the report does not change after an edit). */
  partnerName?: string;
  partnerNameAr?: string;
  durationSeconds: number;
  outcome: CallOutcome;
}
