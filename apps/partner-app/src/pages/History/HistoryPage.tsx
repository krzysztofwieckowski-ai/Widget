import { useState } from 'react';
import type { CallRecord, Language } from '../../types';
import type { MvpText } from '../../i18n';
import { paginate } from '../../utils/panel';
import CallsTable from '../../components/CallsTable/CallsTable';
import Pagination from '../../components/Pagination/Pagination';

const PAGE_SIZE = 10;

type HistoryPageProps = { m: MvpText; language: Language; history: CallRecord[] };

/** Call history of the Partner's establishment, newest first, paginated (MWA-725, BE MWA-724). */
export default function HistoryPage({ m, language, history }: HistoryPageProps) {
  const [page, setPage] = useState(1);
  const { pageItems, pageCount, current } = paginate(history, page, PAGE_SIZE);

  return (
    <>
      <div className="page-banner">
        <h1 className="page-banner-title" tabIndex={-1} data-page-heading>
          {m.callHistory}
        </h1>
      </div>
      <div className="page">
        {history.length === 0 ? (
          <div className="panel empty-panel">
            <p>{m.noCalls}</p>
          </div>
        ) : (
          <>
            <CallsTable m={m} language={language} calls={pageItems} caption={m.callHistory} />
            <Pagination m={m} page={current} pageCount={pageCount} onChange={setPage} />
          </>
        )}
      </div>
    </>
  );
}
