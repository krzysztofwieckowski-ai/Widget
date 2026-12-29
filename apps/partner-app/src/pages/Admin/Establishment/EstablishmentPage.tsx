import { useState } from 'react';
import type { CallRecord, Company, Consultant, EstablishmentInput, Language, WorkingHours } from '../../../types';
import type { MvpText } from '../../../i18n';
import { displayName } from '../../../utils/format';
import Tabs from '../../../components/Tabs/Tabs';
import Modal from '../../../components/Modal/Modal';
import Notice from '../../../components/Notice/Notice';
import Pill from '../../../components/Pill/Pill';
import { ChevronBackIcon } from '../../../components/icons';
import DetailsSection from './DetailsSection';
import WorkingHoursSection from './WorkingHoursSection';
import PartnersSection, { type PartnerInput } from './PartnersSection';
import ReportSection from './ReportSection';
import WidgetSection from './WidgetSection';

type TabId = 'details' | 'hours' | 'partners' | 'reports' | 'widget';

type EstablishmentPageProps = {
  m: MvpText;
  language: Language;
  company: Company;
  companies: Company[];
  consultants: Consultant[];
  calls: CallRecord[];
  flash: string | null;
  onDismissFlash: () => void;
  onBack: () => void;
  onUpdate: (input: EstablishmentInput) => void;
  onSetActive: (active: boolean) => void;
  onSaveWorkingHours: (hours: WorkingHours) => void;
  onAddPartner: (input: PartnerInput) => void;
  onUpdatePartner: (id: string, input: PartnerInput) => void;
  onResendInvitation: (id: string) => void;
  onSetPartnerDeactivated: (id: string, deactivated: boolean) => void;
  onAnnounce: (message: string) => void;
};

/**
 * Establishment page (MWA-688): name and status, Deactivate / Reactivate (MWA-678) and the sections
 * Details, Working hours (MWA-679), Partners (FE draft #1), Reports (MWA-648), Widget installation (FE draft #2).
 */
export default function EstablishmentPage({
  m,
  language,
  company,
  companies,
  consultants,
  calls,
  flash,
  onDismissFlash,
  onBack,
  onUpdate,
  onSetActive,
  onSaveWorkingHours,
  onAddPartner,
  onUpdatePartner,
  onResendInvitation,
  onSetPartnerDeactivated,
  onAnnounce,
}: EstablishmentPageProps) {
  const [tab, setTab] = useState<TabId>('partners');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const name = displayName(company, language);
  const partnersCount = consultants.filter((c) => c.companyId === company.id).length;

  return (
    <div className="page">
      <button type="button" className="back-link" onClick={onBack}>
        <ChevronBackIcon />
        {m.back}
      </button>

      <div className="page-head">
        <div className="page-head-title">
          <h1 className="page-title" tabIndex={-1} data-page-heading>
            {name}
          </h1>
          <Pill tone={company.active ? 'green' : 'grey'}>{company.active ? m.active : m.deactivated}</Pill>
        </div>
        <button
          type="button"
          className={`button ${company.active ? 'button--danger-outline' : 'button--primary'}`}
          onClick={() => setConfirmOpen(true)}
        >
          {company.active ? m.deactivate : m.reactivate}
        </button>
      </div>

      {flash && (
        <Notice tone="success" onDismiss={onDismissFlash} dismissLabel={m.close}>
          {flash}
        </Notice>
      )}
      {!company.active && <Notice>{m.establishmentInactiveNotice}</Notice>}

      <Tabs<TabId>
        label={m.establishmentSections}
        idPrefix={`est-${company.id}`}
        selected={tab}
        onSelect={setTab}
        tabs={[
          {
            id: 'partners',
            label: m.tabPartners,
            count: partnersCount,
            content: (
              <PartnersSection
                m={m}
                language={language}
                company={company}
                consultants={consultants}
                onAdd={onAddPartner}
                onUpdate={onUpdatePartner}
                onResend={onResendInvitation}
                onSetDeactivated={onSetPartnerDeactivated}
              />
            ),
          },
          {
            id: 'hours',
            label: m.tabWorkingHours,
            content: <WorkingHoursSection m={m} language={language} company={company} onSave={onSaveWorkingHours} />,
          },
          {
            id: 'reports',
            label: m.tabReports,
            content: <ReportSection m={m} language={language} company={company} calls={calls} onAnnounce={onAnnounce} />,
          },
          {
            id: 'widget',
            label: m.tabWidget,
            content: <WidgetSection m={m} company={company} consultants={consultants} onGoTo={setTab} onAnnounce={onAnnounce} />,
          },
          {
            id: 'details',
            label: m.tabDetails,
            content: <DetailsSection m={m} company={company} companies={companies} onSave={onUpdate} />,
          },
        ]}
      />

      <Modal
        open={confirmOpen}
        title={company.active ? m.deactivateEstablishmentTitle(name) : m.reactivateEstablishmentTitle(name)}
        onClose={() => setConfirmOpen(false)}
        closeLabel={m.close}
        actions={
          <>
            <button type="button" className="button button--ghost" onClick={() => setConfirmOpen(false)} autoFocus>
              {m.cancel}
            </button>
            <button
              type="button"
              className={`button ${company.active ? 'button--danger' : 'button--primary'}`}
              onClick={() => {
                onSetActive(!company.active);
                setConfirmOpen(false);
              }}
            >
              {company.active ? m.deactivate : m.reactivate}
            </button>
          </>
        }
      >
        <p>{company.active ? m.deactivateEstablishmentText : m.reactivateEstablishmentText}</p>
      </Modal>
    </div>
  );
}
