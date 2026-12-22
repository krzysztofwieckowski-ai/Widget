import { useEffect, useRef, useState } from 'react';
import type {
  AdminPage,
  CallRecord,
  Company,
  Consultant,
  EstablishmentInput,
  Language,
  WorkingHours,
} from '../../types';
import type { MvpText } from '../../i18n';
import Navbar from '../../components/Navbar/Navbar';
import { ChevronBackIcon } from '../../components/icons';
import EstablishmentsPage from './Establishments/EstablishmentsPage';
import EstablishmentForm from './Establishments/EstablishmentForm';
import EstablishmentPage from './Establishment/EstablishmentPage';
import type { PartnerInput } from './Establishment/PartnersSection';
import TranslatorsReportPage from './Mowaamah/TranslatorsReportPage';
import ProvidersPage from './Mowaamah/ProvidersPage';

type NavKey = 'companies' | 'translators-report' | 'providers';

type AdminAppProps = {
  m: MvpText;
  language: Language;
  onLanguageChange: (language: Language) => void;
  companies: Company[];
  consultants: Consultant[];
  calls: CallRecord[];
  onCreateEstablishment: (input: EstablishmentInput) => Company;
  onUpdateEstablishment: (id: string, input: EstablishmentInput) => void;
  onSetEstablishmentActive: (id: string, active: boolean) => void;
  onSaveWorkingHours: (id: string, hours: WorkingHours) => void;
  onAddPartner: (companyId: string, input: PartnerInput) => void;
  onUpdatePartner: (id: string, input: PartnerInput) => void;
  onResendInvitation: (id: string) => void;
  onSetPartnerDeactivated: (id: string, deactivated: boolean) => void;
  onLogout: () => void;
  onAnnounce: (message: string) => void;
};

/**
 * Admin panel (epic MWA-640): establishments (list, add, establishment page with its sections)
 * and the Mowaamah app section (translators report, translators and volunteers).
 */
export default function AdminApp({
  m,
  language,
  onLanguageChange,
  companies,
  consultants,
  calls,
  onCreateEstablishment,
  onUpdateEstablishment,
  onSetEstablishmentActive,
  onSaveWorkingHours,
  onAddPartner,
  onUpdatePartner,
  onResendInvitation,
  onSetPartnerDeactivated,
  onLogout,
  onAnnounce,
}: AdminAppProps) {
  const [page, setPage] = useState<AdminPage>('companies');
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const isFirstRender = useRef(true);

  // Move focus to the new page heading on every page change (App handles the first render after login).
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    document.querySelector<HTMLElement>('[data-page-heading]')?.focus();
  }, [page, companyId]);

  function navigate(next: NavKey) {
    setPage(next);
    setCompanyId(null);
    setFlash(null);
  }

  function openCompany(id: string) {
    setCompanyId(id);
    setPage('company');
    setFlash(null);
  }

  function showFlash(message: string) {
    setFlash(message);
    onAnnounce(message);
  }

  const company = companies.find((c) => c.id === companyId);
  const navKey: NavKey = page === 'company' || page === 'new-company' ? 'companies' : (page as NavKey);

  function renderPage() {
    if (page === 'new-company') {
      return (
        <div className="page">
          <button type="button" className="back-link" onClick={() => navigate('companies')}>
            <ChevronBackIcon />
            {m.backToList}
          </button>
          <h1 className="page-title" tabIndex={-1} data-page-heading>
            {m.newEstablishment}
          </h1>
          <section className="panel">
            <EstablishmentForm
              m={m}
              companies={companies}
              onCancel={() => navigate('companies')}
              onSubmit={(input) => {
                const created = onCreateEstablishment(input);
                openCompany(created.id);
                showFlash(m.establishmentCreated(created.name));
              }}
            />
          </section>
        </div>
      );
    }
    if (page === 'company') {
      if (!company) {
        return (
          <div className="page">
            <h1 className="page-title" tabIndex={-1} data-page-heading>
              {m.notFound}
            </h1>
            <button type="button" className="back-link" onClick={() => navigate('companies')}>
              <ChevronBackIcon />
              {m.backToList}
            </button>
          </div>
        );
      }
      return (
        <EstablishmentPage
          key={company.id}
          m={m}
          language={language}
          company={company}
          companies={companies}
          consultants={consultants}
          calls={calls}
          flash={flash}
          onDismissFlash={() => setFlash(null)}
          onBack={() => navigate('companies')}
          onUpdate={(input) => {
            onUpdateEstablishment(company.id, input);
            showFlash(m.establishmentSaved);
          }}
          onSetActive={(active) => {
            onSetEstablishmentActive(company.id, active);
            showFlash(active ? m.establishmentReactivated(company.name) : m.establishmentDeactivated(company.name));
          }}
          onSaveWorkingHours={(hours) => {
            onSaveWorkingHours(company.id, hours);
            showFlash(m.workingHoursSaved);
          }}
          onAddPartner={(input) => {
            onAddPartner(company.id, input);
            showFlash(m.invitationSent(input.email));
          }}
          onUpdatePartner={(id, input) => {
            onUpdatePartner(id, input);
            showFlash(m.partnerSaved(`${input.firstName} ${input.lastName}`));
          }}
          onResendInvitation={(id) => {
            onResendInvitation(id);
            showFlash(m.invitationSent(consultants.find((c) => c.id === id)?.email ?? ''));
          }}
          onSetPartnerDeactivated={(id, deactivated) => {
            onSetPartnerDeactivated(id, deactivated);
            const name = consultants.find((c) => c.id === id)?.name ?? '';
            showFlash(deactivated ? m.partnerDeactivated(name) : m.partnerReactivated(name));
          }}
          onAnnounce={onAnnounce}
        />
      );
    }
    if (page === 'translators-report') return <TranslatorsReportPage m={m} language={language} onAnnounce={onAnnounce} />;
    if (page === 'providers') return <ProvidersPage m={m} language={language} />;
    return (
      <EstablishmentsPage
        m={m}
        language={language}
        companies={companies}
        onAdd={() => setPage('new-company')}
        onOpen={openCompany}
      />
    );
  }

  return (
    <div className="app">
      <Navbar<NavKey>
        m={m}
        language={language}
        onLanguageChange={onLanguageChange}
        title={m.adminPanel}
        items={[
          { key: 'companies', label: m.navEstablishments },
          { key: 'translators-report', label: m.navTranslatorsReport },
          { key: 'providers', label: m.navProviders },
        ]}
        currentKey={navKey}
        onNavigate={navigate}
        onLogout={onLogout}
      />
      <main className="app-main">{renderPage()}</main>
    </div>
  );
}
