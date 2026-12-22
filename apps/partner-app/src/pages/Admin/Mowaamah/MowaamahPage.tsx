import { useState } from 'react';
import type { Language } from '../../../types';
import type { MvpText } from '../../../i18n';
import Tabs from '../../../components/Tabs/Tabs';
import TranslatorsReportSection from './TranslatorsReportSection';
import ProvidersSection from './ProvidersSection';

type TabId = 'report' | 'providers';

/**
 * "Mowaamah app" – one separate tab of the Admin panel (MWA-647: "that should be a separate tab, it's mainly about
 * Mowaamah, not Three-way calls"), with the Translators report (MWA-652) and Translators and volunteers (MWA-650).
 */
export default function MowaamahPage({ m, language, onAnnounce }: { m: MvpText; language: Language; onAnnounce: (message: string) => void }) {
  const [tab, setTab] = useState<TabId>('report');
  return (
    <div className="page">
      <h1 className="page-title" tabIndex={-1} data-page-heading>
        {m.navMowaamahApp}
      </h1>
      <Tabs<TabId>
        label={m.navMowaamahApp}
        idPrefix="mowaamah"
        selected={tab}
        onSelect={setTab}
        tabs={[
          { id: 'report', label: m.navTranslatorsReport, content: <TranslatorsReportSection m={m} language={language} onAnnounce={onAnnounce} /> },
          { id: 'providers', label: m.navProviders, content: <ProvidersSection m={m} language={language} /> },
        ]}
      />
    </div>
  );
}
